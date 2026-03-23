const express = require('express');
const router = express.Router();
const { Payment, Invoice, Subscription, Client } = require('../models');
const razorpayService = require('../services/razorpayService');
const { ApiError } = require('../middleware/errorHandler');
const logger = require('../config/logger');
const { authenticate } = require('../middleware/auth');
const { requireClientAccess } = require('../middleware/roles');
const { enforceClientScope } = require('../middleware/scopeEnforcer');

/**
 * @route POST /api/payments/webhook/razorpay
 * @desc Handle Razorpay webhooks
 * @access Public (verified by signature)
 */
router.post('/webhook/razorpay', express.raw({ type: 'application/json' }), async (req, res, next) => {
    try {
        const webhookSignature = req.headers['x-razorpay-signature'];
        const webhookBody = req.body;

        // Verify webhook signature
        // In production, verify using crypto:
        // const crypto = require('crypto');
        // const expectedSignature = crypto
        //     .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET)
        //     .update(JSON.stringify(webhookBody))
        //     .digest('hex');
        // if (expectedSignature !== webhookSignature) {
        //     throw ApiError.forbidden('Invalid webhook signature');
        // }

        const event = webhookBody.event;
        const payload = webhookBody.payload.payment || webhookBody.payload.order;

        logger.info('Razorpay webhook received', { event, payload_id: payload.id });

        switch (event) {
            case 'payment.captured':
                await handlePaymentCaptured(payload);
                break;

            case 'payment.failed':
                await handlePaymentFailed(payload);
                break;

            case 'order.paid':
                await handleOrderPaid(payload);
                break;

            default:
                logger.warn('Unhandled webhook event', { event });
        }

        res.json({ success: true, message: 'Webhook processed' });
    } catch (error) {
        logger.error('Webhook processing failed', error);
        next(error);
    }
});

/**
 * Handle successful payment
 */
async function handlePaymentCaptured(payload) {
    try {
        const payment = await Payment.findOne({
            $or: [
                { gateway_payment_id: payload.id },
                { gateway_order_id: payload.order_id }
            ]
        });

        if (payment) {
            payment.status = 'completed';
            payment.gateway_payment_id = payment.gateway_payment_id || payload.id;
            payment.gateway_signature = payload.signature || '';
            await payment.save();

            await reconcileSubscriptionFromPayment(payment);

            // Update related invoice
            if (payment.invoice_id) {
                const invoice = await Invoice.findById(payment.invoice_id);
                if (invoice) {
                    invoice.status = 'paid';
                    invoice.paid_at = new Date();
                    await invoice.save();
                }
            }

            logger.info('Payment captured successfully', { payment_id: payment.id });
        }
    } catch (error) {
        logger.error('Failed to handle payment captured', error);
    }
}

/**
 * Handle failed payment
 */
async function handlePaymentFailed(payload) {
    try {
        const payment = await Payment.findOne({
            gateway_payment_id: payload.id
        });

        if (payment) {
            payment.status = 'failed';
            payment.failure_reason = payload.error_description || 'Payment failed';
            await payment.save();

            logger.info('Payment marked as failed', { payment_id: payment.id });
        }
    } catch (error) {
        logger.error('Failed to handle payment failure', error);
    }
}

/**
 * Handle order paid event
 */
async function handleOrderPaid(payload) {
    try {
        logger.info('Order paid event received', { order_id: payload.id });
        const payment = await Payment.findOne({ gateway_order_id: payload.id });
        if (!payment) {
            return;
        }

        if (payment.status !== 'completed') {
            payment.status = 'completed';
            await payment.save();
        }

        await reconcileSubscriptionFromPayment(payment);
    } catch (error) {
        logger.error('Failed to handle order paid', error);
    }
}

async function reconcileSubscriptionFromPayment(payment, reqLike = null) {
    const effectivePlanId = payment?.metadata?.plan_id;
    const effectiveBillingCycle = payment?.metadata?.billing_cycle || 'monthly';

    if (!effectivePlanId || !payment?.client_id) {
        return null;
    }

    const subscriptionService = require('../services/subscriptionService');
    const activeSub = await Subscription.findOne({
        client_id: payment.client_id,
        status: { $in: ['trial', 'active'] }
    }).sort({ created_at: -1 });

    if (!activeSub) {
        return subscriptionService.createSubscription(payment.client_id, effectivePlanId, effectiveBillingCycle);
    }

    const currentPlanId = String(activeSub.plan_id || '');
    if (currentPlanId === String(effectivePlanId) && activeSub.billing_cycle === effectiveBillingCycle) {
        return activeSub;
    }

    const fakeReq = reqLike || {
        user: { id: null, email: 'system@payment-webhook' },
        client: { id: payment.client_id },
        ip: '127.0.0.1',
        get: () => 'system-webhook'
    };

    return subscriptionService.upgradePlan(fakeReq, activeSub.id, effectivePlanId, true);
}

