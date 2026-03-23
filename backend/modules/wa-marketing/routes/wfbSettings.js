const express = require('express');
const router = express.Router();
const { WaSetting } = require('../../../models');
const { authenticate } = require('../../../middleware/auth');
const { requireClientAccess } = require('../../../middleware/roles');
const { enforceClientScope, setClientContext } = require('../../../middleware/scopeEnforcer');
const logger = require('../../../config/logger');
const { ApiError } = require('../../../middleware/errorHandler');

// All routes require authentication and target tenant context
router.use(authenticate, requireClientAccess, setClientContext, enforceClientScope);

// Helper
const ensureClient = async (req) => {
    // If we already have a client, skip lookup
    if (req.client && req.client.id) return;

    // If Super Admin, attempt to find a default context
    if (req.user?.is_super_admin) {
        const { Client } = require('../../../models');
        const masterClient = await Client.findOne({
            name: /master|admin|realnext/i
        }) || await Client.findOne({});

        if (masterClient) {
            req.client = masterClient.toObject({ virtuals: true });
            return;
        }
    }

    // If still no client, only allow GET/OPTIONS to proceed
    if (req.method === 'GET' || req.method === 'OPTIONS') {
        return;
    }

    throw new ApiError(400, 'Client context is required.');
};

const isMasterLikeClient = (client) => {
    const name = (client?.name || '').toString();
    return /master|admin|realnext/i.test(name);
};

const getExternalClientId = (req) => {
    const explicitClient = req.headers['x-client-id'] || req.headers['x-tenant-id'] || req.query?.client_id || req.query?.tenant_id;
    if (req.user?.is_super_admin && !explicitClient) {
        return null;
    }
    return req.client?.id || null;
};

router.get('/whatsapp', async (req, res, next) => {
    try {
        const isSuperAdmin = !!req.user?.is_super_admin;
        await ensureClient(req);

        const masterContext = !req.client?.id || isMasterLikeClient(req.client);
        if (isSuperAdmin && masterContext) {
            return res.json({
                success: true,
                data: {
                    wa_email: process.env.WA_EMAIL || '',
                    wa_password: process.env.WA_PASSWORD ? '********' : '',
                    meta_app_id: '',
                    waba_id: '',
                    system_user_token: '',
                    webhook_verify_token: '',
                    credentials_source: 'env',
                    credentials_configured: !!(process.env.WA_EMAIL && process.env.WA_PASSWORD)
                }
            });
        }

        if (!req.client?.id) {
            return res.json({ success: true, data: {} });
        }

        const waService = require('../../../services/waService');
        let settings = await WaSetting.findOne({ client_id: req.client.id });

        // Attempt to sync from external API to fill gaps
        try {
            const externalSettings = await waService.getWaSettings(getExternalClientId(req));
            if (externalSettings) {
                const update = {};
                if (!settings?.waba_id && externalSettings.waba_id) update.waba_id = externalSettings.waba_id;
                if (!settings?.meta_app_id && externalSettings.app_id) update.meta_app_id = externalSettings.app_id;
                if (!settings?.system_user_token && externalSettings.access_token) update.system_user_token = externalSettings.access_token;
                if (!settings?.webhook_verify_token && externalSettings.webhook_verify_token) update.webhook_verify_token = externalSettings.webhook_verify_token;

                if (Object.keys(update).length > 0) {
                    settings = await WaSetting.findOneAndUpdate(
                        { client_id: req.client.id },
                        { $set: update },
                        { upsert: true, new: true }
                    );
                    logger.info(`[WFB_API] Synced WA credentials from external for client: ${req.client.id}`);
                }
            }
        } catch (syncError) {
            logger.warn(`[WFB_API] WA settings sync failed: ${syncError.message}`);
        }

        if (!settings) {
            settings = {
                wa_email: '',
                wa_password: '',
                meta_app_id: '',
                waba_id: '',
                system_user_token: '',
                webhook_verify_token: '',
                credentials_source: 'client',
                credentials_configured: false
            };
        } else {
            settings = {
                ...(settings.toObject ? settings.toObject({ virtuals: true }) : settings),
                credentials_source: 'client',
                credentials_configured: !!(settings.wa_email && settings.wa_password)
            };
        }
        res.json({ success: true, data: settings });
    } catch (error) {
        logger.error('[WFB_API] Failed to get local WA Settings', error);
        next(error);
    }
});

