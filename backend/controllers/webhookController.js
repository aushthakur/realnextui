const razorpayService = require('../services/razorpayService');
const { Subscription, Invoice } = require('../models');
const billingService = require('../services/billingService');
const logger = require('../config/logger');

/**
 * Handle Razorpay Webhooks
 */
exports.handleWebhook = async (req, res) => {
    const signature = req.headers['x-razorpay-signature'];
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;

    // In production, verify signature
    // if (!razorpayService.verifyWebhookSignature(req.body, signature, secret)) {
    //     return res.status(400).send('Invalid signature');
    // }

    const { event, payload } = req.body;
    logger.info(`[BILLING] Received Webhook Event: ${event}`);

    try {
        const entity = payload.subscription?.entity || payload.payment?.entity;
        const subId = entity?.id;

        switch (event) {
            case 'subscription.activated':
            case 'subscription.charged':
                await Subscription.findOneAndUpdate(
                    { razorpay_subscription_id: subId },
                    {
                        status: 'active',
                        current_period_end: new Date(entity.current_end * 1000)
                    }
                );
                logger.info(`Subscription ${subId} activated/charged`);
                break;

            case 'subscription.halted':
            case 'subscription.cancelled':
                await Subscription.findOneAndUpdate(
                    { razorpay_subscription_id: subId },
                    { status: 'cancelled' }
                );
                logger.info(`Subscription ${subId} cancelled/halted`);
                break;

            case 'payment.failed':
                const subscription = await Subscription.findOne({ razorpay_subscription_id: payload.payment.entity.subscription_id });
                if (subscription) {
                    await billingService.restrictAccount(subscription.client_id);
                }
                break;
        }

        res.status(200).json({ status: 'ok' });
    } catch (error) {
        logger.error('[BILLING WEBHOOK ERROR]', error);
        res.status(500).send('Internal Server Error');
    }
};
