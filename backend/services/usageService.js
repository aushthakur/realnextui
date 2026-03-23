const { SubscriptionUsage, Subscription, Plan } = require('../models');
const logger = require('../config/logger');

/**
 * Usage Service
 * Handles incrementing and checking usage limits for tenants
 */
class UsageService {
    /**
     * Increment usage for a specific feature/field
     * @param {string} clientId - The client ID
     * @param {string} field - The field to increment (contacts, messages, ai_tokens, flows, team_members)
     * @param {number} amount - Amount to increment by
     */
    async increment(clientId, field, amount = 1) {
        const month = new Date().toISOString().slice(0, 7);
        try {
            // Find active subscription to get current period dates
            const subscription = await Subscription.findOne({
                client_id: clientId,
                status: { $in: ['active', 'trial', 'trialing', 'past_due'] }
            }).populate('plan_id').sort({ created_at: -1 });

            if (!subscription) {
                logger.warn(`No active subscription found for client ${clientId} while incrementing ${field}`);
                return null;
            }

            const usage = await SubscriptionUsage.findOneAndUpdate(
                { client_id: clientId, month },
                {
                    $inc: { [`counters.${field}`]: amount },
                    $set: {
                        subscription_id: subscription._id,
                        usage_period_start: subscription.current_period_start,
                        usage_period_end: subscription.current_period_end
                    }
                },
                { upsert: true, new: true }
            );

            // Trigger threshold check async (don't block the request)
            if (subscription.plan_id) {
                this.checkThresholds(clientId, field, usage, subscription.plan_id).catch(err =>
                    logger.error(`Error in checkThresholds for client ${clientId}:`, err)
                );
            }

            return usage;
        } catch (error) {
            logger.error(`Failed to increment usage for client ${clientId}, field ${field}:`, error);
            throw error;
        }
    }

    /**
     * Check if usage crossed 80% or 100% and notify
     */
    async checkThresholds(clientId, field, usage, plan) {
        const notificationService = require('./notificationService');
        const limitKey = this.getLimitKey(field);
        const maxLimit = plan.limits?.[limitKey];

        if (!maxLimit || maxLimit === -1 || maxLimit === 0) return;

        const currentUsage = usage.counters?.[field] || 0;
        const percentage = (currentUsage / maxLimit) * 100;

        // Thresholds to check
        const thresholds = [100, 80];

        // Get already alerted thresholds from usage doc
        const alerted = usage.alerted_thresholds?.get(field) || [];

        for (const threshold of thresholds) {
            if (percentage >= threshold && !alerted.includes(threshold)) {
                // Send notification
                await notificationService.sendUsageAlert(clientId, field, threshold, currentUsage, maxLimit);

                // Track that we alerted for this threshold
                if (!usage.alerted_thresholds) usage.alerted_thresholds = new Map();
                const currentAlerted = usage.alerted_thresholds.get(field) || [];
                usage.alerted_thresholds.set(field, [...currentAlerted, threshold]);
                await usage.save();

                break; // Only alert for the highest crossed threshold at once
            }
        }
    }

    /**
     * Check if a client is within their limits for a specific field
     * @param {string} clientId - The client ID
     * @param {string} field - The field to check (contacts, messages, ai_tokens, flows, team_members)
     * @param {object} plan - The plan object (optional, will fetch if not provided)
     */
    async isWithinLimits(clientId, field, plan = null) {
        const month = new Date().toISOString().slice(0, 7);

        try {
            if (!plan) {
                const subscription = await Subscription.findOne({
                    client_id: clientId,
                    status: { $in: ['active', 'trialing', 'past_due'] }
                }).populate('plan_id');

                if (!subscription || !subscription.plan_id) return false;
                plan = subscription.plan_id;
            }

            const limitKey = this.getLimitKey(field);
            const maxLimit = plan.limits?.[limitKey];

            // Unlimited if -1 or undefined
            if (maxLimit === undefined || maxLimit === null || maxLimit === -1) return true;
            if (maxLimit === 0) return false;

            const usage = await SubscriptionUsage.findOne({ client_id: clientId, month });
            const currentUsage = usage?.counters?.[field] || 0;

            return currentUsage < maxLimit;
        } catch (error) {
            logger.error(`Error checking limits for client ${clientId}, field ${field}:`, error);
            return false;
        }
    }

    /**
     * Get the limit key in Plan.limits from usage field name
     */
    getLimitKey(field) {
        const map = {
            'contacts': 'max_contacts',
            'messages': 'max_messages_month',
            'ai_tokens': 'max_ai_tokens',
            'flows': 'max_flows',
            'team_members': 'max_team_members',
            'campaigns': 'max_campaigns_month'
        };
        return map[field] || field;
    }
}

module.exports = new UsageService();
