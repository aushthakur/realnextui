const express = require('express');
const router = express.Router();
const { WaConversation, WaMessage } = require('../../../models');
const waService = require('../../../services/waService');
const { authenticate } = require('../../../middleware/auth');
const { requireAnyFeature } = require('../../../middleware/featureGate');
const { requireClientAccess } = require('../../../middleware/roles');
const { enforceClientScope, setClientContext } = require('../../../middleware/scopeEnforcer');
const { ApiError } = require('../../../middleware/errorHandler');
const logger = require('../../../config/logger');

const getExternalClientId = (req) => {
    const explicitClient = req.headers['x-client-id'] || req.headers['x-tenant-id'] || req.query?.client_id || req.query?.tenant_id;
    if (req.user?.is_super_admin && !explicitClient) {
        return null;
    }
    return req.client?.id || null;
};

// All Live Chat routes require authentication, client context, and WA Marketing feature
router.use(authenticate, requireClientAccess, setClientContext, enforceClientScope);
router.use(requireAnyFeature('conversations', 'campaigns', 'wa_marketing'));

const ensureClient = async (req) => {
    // If we already have a client, skip lookup
    if (req.client && req.client.id) return;

    // Super admins bypass client context check for listing (GET)
    if (req.user?.is_super_admin && req.method === 'GET') {
        return;
    }

    // Attempt to find a default context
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

/**
 * @route GET /api/wa-marketing/conversations
 * @desc Get all active conversations from local DB
 */
router.get('/', async (req, res, next) => {
    try {
        await ensureClient(req);
        const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
        const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 200, 1), 1000);
        const skip = (page - 1) * limit;

        // --- START SYNC ---
        // Trigger sync: either for specific client OR master account for Super Admin
        const syncClientId = getExternalClientId(req);
        const useMaster = !syncClientId && req.user?.is_super_admin;

        try {
            const token = await waService.getToken(syncClientId, useMaster);
            if (!token) {
                logger.info(`[WA Chat Sync] Skipping: Authentication failed for ${syncClientId || 'Master'}`);
            } else {
                const externalData = await waService.getConversations({}, syncClientId);

                const externalConvs = Array.isArray(externalData)
                    ? externalData
                    : (externalData?.data || externalData?.result || []);

                if (externalConvs.length > 0) {
                    // Map to local client
                    let targetClientId = syncClientId;
                    if (!targetClientId && req.user?.is_super_admin) {
                        const { Client } = require('../../../models');
                        const masterClient = await Client.findOne({ name: /master|admin|realnext/i }) || await Client.findOne({});
                        targetClientId = masterClient?._id;
                    }

                    if (targetClientId) {
                        const bulkOps = externalConvs.map(c => {
                            const phone = c.phone_number || c.number || c.phone;
                            if (!phone) return null;

                            return {
                                updateOne: {
                                    filter: { client_id: targetClientId, phone_number: phone.toString() },
                                    update: {
                                        $set: {
                                            contact_name: c.contact_name || c.name || phone.toString(),
                                            last_message: c.last_message || '',
                                            last_timestamp: c.last_timestamp || new Date(),
                                            unread_count: c.unread_count || 0,
                                            metadata: { ...c, synced_at: new Date() }
                                        },
                                        $setOnInsert: {
                                            tags: []
                                        }
                                    },
                                    upsert: true
                                }
                            };
                        }).filter(Boolean);

                        if (bulkOps.length > 0) {
                            await WaConversation.bulkWrite(bulkOps, { ordered: false });
                        }
                    }
                }
            }
        } catch (syncError) {
            logger.warn('[WA Chat Sync] Conversation sync failed:', syncError.message);
        }
        // --- END SYNC ---

        let query = {};
        if (req.client?.id) {
            query.client_id = req.client.id;
        }
        if (req.query.search) {
            query.$or = [
                { phone_number: { $regex: req.query.search, $options: 'i' } },
                { contact_name: { $regex: req.query.search, $options: 'i' } }
            ];
        }

        const totalCount = await WaConversation.countDocuments(query);
        const conversations = await WaConversation.find(query)
            .sort({ last_timestamp: -1 })
            .skip(skip)
            .limit(limit);

        const totalPages = Math.max(Math.ceil(totalCount / limit), 1);

        res.json({
            success: true,
            data: {
                data: conversations,
                pagination: { current_page: page, total_pages: totalPages, total_count: totalCount, limit }
            }
        });
    } catch (error) {
        logger.error('[WA Chat] Failed to fetch local conversations:', error);
        next(error);
    }
});

/**
 * @route GET /api/wa-marketing/conversations/:number/messages
 * @desc Get chat history for a specific phone number from local DB
 */
