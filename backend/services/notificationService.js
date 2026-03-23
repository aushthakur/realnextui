const emailService = require('./emailService');
const waService = require('./waService');
const logger = require('../config/logger');
const { Client } = require('../models');

/**
 * Notification Service
 * Handles sending alerts to clients via multiple channels
 */
class NotificationService {
    /**
     * Send usage threshold alert
     * @param {string} clientId - Client ID
     * @param {string} field - Feature field (contacts, messages, etc)
     * @param {number} threshold - Threshold reached (80 or 100)
     * @param {number} usage - Current usage
     * @param {number} limit - Plan limit
     */
    async sendUsageAlert(clientId, field, threshold, usage, limit) {
        try {
            const client = await Client.findById(clientId);
            if (!client) return;

            const fieldName = this.formatFieldName(field);
            const data = {
                clientName: client.name,
                fieldName,
                threshold,
                usage: usage.toLocaleString(),
                limit: limit.toLocaleString(),
                upgradeUrl: `${process.env.FRONTEND_URL || 'https://realnext.in'}/payments`
            };

            // 1. Send Email
            if (client.email) {
                await this.sendUsageEmail(client.email, data);
            }

            // 2. Send WhatsApp
            if (client.phone) {
                await this.sendUsageWhatsApp(client.phone, data);
            }

            logger.info(`Usage alert (${threshold}%) sent to client ${clientId} for ${field}`);
        } catch (error) {
            logger.error(`Failed to send usage alert to client ${clientId}:`, error);
        }
    }

    async sendUsageEmail(email, data) {
        const subject = data.threshold === 100
            ? `Action Required: Limit reached for ${data.fieldName}`
            : `Warning: You've used ${data.threshold}% of your ${data.fieldName} limit`;

        const content = `
            <h1 style="font-size:24px;font-weight:700;color:#111827;margin:0 0 8px;">
                ${data.fieldName} Limit ${data.threshold === 100 ? 'Reached' : 'Warning'}
            </h1>
            <p style="font-size:15px;color:#6B7280;line-height:1.65;margin:0 0 28px;">
                Hello ${data.clientName}, your account has consumed ${data.usage} out of ${data.limit} ${data.fieldName.toLowerCase()}.
            </p>

            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
                style="background:#F9FAFB;border:1.5px solid #E5E7EB;border-radius:10px;overflow:hidden;margin:0 0 28px;">
                <tr>
                    <td style="padding:20px; text-align:center;">
                        <div style="font-size:32px; font-weight:bold; color:${data.threshold === 100 ? '#EF4444' : '#F59E0B'};">
                            ${data.threshold}% Used
                        </div>
                    </td>
                </tr>
            </table>

            <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 auto 28px;">
                <tr>
                    <td style="border-radius:8px;background:#F97316;">
                        <a href="${data.upgradeUrl}" target="_blank"
                            style="display:inline-block;padding:14px 36px;font-size:15px;font-weight:700;color:#ffffff;text-decoration:none;">
                            Upgrade Plan &rarr;
                        </a>
                    </td>
                </tr>
            </table>
        `;

        await emailService.transporter.sendMail({
            from: emailService.from(),
            to: email,
            subject,
            html: emailService.baseLayout(content, subject)
        });
    }

    async sendUsageWhatsApp(phone, data) {
        const message = data.threshold === 100
            ? `🚨 *Limit Reached!* Your RealNext account has used 100% of your ${data.fieldName} quota (${data.usage}/${data.limit}). Please upgrade your plan to avoid service interruption: ${data.upgradeUrl}`
            : `⚠️ *Usage Warning:* You have used ${data.threshold}% of your ${data.fieldName} quota on RealNext (${data.usage}/${data.limit}). Upgrade now to stay ahead: ${data.upgradeUrl}`;

        // Send via Master/SuperAdmin context since this is a system notification
        await waService.sendLiveMessage({
            to: phone.startsWith('+') ? phone : `+91${phone}`, // Default to IN if no prefix
            type: 'text',
            text: { body: message }
        }, null); // null clientId uses Master/SuperAdmin auth
    }

    /**
     * Send trial expiry alert
     * @param {string} clientId - Client ID
     * @param {Date} trialEnd - End date of trial
     */
    async sendTrialExpiryAlert(clientId, trialEnd) {
        try {
            const client = await Client.findById(clientId);
            if (!client) return;

            const daysRemaining = 2; // Fixed for the current logic
            const data = {
                clientName: client.name,
                trialEnd: trialEnd.toLocaleDateString(),
                upgradeUrl: `${process.env.FRONTEND_URL || 'https://realnext.in'}/payments`
            };

            // 1. Send Email
            if (client.email) {
                const subject = `Your Free Trial ends in ${daysRemaining} days`;
                const content = `
                    <h1 style="font-size:24px;font-weight:700;color:#111827;margin:0 0 8px;">
                        Trial Ending Soon ⏳
                    </h1>
                    <p style="font-size:15px;color:#6B7280;line-height:1.65;margin:0 0 28px;">
                        Hello ${data.clientName}, your 14-day free trial of RealNext will end on <strong>${data.trialEnd}</strong>. Upgrade now to keep accessing all premium features without interruption.
                    </p>

                    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 auto 28px;">
                        <tr>
                            <td style="border-radius:8px;background:#F97316;">
                                <a href="${data.upgradeUrl}" target="_blank"
                                    style="display:inline-block;padding:14px 36px;font-size:15px;font-weight:700;color:#ffffff;text-decoration:none;">
                                    Upgrade to Pro &rarr;
                                </a>
                            </td>
                        </tr>
                    </table>
                `;

                await emailService.transporter.sendMail({
                    from: emailService.from(),
                    to: client.email,
                    subject,
                    html: emailService.baseLayout(content, subject)
                });
            }

            // 2. Send WhatsApp
            if (client.phone) {
                const message = `⏳ *Trial Ending Soon:* Hello ${client.name}, your RealNext free trial ends in 2 days. Upgrade your plan now to continue using all features: ${data.upgradeUrl}`;
                await waService.sendLiveMessage({
                    to: client.phone.startsWith('+') ? client.phone : `+91${client.phone}`,
                    type: 'text',
                    text: { body: message }
                }, null);
            }

            logger.info(`Trial expiry alert sent to client ${clientId}`);
        } catch (error) {
            logger.error(`Failed to send trial expiry alert to client ${clientId}:`, error);
        }
    }

    formatFieldName(field) {
        const map = {
            'contacts': 'Contacts',
            'messages': 'Monthly Messages',
            'ai_tokens': 'AI Tokens',
            'flows': 'Flows',
            'team_members': 'Team Members',
            'campaigns': 'Monthly Campaigns'
        };
        return map[field] || field;
    }
}

module.exports = new NotificationService();
