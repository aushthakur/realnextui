const express = require('express');
const router = express.Router();
const { Plan, Feature, PlanFeature, Subscription } = require('../models');
const { authenticate, optionalAuth } = require('../middleware/auth');
const { ApiError } = require('../middleware/errorHandler');
const razorpayService = require('../services/razorpayService');
const { Payment } = require('../models');

// Defensive helper to ensure client context exists before using req.client.id
const ensureClient = (req) => {
    // Super admins can skip client context check for listing (GET)
    if (req.user?.is_super_admin && req.method === 'GET') {
        return;
    }

    if (!req.client || !req.client.id) {
        throw new ApiError(400, 'Client context is required for this operation. Super Admins must provide a client ID.');
    }
};

/**
 * @route GET /api/subscription/plans
 * @desc Get all public plans (for pricing page)
 * @access Public
 */
router.get('/plans', optionalAuth, async (req, res, next) => {
    try {
        const query = { is_active: true, is_public: true };

        const plans = await Plan.find(query)
            .populate({
                path: 'planFeatures',
                match: { is_enabled: true },
                populate: {
                    path: 'feature_id',
                    match: { is_enabled: true },
                    select: 'code name description category'
                }
            })
            .sort({ sort_order: 1, price_monthly: 1 });

        res.json({
            success: true,
            data: plans
        });
    } catch (error) {
        next(error);
    }
});

/**
 * @route GET /api/subscription/current
 * @desc Get current user's subscription
 * @access Private
 */
router.get('/current', authenticate, async (req, res, next) => {
    try {
        ensureClient(req);
        if (!req.client?.id) {
            return res.json({
                success: true,
                data: null,
                message: 'Global Super Admin context (no client selected)'
            });
        }

        const subscriptionService = require('../services/subscriptionService');
        const subscription = await subscriptionService.getSubscription(req.client.id);

        if (!subscription) {
            return res.json({
                success: true,
                data: null,
                message: 'No active subscription'
            });
        }

        const usage = await subscriptionService.getUsage(req.client.id);

        res.json({
            success: true,
            data: {
                subscription: subscription.toObject({ virtuals: true }),
                usage
            }
        });
    } catch (error) {
        next(error);
    }
});

/**
 * @route POST /api/subscription/checkout
 * @desc Create checkout session for subscription
 * @access Private
 */
router.post('/checkout', authenticate, async (req, res, next) => {
    try {
        const { plan_id, billing_cycle } = req.body;

        if (!req.client) {
            throw ApiError.badRequest('Client context required');
        }

        const plan = await Plan.findById(plan_id);
        if (!plan || !plan.is_active) {
            throw ApiError.notFound('Plan not found');
        }

        if (!razorpayService.razorpay) {
            throw ApiError.badRequest('Payment gateway is not configured');
        }

        const cycle = billing_cycle === 'yearly' ? 'yearly' : 'monthly';

        // Calculate amount
        const amount = cycle === 'yearly' ? plan.price_yearly : plan.price_monthly;
        if (!amount || amount <= 0) {
            throw ApiError.badRequest('Selected plan has invalid price');
        }

        const amountPaise = Math.round(Number(amount) * 100);
        const clientSuffix = String(req.client.id).slice(-8);
        const receipt = `sub_${clientSuffix}_${Date.now()}`.slice(0, 40);

        let order;
        try {
            order = await razorpayService.createOrder({
                amount: amountPaise,
                currency: plan.currency || 'INR',
                receipt,
                notes: {
                    client_id: String(req.client.id),
                    plan_id: String(plan.id),
                    billing_cycle: cycle
                }
            });
        } catch (gatewayError) {
            const reason = gatewayError?.error?.description
                || gatewayError?.error?.reason
                || gatewayError?.description
                || gatewayError?.message
                || 'Failed to create Razorpay order';
            throw ApiError.badRequest(reason);
        }

        await Payment.create({
            client_id: req.client.id,
            amount: Number(amount),
            currency: plan.currency || 'INR',
            status: 'pending',
            payment_method: 'razorpay',
            gateway_order_id: order.id,
            metadata: {
                plan_id: String(plan.id),
                plan_code: plan.code,
                billing_cycle: cycle,
                receipt
            }
        });


        res.json({
            success: true,
            data: {
                plan: {
                    id: plan.id,
                    name: plan.name,
                    code: plan.code
                },
                billing_cycle: cycle,
                amount,
                currency: plan.currency,
                razorpay: {
                    key_id: process.env.RAZORPAY_KEY_ID,
                    order_id: order.id,
                    amount: amountPaise,
                    currency: order.currency
                }
            }
        });
    } catch (error) {
        next(error);
    }
});

