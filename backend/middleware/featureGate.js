const { ApiError } = require('./errorHandler');
const { SubscriptionUsage, Subscription, PlanFeature, Feature } = require('../models');
const logger = require('../config/logger');

/**
 * Feature Gating Middleware
 * Checks if the tenant has access to specific features based on subscription
 */

const FEATURE_GROUPS = {
    wa_marketing: ['wa_marketing', 'campaigns', 'templates', 'workflows', 'quick_replies', 'meta_ads', 'contacts', 'conversations', 'flows', 'ai_bots', 'knowledge_base'],
    lms: ['lms', 'leads', 'followups', 'lead_center'],
    inventory: ['inventory', 'catalog']
};

const resolveAcceptableFeatureCodes = (featureCode) => {
    const normalized = (featureCode || '').toLowerCase();
    const group = Object.values(FEATURE_GROUPS).find((codes) => codes.includes(normalized));
    if (group) return [...new Set(group)];
    return [featureCode];
};

const checkFeatureAccess = async (req, featureCode) => {
    const acceptableCodes = resolveAcceptableFeatureCodes(featureCode);

    const features = await Feature.find({ code: { $in: acceptableCodes } });
    const anyEnabled = features.some((feature) => feature.is_enabled);
    if (!anyEnabled) {
        throw ApiError.forbidden(`Feature '${featureCode}' is currently unavailable`);
    }

    const hasAccess = acceptableCodes.some((code) => !!req.features?.[code]);
    if (!hasAccess) {
        throw ApiError.forbidden(`Your subscription does not include access to '${featureCode}'`);
    }

    return { acceptableCodes };
};

/**
 * Check if feature is enabled for the tenant
 */
const requireFeature = (featureCode) => {
    return async (req, res, next) => {
        try {
            // Super admins bypass feature checks
            if (req.user?.is_super_admin) {
                return next();
            }

            await checkFeatureAccess(req, featureCode);

            // Attach feature limits for use in controller
            req.currentFeature = {
                code: featureCode,
                limits: req.featureLimits[featureCode] || {}
            };

            next();
        } catch (error) {
            next(error);
        }
    };
};

const requireAnyFeature = (...featureCodes) => {
    return async (req, res, next) => {
        try {
            if (req.user?.is_super_admin) {
                return next();
            }

            const candidates = (featureCodes || []).filter(Boolean);
            if (candidates.length === 0) {
                throw ApiError.forbidden('No feature configured for access control');
            }

            let lastError = null;
            for (const code of candidates) {
                try {
                    await checkFeatureAccess(req, code);
                    req.currentFeature = {
                        code,
                        limits: req.featureLimits?.[code] || {}
                    };
                    return next();
                } catch (error) {
                    lastError = error;
                }
            }

            throw lastError || ApiError.forbidden('Feature access denied');
        } catch (error) {
            next(error);
        }
    };
};

/**
 * Check usage against limits
 */
const checkUsageLimit = (featureCode, limitKey) => {
    return async (req, res, next) => {
        try {
            if (req.user?.is_super_admin) return next();
            if (!req.subscription) throw ApiError.forbidden('No active subscription');

            const limits = req.plan?.limits || {};
            const maxLimit = limits[limitKey];

            if (maxLimit === undefined || maxLimit === null || maxLimit === -1 || maxLimit === 0) {
                // Adjust logic: if limit is 0, it might mean blocked or unlimited depending on context. 
                // In update.md, 0 usually means not allowed if feature is false, 
                // but let's assume -1 or undefined is unlimited.
                if (maxLimit === 0) throw ApiError.forbidden(`Limit reached for ${limitKey}`);
                return next();
            }

            const month = new Date().toISOString().slice(0, 7);
            const usage = await SubscriptionUsage.findOne({ client_id: req.subscription.client_id, month });
            const currentUsage = usage?.counters?.[featureCode] || 0;

            if (currentUsage >= maxLimit) {
                throw ApiError.forbidden(`Limit reached: ${limitKey} (${maxLimit}). Upgrade your plan.`);
            }

            req.usageInfo = { featureCode, limitKey, currentUsage, maxLimit, remaining: maxLimit - currentUsage };
            next();
        } catch (error) { next(error); }
    };
};

const incrementUsage = async (req, featureCode, amount = 1) => {
    if (!req.subscription) return;
    const month = new Date().toISOString().slice(0, 7);
    try {
        await SubscriptionUsage.findOneAndUpdate(
            { client_id: req.subscription.client_id, month },
            {
                $inc: { [`counters.${featureCode}`]: amount },
                $set: {
                    usage_period_start: req.subscription.current_period_start,
                    usage_period_end: req.subscription.current_period_end,
                    subscription_id: req.subscription._id
                }
            },
            { upsert: true }
        );
    } catch (error) { logger.error('Usage increment failed:', error); }
};

/**
 * Check if subscription is active
 */
const requireActiveSubscription = (req, res, next) => {
    // Super admins bypass subscription check
    if (req.user?.is_super_admin) {
        return next();
    }

    if (!req.subscription) {
        throw ApiError.forbidden('No active subscription. Please subscribe to a plan.');
    }

    const validStatuses = ['trial', 'active'];
    if (!validStatuses.includes(req.subscription.status)) {
        throw ApiError.forbidden(
            `Your subscription is ${req.subscription.status}. Please renew to continue.`
        );
    }

    // Check if subscription period has ended
    if (new Date() > new Date(req.subscription.current_period_end)) {
        throw ApiError.forbidden('Your subscription has expired. Please renew to continue.');
    }

    next();
};

/**
 * Get usage stats for a feature
 */
const getUsageStats = async (subscriptionId, featureCode) => {
    const subscription = await Subscription.findById(subscriptionId);
    if (!subscription) return null;

    const usage = await SubscriptionUsage.findOne({
        subscription_id: subscriptionId,
        feature_code: featureCode,
        usage_period_start: { $lte: new Date() },
        usage_period_end: { $gte: new Date() }
    });

    return {
        feature_code: featureCode,
        usage_count: usage?.usage_count || 0,
        period_start: subscription.current_period_start,
        period_end: subscription.current_period_end
    };
};

module.exports = {
    requireFeature,
    requireAnyFeature,
    checkUsageLimit,
    incrementUsage,
    requireActiveSubscription,
    getUsageStats
};