router.get('/:number/messages', async (req, res, next) => {
    try {
        await ensureClient(req);
        const phoneNumber = req.params.number;

        // --- START SYNC ---
        // Determine sync scope
        const syncClientId = getExternalClientId(req);
        const useMaster = !syncClientId && req.user?.is_super_admin;

        try {
            const token = await waService.getToken(syncClientId, useMaster);
            if (!token) {
                logger.info(`[WA Chat Sync] Skipping messages: Authentication failed for ${syncClientId || 'Master'}`);
            } else {
                const externalMessages = await waService.getConversationMessages(phoneNumber, syncClientId);

                // Map to local client for database lookups
                let targetClientId = syncClientId;
                if (!targetClientId && req.user?.is_super_admin) {
                    const { Client } = require('../../../models');
                    const masterClient = await Client.findOne({ name: /master|admin|realnext/i }) || await Client.findOne({});
                    targetClientId = masterClient?._id;
                }

                if (targetClientId) {
                    const clientFilter = { client_id: targetClientId };
                    let conversation = await WaConversation.findOne({ ...clientFilter, phone_number: phoneNumber });

                    if (!conversation && externalMessages.length > 0) {
                        conversation = await WaConversation.create({
                            client_id: targetClientId,
                            phone_number: phoneNumber,
                            contact_name: phoneNumber,
                            last_timestamp: new Date()
                        });
                    }

                    if (conversation && externalMessages.length > 0) {
                        const messagesToSync = Array.isArray(externalMessages)
                            ? externalMessages
                            : (externalMessages.data || externalMessages.messages || externalMessages.result || []);

                        const bulkOps = messagesToSync.map(m => {
                            const msgTimestamp = m.timestamp || m.created_at || new Date();
                            return {
                                updateOne: {
                                    filter: {
                                        client_id: targetClientId,
                                        conversation_id: conversation._id,
                                        external_id: m._id || m.id
                                    },
                                    update: {
                                        $set: {
                                            body: m.body || m.text || '',
                                            direction: m.direction || 'incoming',
                                            type: m.type || 'text',
                                            status: m.status || 'received',
                                            timestamp: msgTimestamp,
                                            metadata: m
                                        }
                                    },
                                    upsert: true
                                }
                            };
                        });

                        if (bulkOps.length > 0) {
                            await WaMessage.bulkWrite(bulkOps, { ordered: false });
                        }
                    }
                }
            }
        } catch (syncError) {
            logger.warn(`[WA Chat Sync] Message sync failed for ${phoneNumber}:`, syncError.message);
        }
        // --- END SYNC ---

        const clientFilter = req.client?.id ? { client_id: req.client.id } : {};
        const conversation = await WaConversation.findOne({
            ...clientFilter,
            phone_number: phoneNumber
        });

        if (!conversation) {
            return res.json({ success: true, data: [] });
        }

        const messages = await WaMessage.find({
            ...clientFilter,
            conversation_id: conversation._id
        }).sort({ timestamp: 1 });

        // Reset unread count if viewing
        if (conversation.unread_count > 0) {
            conversation.unread_count = 0;
            await conversation.save();
        }

        res.json({
            success: true,
            data: messages
        });
    } catch (error) {
        logger.error(`[WA Chat] Failed to fetch local messages for ${req.params.number}:`, error);
        next(error);
    }
});

/**
 * @route POST /api/wa-marketing/conversations/send
 * @desc Send a live chat message and store locally
 */
router.post('/send', async (req, res, next) => {
    try {
        await ensureClient(req);
        const { to, message, phone_number_id } = req.body;
        if (!to || !message) {
            return res.status(400).json({ success: false, message: 'Message recipient and text are required' });
        }

        const clientFilter = req.client?.id ? { client_id: req.client.id } : {};
        // 1. Ensure conversation exists locally
        let conversation = await WaConversation.findOne({ ...clientFilter, phone_number: to });
        if (!conversation) {
            conversation = await WaConversation.create({
                client_id: req.client.id,
                phone_number: to,
                contact_name: to,
                last_message: message,
                last_timestamp: new Date()
            });
        } else {
            conversation.last_message = message;
            conversation.last_timestamp = new Date();
            await conversation.save();
        }

        // 2. Save Message locally
        const newMessage = await WaMessage.create({
            client_id: req.client.id,
            conversation_id: conversation._id,
            body: message,
            direction: 'outgoing',
            type: 'text',
            status: 'sent',
            timestamp: new Date()
        });

        // 3. Attempt external send (try/catch to allow local saving even if WFB is offline)
        try {
            const payload = { to, message };
            if (phone_number_id) payload.phone_number_id = phone_number_id;

            const wfbResult = await waService.sendLiveMessage(payload, getExternalClientId(req));
            newMessage.external_id = wfbResult?.messages?.[0]?.id;
            newMessage.status = 'delivered';
            await newMessage.save();
        } catch (wfbError) {
            logger.warn(`[WA Chat] Failed external WFB send for ${to}. Saved locally.`, wfbError.message);
            newMessage.status = 'failed';
            await newMessage.save();
        }

        res.json({
            success: true,
            message: 'Message processed',
            data: newMessage
        });
    } catch (error) {
        logger.error('[WA Chat] Failed to process message locally:', error);
        next(error);
    }
});

module.exports = router;