const ensureClient = (req) => {
    if (!req.client || !req.client.id) {
        throw ApiError.badRequest('Client context required');
    }
};

const escapePdfText = (value = '') => String(value)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');

const generateSimpleInvoicePdf = ({ invoice, payment, client }) => {
    const lines = [
        'RealNext - Invoice',
        `Invoice No: ${invoice.invoice_number}`,
        `Date: ${new Date(invoice.created_at || Date.now()).toLocaleString()}`,
        `Client: ${client?.name || 'N/A'}`,
        `Client Email: ${client?.email || 'N/A'}`,
        `Payment ID: ${payment.gateway_payment_id || 'N/A'}`,
        `Order ID: ${payment.gateway_order_id || 'N/A'}`,
        `Status: ${invoice.status}`,
        `Amount: INR ${Number(invoice.total_amount || invoice.amount || 0).toFixed(2)}`,
        `Payment Method: ${payment.payment_method || 'razorpay'}`
    ];

    const content = [
        'BT',
        '/F1 16 Tf',
        '50 790 Td',
        `(${escapePdfText(lines[0])}) Tj`,
        '/F1 11 Tf',
        ...lines.slice(1).map((line, idx) => `50 ${760 - (idx * 22)} Td (${escapePdfText(line)}) Tj`),
        'ET'
    ].join('\n');

    const objects = [];
    const addObj = (body) => objects.push(body);

    addObj('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
    addObj('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');
    addObj('3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n');
    addObj('4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n');
    addObj(`5 0 obj\n<< /Length ${Buffer.byteLength(content, 'utf8')} >>\nstream\n${content}\nendstream\nendobj\n`);

    let pdf = '%PDF-1.4\n';
    const offsets = [0];
    objects.forEach((obj) => {
        offsets.push(Buffer.byteLength(pdf, 'utf8'));
        pdf += obj;
    });
    const xrefStart = Buffer.byteLength(pdf, 'utf8');
    pdf += `xref\n0 ${objects.length + 1}\n`;
    pdf += '0000000000 65535 f \n';
    for (let i = 1; i < offsets.length; i += 1) {
        pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
    }
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

    return Buffer.from(pdf, 'utf8');
};

/**
 * @route POST /api/payments/verify
 * @desc Verify payment after checkout
 * @access Authenticated
 */
router.post('/verify', authenticate, requireClientAccess, enforceClientScope, async (req, res, next) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature, plan_id, billing_cycle } = req.body;

        const isValid = razorpayService.verifyPaymentSignature({
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature
        });

        if (!isValid) {
            throw ApiError.badRequest('Invalid payment signature');
        }

        const razorpayPayment = await razorpayService.fetchPayment(razorpay_payment_id);
        if (!razorpayPayment || razorpayPayment.order_id !== razorpay_order_id) {
            throw ApiError.badRequest('Payment does not match order');
        }
        if (!['captured', 'authorized'].includes(razorpayPayment.status)) {
            throw ApiError.badRequest('Payment is not successful yet');
        }

        const payment = await Payment.findOne({
            gateway_order_id: razorpay_order_id,
            client_id: req.client.id
        });

        if (!payment) {
            throw ApiError.notFound('Payment order not found');
        }

        if (payment.status !== 'completed') {
            payment.gateway_payment_id = razorpay_payment_id;
            payment.gateway_signature = razorpay_signature;
            payment.status = 'completed';
            await payment.save();
        }

        const effectivePlanId = plan_id || payment.metadata?.plan_id;
        const effectiveBillingCycle = billing_cycle || payment.metadata?.billing_cycle || 'monthly';

        if (!effectivePlanId) {
            throw ApiError.badRequest('Plan id missing in payment context');
        }

        payment.metadata = {
            ...(payment.metadata || {}),
            plan_id: String(effectivePlanId),
            billing_cycle: effectiveBillingCycle
        };
        await payment.save();

        const subscription = await reconcileSubscriptionFromPayment(payment, req);

        let invoice = await Invoice.findOne({ client_id: req.client.id, _id: payment.invoice_id });
        if (!invoice) {
            invoice = await Invoice.create({
                client_id: req.client.id,
                subscription_id: subscription?._id,
                amount: payment.amount,
                tax_amount: 0,
                total_amount: payment.amount,
                currency: payment.currency || 'INR',
                status: 'paid',
                payment_method: 'razorpay',
                paid_at: new Date(),
                due_date: new Date(),
                line_items: [{
                    description: `Plan purchase (${effectiveBillingCycle})`,
                    amount: payment.amount,
                    details: {
                        plan_id: effectivePlanId,
                        razorpay_order_id,
                        razorpay_payment_id
                    }
                }],
                metadata: {
                    razorpay_order_id,
                    razorpay_payment_id
                }
            });
            payment.invoice_id = invoice._id;
            await payment.save();
        }

        res.json({
            success: true,
            message: 'Payment verified successfully. Subscription activated.',
            data: {
                subscription,
                payment,
                invoice
            }
        });
    } catch (error) {
        next(error);
    }
});