/**
 * @route POST /api/subscription/activate
 * @desc Activate subscription (for manual/admin activation)
 * @access Private
 */
router.post('/activate', authenticate, async (req, res, next) => {
    try {
        const { plan_id, billing_cycle } = req.body;

        if (!req.client) {
            throw ApiError.badRequest('Client context required');
        }

        const subscriptionService = require('../services/subscriptionService');

        // Check for existing subscription
        const existing = await Subscription.findOne({
            client_id: req.client.id,
            status: { $in: ['trial', 'active'] }
        });

        if (existing) {
            // Upgrade existing
            const upgraded = await subscriptionService.upgradePlan(req, existing.id, plan_id);
            return res.json({
                success: true,
                data: upgraded,
                message: 'Subscription upgraded'
            });
        }

        // Create new subscription
        const subscription = await subscriptionService.createSubscription(
            req.client.id,
            plan_id,
            billing_cycle || 'monthly'
        );

        res.status(201).json({
            success: true,
            data: subscription,
            message: 'Subscription activated'
        });
    } catch (error) {
        next(error);
    }
});

/**
 * @route POST /api/subscription/change-plan
 * @desc Change plan with downgrade no-charge path; upgrades require checkout
 * @access Private
 */
router.post('/change-plan', authenticate, async (req, res, next) => {
    try {
        const { plan_id, billing_cycle } = req.body;

        if (!req.client || !req.client.id) {
            throw ApiError.badRequest('Client context required');
        }

        const newPlan = await Plan.findById(plan_id);
        if (!newPlan || !newPlan.is_active) {
            throw ApiError.notFound('Plan not found');
        }

        const cycle = billing_cycle === 'yearly' ? 'yearly' : 'monthly';
        const newPrice = Number(cycle === 'yearly' ? newPlan.price_yearly : newPlan.price_monthly);

        const subscription = await Subscription.findOne({
            client_id: req.client.id,
            status: { $in: ['trial', 'active'] }
        }).sort({ created_at: -1 });

        if (!subscription) {
            throw ApiError.notFound('No active subscription found');
        }

        const currentPlan = await Plan.findById(subscription.plan_id);
        if (!currentPlan) {
            throw ApiError.notFound('Current plan not found');
        }

        const currentPrice = Number(cycle === 'yearly' ? currentPlan.price_yearly : currentPlan.price_monthly);

        // Upgrade path should go through Razorpay checkout
        if (newPrice > currentPrice) {
            return res.status(400).json({
                success: false,
                error: 'Upgrade requires payment checkout',
                requires_payment: true
            });
        }

        // No-charge downgrade/same-price switch: apply immediately
        const oldPlanCode = currentPlan.code;
        subscription.plan_id = newPlan._id;
        subscription.billing_cycle = cycle;
        subscription.status = 'active';
        subscription.metadata = {
            ...(subscription.metadata || {}),
            last_downgrade: {
                from_plan: oldPlanCode,
                to_plan: newPlan.code,
                no_charge: true,
                date: new Date()
            }
        };
        await subscription.save();
        await require('../services/subscriptionService').syncClientEntitlements(req.client.id, newPlan);

        const updated = await Subscription.findById(subscription._id).populate('plan_id');
        return res.json({
            success: true,
            message: 'Plan changed successfully (no charge)',
            data: updated
        });
    } catch (error) {
        next(error);
    }
});

/**
 * @route POST /api/subscription/cancel
 * @desc Cancel subscription
 * @access Private
 */
router.post('/cancel', authenticate, async (req, res, next) => {
    try {
        ensureClient(req);
        const { reason, immediate } = req.body;

        const subscription = await Subscription.findOne({
            client_id: req.client.id,
            status: { $in: ['trial', 'active'] }
        });

        if (!subscription) {
            throw ApiError.notFound('No active subscription');
        }

        const subscriptionService = require('../services/subscriptionService');
        const cancelled = await subscriptionService.cancelSubscription(
            req,
            subscription.id,
            reason,
            immediate || false
        );

        res.json({
            success: true,
            data: cancelled,
            message: immediate
                ? 'Subscription cancelled immediately'
                : 'Subscription will be cancelled at end of billing period'
        });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
