const Razorpay = require('razorpay');
const crypto = require('crypto');
const path = require('path');
const dotenv = require('dotenv');
const logger = require('../config/logger');

class RazorpayService {
    constructor() {
        this.razorpay = null;
        this.initializeClient();
    }

    initializeClient() {
        // Fallback load for environments where process cwd is not backend/
        if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
            dotenv.config({ path: path.resolve(__dirname, '../.env') });
        }

        if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
            this.razorpay = new Razorpay({
                key_id: process.env.RAZORPAY_KEY_ID,
                key_secret: process.env.RAZORPAY_KEY_SECRET,
            });
            console.log('[SUCCESS] Razorpay Service Initialized');
        } else {
            console.warn('[WARNING] Razorpay API keys missing. Payment features will be disabled.');
        }
    }

    ensureInitialized() {
        if (!this.razorpay) {
            this.initializeClient();
        }
    }

    /**
     * Create a Razorpay customer
     */
    async createCustomer(name, email, contact) {
        this.ensureInitialized();
        if (!this.razorpay) {
            logger.warn('Razorpay not initialized. Skipping customer creation.');
            return null;
        }
        try {
            return await this.razorpay.customers.create({ name, email, contact });
        } catch (error) {
            logger.error('Razorpay Create Customer Error:', error);
            throw error;
        }
    }

    /**
     * Create a subscription
     */
    async createSubscription(planId, customerId, totalCount = 12) {
        this.ensureInitialized();
        if (!this.razorpay) {
            logger.warn('Razorpay not initialized. Skipping subscription creation.');
            return null;
        }
        try {
            return await this.razorpay.subscriptions.create({
                plan_id: planId,
                customer_id: customerId,
                total_count: totalCount,
                quantity: 1,
                customer_notify: 1,
            });
        } catch (error) {
            logger.error('Razorpay Create Subscription Error:', error);
            throw error;
        }
    }

    /**
     * Create one-time order
     */
    async createOrder({ amount, currency = 'INR', receipt, notes = {} }) {
        this.ensureInitialized();
        if (!this.razorpay) {
            throw new Error('Razorpay is not configured');
        }

        return this.razorpay.orders.create({
            amount,
            currency,
            receipt,
            notes
        });
    }

    async fetchPayment(paymentId) {
        this.ensureInitialized();
        if (!this.razorpay) {
            throw new Error('Razorpay is not configured');
        }
        return this.razorpay.payments.fetch(paymentId);
    }

    /**
     * Verify Checkout Signature
     */
    verifyPaymentSignature({ razorpay_order_id, razorpay_payment_id, razorpay_signature }) {
        if (!process.env.RAZORPAY_KEY_SECRET) {
            logger.warn('RAZORPAY_KEY_SECRET missing; signature verification cannot run');
            return false;
        }

        const body = `${razorpay_order_id}|${razorpay_payment_id}`;
        const expectedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(body)
            .digest('hex');

        return expectedSignature === razorpay_signature;
    }

    /**
     * Verify Webhook Signature
     */
    verifyWebhookSignature(body, signature, secret) {
        const hmac = crypto.createHmac('sha256', secret);
        hmac.update(JSON.stringify(body));
        const generatedSignature = hmac.digest('hex');
        return generatedSignature === signature;
    }
}

module.exports = new RazorpayService();
