const { Subscription, Plan, Invoice, Client } = require('../models');
const usageService = require('./usageService');
const logger = require('../config/logger');

/**
 * Billing Service
 * Manages subscription lifecycle, invoices, and payment integration logic
 */
class BillingService {
    /**
     * Create trial subscription for new client
     */
    async createTrial(clientId, planCode = 'starter') {
        const plan = await Plan.findOne({ code: planCode });
        if (!plan) throw new Error(`Plan ${planCode} not found`);

        const now = new Date();
        const trialEnd = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

        return await Subscription.create({
            client_id: clientId,
            plan_id: plan._id,
            status: 'trialing',
            trial_start: now,
            trial_end: trialEnd,
            current_period_start: now,
            current_period_end: trialEnd
        });
    }

    /**
     * Handle Plan Upgrade
     */
    async upgradePlan(clientId, newPlanId) {
        const subscription = await Subscription.findOne({ client_id: clientId, status: { $in: ['active', 'trialing'] } });
        if (!subscription) throw new Error('No active subscription found');

        const newPlan = await Plan.findById(newPlanId);
        if (!newPlan) throw new Error('New plan not found');

        // Logic for proration or immediate charge would go here
        // For now, we update the plan and reset the period
        subscription.plan_id = newPlanId;
        subscription.status = 'active';
        subscription.current_period_start = new Date();
        subscription.current_period_end = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days

        await subscription.save();
        return subscription;
    }

    /**
     * Restrict account when trial/payment fails
     */
    async restrictAccount(clientId) {
        await Client.findByIdAndUpdate(clientId, { status: 'restricted' });
        await Subscription.findOneAndUpdate(
            { client_id: clientId, status: { $ne: 'cancelled' } },
            { status: 'past_due' }
        );
        logger.info(`Account restricted for client ${clientId}`);
    }

    /**
     * Generate Invoice with GST
     */
    async createInvoice(clientId, amount, description = 'Monthly Subscription') {
        const gstRate = 0.18; // 18% GST
        const taxAmount = parseFloat((amount * gstRate).toFixed(2));
        const totalAmount = parseFloat((amount + taxAmount).toFixed(2));

        return await Invoice.create({
            client_id: clientId,
            amount: amount,
            tax_amount: taxAmount,
            total_amount: totalAmount,
            status: 'paid',
            due_date: new Date(),
            line_items: [{
                description,
                amount,
                tax_rate: 18,
                tax_amount: taxAmount
            }]
        });
    }
}

module.exports = new BillingService();