/**
 * @route POST /api/wfb-settings/whatsapp
 * @desc Save WhatsApp API Settings natively to Tenant DB and Sync with External API
 */
router.post('/whatsapp', async (req, res, next) => {
    try {
        const isSuperAdmin = !!req.user?.is_super_admin;
        await ensureClient(req);
        if (!req.client?.id) {
            throw new ApiError(400, 'Client context required for mutation');
        }

        const updateFields = {};
        const fields = ['wa_email', 'wa_password', 'meta_app_id', 'waba_id', 'system_user_token', 'webhook_verify_token'];
        fields.forEach(field => {
            if (req.body[field] !== undefined) {
                updateFields[field] = req.body[field];
            }
        });

        const masterContext = !req.client?.id || isMasterLikeClient(req.client);
        if (isSuperAdmin && masterContext) {
            delete updateFields.wa_email;
            delete updateFields.wa_password;
        }

        const settings = await WaSetting.findOneAndUpdate(
            { client_id: req.client.id },
            { $set: updateFields },
            { upsert: true, new: true }
        );

        // --- SYNC WITH EXTERNAL API ---
        try {
            const waService = require('../../../services/waService');
            // Mapping for external API expectation (from documented fields)
            const syncPayload = {
                whatsapp_token: settings.system_user_token,
                phone_number_id: '', // Will be updated per number or use primary
                waba_id: settings.waba_id,
                verify_token: settings.webhook_verify_token
            };

            await waService.saveWaSettings(syncPayload, getExternalClientId(req));
            logger.info(`[WFB_API] Synced WA Settings for Client: ${req.client.id}`);
        } catch (syncError) {
            logger.warn(`[WFB_API] External sync failed, but local settings saved: ${syncError.message}`);
        }

        res.json({ success: true, data: settings });
    } catch (error) {
        logger.error('[WFB_API] Failed to save local WA Settings', error);
        next(error);
    }
});

/**
 * @route GET /api/wfb-settings/openai
 * @desc Get OpenAI API Settings
 */
router.get('/openai', async (req, res, next) => {
    try {
        await ensureClient(req);
        if (!req.client?.id) return res.json({ success: true, data: { api_key: '', model: 'gpt-3.5-turbo' } });

        let settings = await WaSetting.findOne({ client_id: req.client.id });
        const openAiData = settings?.metadata?.openai || { api_key: '', model: 'gpt-3.5-turbo' };
        res.json({ success: true, data: openAiData });
    } catch (error) {
        logger.error('[WFB_API] Failed to get local OpenAI Settings', error);
        next(error);
    }
});

/**
 * @route POST /api/wfb-settings/openai
 * @desc Save OpenAI API Settings
 */
router.post('/openai', async (req, res, next) => {
    try {
        await ensureClient(req);
        if (!req.client?.id) throw new ApiError(400, 'Client context required');

        const settings = await WaSetting.findOneAndUpdate(
            { client_id: req.client.id },
            { $set: { 'metadata.openai': req.body } },
            { upsert: true, new: true }
        );

        // Sync with external
        try {
            const waService = require('../../../services/waService');
            await waService.saveOpenAiSettings(req.body, getExternalClientId(req));
        } catch (syncError) {
            logger.warn(`[WFB_API] OpenAI sync failed: ${syncError.message}`);
        }

        res.json({ success: true, data: settings.metadata.openai });
    } catch (error) {
        logger.error('[WFB_API] Failed to save local OpenAI Settings', error);
        next(error);
    }
});

/**
 * @route GET /api/wfb-settings/phone-numbers
 * @desc Get registered Phone Numbers for Tenant
 */