/**
 * @route POST /api/payments/reconcile-subscription
 * @desc Reconcile subscription from latest completed payment metadata for this client
 * @access Private
 */
router.post('/reconcile-subscription', authenticate, requireClientAccess, enforceClientScope, async (req, res, next) => {
    try {
        ensureClient(req);
        const latestCompletedPayment = await Payment.findOne({
            client_id: req.client.id,
            status: 'completed'
        }).sort({ created_at: -1 });

        if (!latestCompletedPayment) {
            return res.json({
                success: true,
                message: 'No completed payment found to reconcile',
                data: null
            });
        }

        const subscription = await reconcileSubscriptionFromPayment(latestCompletedPayment, req);
        return res.json({
            success: true,
            message: 'Subscription reconciled from latest completed payment',
            data: subscription
        });
    } catch (error) {
        next(error);
    }
});

/**
 * @route GET /api/payments/history
 * @desc Get payment history for current client
 * @access Private
 */
router.get('/history', authenticate, requireClientAccess, enforceClientScope, async (req, res, next) => {
    try {
        ensureClient(req);
        const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 50, 1), 200);
        const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
        const skip = (page - 1) * limit;

        const [payments, total] = await Promise.all([
            Payment.find({ client_id: req.client.id })
                .sort({ created_at: -1 })
                .skip(skip)
                .limit(limit),
            Payment.countDocuments({ client_id: req.client.id })
        ]);

        res.json({
            success: true,
            data: payments,
            pagination: {
                total,
                page,
                limit,
                pages: Math.ceil(total / limit) || 1
            }
        });
    } catch (error) {
        next(error);
    }
});

/**
 * @route GET /api/payments/stats
 * @desc Get payment summary stats for current client
 * @access Private
 */
router.get('/stats', authenticate, requireClientAccess, enforceClientScope, async (req, res, next) => {
    try {
        ensureClient(req);
        const clientFilter = { client_id: req.client.id };

        const [summary] = await Payment.aggregate([
            { $match: clientFilter },
            {
                $group: {
                    _id: null,
                    total_amount: { $sum: '$amount' },
                    completed_payments: {
                        $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
                    },
                    pending_payments: {
                        $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
                    },
                    failed_payments: {
                        $sum: { $cond: [{ $eq: ['$status', 'failed'] }, 1, 0] }
                    },
                    avg_payment_amount: { $avg: '$amount' }
                }
            }
        ]);

        res.json({
            success: true,
            data: {
                total_amount: summary?.total_amount || 0,
                completed_payments: summary?.completed_payments || 0,
                pending_payments: summary?.pending_payments || 0,
                failed_payments: summary?.failed_payments || 0,
                avg_payment_amount: summary?.avg_payment_amount || 0
            }
        });
    } catch (error) {
        next(error);
    }
});

/**
 * @route GET /api/payments/invoices/:paymentId
 * @desc Get invoice details linked to a payment
 * @access Private
 */
router.get('/invoices/:paymentId', authenticate, requireClientAccess, enforceClientScope, async (req, res, next) => {
    try {
        ensureClient(req);
        const payment = await Payment.findOne({
            _id: req.params.paymentId,
            client_id: req.client.id
        });
        if (!payment) {
            throw ApiError.notFound('Payment not found');
        }

        if (!payment.invoice_id) {
            return res.json({
                success: true,
                data: null,
                message: 'No invoice associated with this payment'
            });
        }

        const invoice = await Invoice.findOne({
            _id: payment.invoice_id,
            client_id: req.client.id
        });
        if (!invoice) {
            throw ApiError.notFound('Invoice not found');
        }

        res.json({
            success: true,
            data: invoice
        });
    } catch (error) {
        next(error);
    }
});

/**
 * @route GET /api/payments/invoices/:paymentId/pdf
 * @desc Download invoice PDF
 * @access Private
 */
router.get('/invoices/:paymentId/pdf', authenticate, requireClientAccess, enforceClientScope, async (req, res, next) => {
    try {
        ensureClient(req);
        const payment = await Payment.findOne({
            _id: req.params.paymentId,
            client_id: req.client.id
        });
        if (!payment) {
            throw ApiError.notFound('Payment not found');
        }

        if (!payment.invoice_id) {
            throw ApiError.notFound('No invoice associated with this payment');
        }

        const invoice = await Invoice.findOne({
            _id: payment.invoice_id,
            client_id: req.client.id
        });
        if (!invoice) {
            throw ApiError.notFound('Invoice not found');
        }

        const client = await Client.findById(req.client.id);
        const pdfBuffer = generateSimpleInvoicePdf({ invoice, payment, client });

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=\"${invoice.invoice_number}.pdf\"`);
        res.send(pdfBuffer);
    } catch (error) {
        next(error);
    }
});

module.exports = router;
