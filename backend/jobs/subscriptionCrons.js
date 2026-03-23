const cron = require('node-cron');
const { Subscription, Client } = require('../models');
const billingService = require('../services/billingService');
const logger = require('../config/logger');

/**
 * Subscription Cron Jobs
 * Runs daily at midnight
 */
const startSubscriptionCrons = () => {
    // 1. Trial Expiry Check (Daily at 00:00)
    cron.schedule('0 0 * * *', async () => {
        logger.info('[CRON] Starting Trial Expiry Check...');
        const now = new Date();

        try {
            const expiredTrials = await Subscription.find({
                status: 'trialing',
                trial_end: { $lte: now }
            });

            for (const sub of expiredTrials) {
                // If they have a razorpay subscription active, they might have already converted
                // Otherwise, restrict account
                if (!sub.razorpay_subscription_id) {
                    await billingService.restrictAccount(sub.client_id);
                    logger.info(`[CRON] Restricted client ${sub.client_id} due to trial expiry`);
                }
            }
        } catch (error) {
            logger.error('[CRON ERROR] Trial Expiry Check:', error);
        }
    });

    // 2. Dunning / Grace Period Check (Daily at 01:00)
    cron.schedule('0 1 * * *', async () => {
        logger.info('[CRON] Starting Grace Period Check...');
        const now = new Date();

        try {
            const overdueSubscriptions = await Subscription.find({
                status: 'past_due',
                grace_period_until: { $lte: now }
            });

            for (const sub of overdueSubscriptions) {
                await billingService.restrictAccount(sub.client_id);
                logger.info(`[CRON] Restricted client ${sub.client_id} due to grace period expiry`);
            }
        } catch (error) {
            logger.error('[CRON ERROR] Grace Period Check:', error);
        }
    });

    // 3. Trial Expiry Notification (Daily at 09:00 - morning alert)
    cron.schedule('0 9 * * *', async () => {
        logger.info('[CRON] Starting Trial Expiry Notification Check...');
        const notificationService = require('../services/notificationService');
        const twoDaysFromNow = new Date();
        twoDaysFromNow.setDate(twoDaysFromNow.getDate() + 2);

        // Start of day and end of day for twoDaysFromNow
        const start = new Date(twoDaysFromNow.setHours(0, 0, 0, 0));
        const end = new Date(twoDaysFromNow.setHours(23, 59, 59, 999));

        try {
            const trialsEndingSoon = await Subscription.find({
                status: 'trialing',
                trial_ends_at: { $gte: start, $lte: end }
            });

            for (const sub of trialsEndingSoon) {
                await notificationService.sendTrialExpiryAlert(sub.client_id, sub.trial_ends_at);
            }
        } catch (error) {
            logger.error('[CRON ERROR] Trial Expiry Notification:', error);
        }
    });
};

module.exports = { startSubscriptionCrons };