router.get('/phone-numbers', async (req, res, next) => {
    try {
        await ensureClient(req);
        if (!req.client?.id) return res.json({ success: true, data: [] });

        const waService = require('../../../services/waService');

        let localSettings = await WaSetting.findOne({ client_id: req.client.id });
        let localNumbers = localSettings?.phone_numbers || [];

        // Attempt to sync from external API
        try {
            const externalNumbers = await waService.getPhoneNumbers(getExternalClientId(req));

            if (Array.isArray(externalNumbers) && externalNumbers.length > 0) {
                // Merge/Sync logic: If external number doesn't exist locally, add it
                // Or simply overwrite local if we want external to be source of truth
                // For now, let's merge unique IDs
                const syncBatch = [...localNumbers];
                let changed = false;

                externalNumbers.forEach(ext => {
                    const exists = syncBatch.find(p => p.phone_number_id === ext.phone_number_id);
                    if (!exists) {
                        syncBatch.push({
                            _id: ext._id || new Date().getTime().toString() + Math.random().toString(36).substr(2, 5),
                            phone_number_id: ext.phone_number_id,
                            display_name: ext.display_name || 'Sync Number',
                            synchronized: true
                        });
                        changed = true;
                    }
                });

                if (changed) {
                    localSettings = await WaSetting.findOneAndUpdate(
                        { client_id: req.client.id },
                        { $set: { phone_numbers: syncBatch } },
                        { upsert: true, new: true }
                    );
                    localNumbers = localSettings.phone_numbers;
                    logger.info(`[WFB_API] Synced ${syncBatch.length} phone numbers for client ${req.client.id}`);
                }
            }
        } catch (syncError) {
            logger.warn(`[WFB_API] Failed to sync phone numbers from external: ${syncError.message}`);
        }

        res.json({ success: true, data: localNumbers });
    } catch (error) {
        logger.error('[WFB_API] Failed to get local Phone Numbers', error);
        next(error);
    }
});

/**
 * @route POST /api/wfb-settings/phone-numbers
 * @desc Register a new Phone Number for Tenant
 */
router.post('/phone-numbers', async (req, res, next) => {
    try {
        await ensureClient(req);
        if (!req.client?.id) throw new ApiError(400, 'Client context required');

        const newPhone = { ...req.body, _id: req.body._id || new Date().getTime().toString() };

        const settings = await WaSetting.findOneAndUpdate(
            { client_id: req.client.id },
            { $push: { phone_numbers: newPhone } },
            { upsert: true, new: true }
        );

        // Sync with external
        try {
            const waService = require('../../../services/waService');
            // External payload mapping
            const externalPhone = {
                display_name: newPhone.display_name,
                phone_number_id: newPhone.phone_number_id,
                waba_id: settings.waba_id,
                whatsapp_token: settings.system_user_token,
                verify_token: settings.webhook_verify_token,
                bot_id: newPhone.bot_id
            };
            await waService.createPhoneNumber(externalPhone, getExternalClientId(req));
        } catch (syncError) {
            logger.warn(`[WFB_API] Phone registration sync failed: ${syncError.message}`);
        }

        res.json({ success: true, data: newPhone });
    } catch (error) {
        logger.error('[WFB_API] Failed to add local Phone Number', error);
        next(error);
    }
});

/**
 * @route PUT /api/wfb-settings/phone-numbers/:id
 * @desc Update a Phone Number for Tenant
 */
router.put('/phone-numbers/:id', async (req, res, next) => {
    try {
        ensureClient(req);
        const settings = await WaSetting.findOne({ client_id: req.client.id });
        if (!settings) throw new ApiError(404, 'Settings not found');

        const phoneIndex = settings.phone_numbers.findIndex(p => p._id === req.params.id || p.id === req.params.id);
        if (phoneIndex === -1) throw new ApiError(404, 'Phone number not found');

        settings.phone_numbers[phoneIndex] = { ...settings.phone_numbers[phoneIndex], ...req.body };
        settings.markModified('phone_numbers');
        await settings.save();

        res.json({ success: true, data: settings.phone_numbers[phoneIndex] });
    } catch (error) {
        logger.error(`[WFB_API] Failed to update local Phone Number ${req.params.id}`, error);
        next(error);
    }
});

module.exports = router;

