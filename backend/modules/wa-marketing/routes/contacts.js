const express = require('express');
const router = express.Router();
const multer = require('multer');
const fs = require('fs');
const csv = require('csv-parser');
const { WaContact, WaConversation, Lead, ClientUser, Client } = require('../../../models');
const { authenticate } = require('../../../middleware/auth');
const { requireAnyFeature } = require('../../../middleware/featureGate');
const { requireClientAccess } = require('../../../middleware/roles');
const { enforceClientScope, setClientContext } = require('../../../middleware/scopeEnforcer');
const { ApiError } = require('../../../middleware/errorHandler');
const { getPaginatedResponse } = require('../../../utils/helpers');
const logger = require('../../../config/logger');

// Temporarily store uploads
const upload = multer({ dest: 'uploads/' });

const getExternalClientId = (req) => {
    const explicitClient = req.headers['x-client-id'] || req.headers['x-tenant-id'] || req.query?.client_id || req.query?.tenant_id;
    if (req.user?.is_super_admin && !explicitClient) {
        return null;
    }
    return req.client?.id || null;
};

// All routes require authentication, client context, and WA Marketing feature
router.use(authenticate, requireClientAccess, setClientContext, enforceClientScope);
router.use(requireAnyFeature('contacts', 'campaigns', 'wa_marketing'));

const ensureClient = async (req) => {
    // If we already have a client, skip lookup
    if (req.client && req.client.id) return;

    // Resolve default context for super admins
    if (req.user?.is_super_admin) {
        const userId = req.user?.id || req.user?._id;
        const link = userId
            ? await ClientUser.findOne({ user_id: userId }).populate('client_id').sort({ is_owner: -1, created_at: 1 })
            : null;
        if (link?.client_id) {
            req.client = link.client_id.toObject
                ? link.client_id.toObject({ virtuals: true })
                : link.client_id;
            return;
        }
        const fallbackClient = await Client.findOne({ email: req.user?.email, status: { $ne: 'cancelled' } });
        if (fallbackClient) {
            req.client = fallbackClient.toObject({ virtuals: true });
            return;
        }

        // Last-resort fallback for super admin GET listing flows.
        // Keeps API operational when legacy accounts have no explicit client mapping.
        if (req.method === 'GET' || req.method === 'OPTIONS') {
            const anyActiveClient = await Client.findOne({ status: { $in: ['active', 'restricted'] } }).sort({ created_at: 1 });
            if (anyActiveClient) {
                req.client = anyActiveClient.toObject({ virtuals: true });
                logger.warn(`[WA Contacts] Super admin fallback context applied to client ${req.client.id}`);
                return;
            }
        }
    }

    throw new ApiError(400, 'Client context is required.');
};

/**
 * @route GET /api/wa-marketing/contacts
 * @desc Get contacts from local DB scoped by tenant
 */
router.get('/', async (req, res, next) => {
    try {
        await ensureClient(req);
        const enableExternalSync = req.query.sync === '1' || req.query.sync === 'true';
        const includeBackfill = req.query.include_backfill === '1' || req.query.include_backfill === 'true';
        const syncMetrics = {
            external_total_reported: null,
            external_unique_synced: null,
            live_chat_backfilled: 0,
            leads_backfilled: 0,
            external_sync_triggered: enableExternalSync,
            include_backfill: includeBackfill
        };

        // --- START SYNC ---
        // Sync with external WFB API if needed
        if (enableExternalSync) try {
            const waService = require('../../../services/waService');

            // Determine sync scope
            let syncClientId = getExternalClientId(req);

            // If super admin and no client explicitly set, sync as Master
            let useMaster = !syncClientId && req.user?.is_super_admin;

            logger.info(`[WA Contacts Sync] Triggering sync for Client: ${syncClientId || 'MASTER/GLOBAL'} (useMaster: ${useMaster})`);

            const token = await waService.getToken(syncClientId, useMaster);
            if (!token) {
                logger.info(`[WA Contacts Sync] Skipping sync: Authentication failed for ${syncClientId || 'Master'}`);
            } else {
                const normalizeContactsResponse = (payload) => {
                    if (Array.isArray(payload)) {
                        return { contacts: payload, pagination: null };
                    }

                    const container = payload?.data && !Array.isArray(payload.data) ? payload.data : payload;
                    const contacts = Array.isArray(container?.data)
                        ? container.data
                        : Array.isArray(container?.contacts)
                            ? container.contacts
                            : Array.isArray(container?.result)
                                ? container.result
                                : Array.isArray(payload?.data)
                                    ? payload.data
                                    : [];

                    const rawPages =
                        container?.pages ??
                        container?.total_pages ??
                        payload?.pages ??
                        payload?.total_pages;
                    const rawPage =
                        container?.current_page ??
                        container?.page ??
                        payload?.current_page ??
                        payload?.page;
                    const pagination =
                        container?.pagination ||
                        payload?.pagination ||
                        (rawPages || rawPage ? {
                            total_pages: rawPages,
                            current_page: rawPage
                        } : null);

                    return { contacts, pagination };
                };

                // External API enforces max limit=100
                const perPage = 100;
                const maxPages = 50;
                let page = 1;
                let totalPages = 1;
                const aggregated = [];

                while (page <= totalPages && page <= maxPages) {
                    const externalData = await waService.getContacts({ page, limit: perPage }, syncClientId);
                    const { contacts, pagination } = normalizeContactsResponse(externalData);
                    const reportedTotal =
                        externalData?.total ??
                        externalData?.data?.total ??
                        externalData?.pagination?.total_count ??
                        externalData?.data?.pagination?.total_count;
                    if (reportedTotal != null && syncMetrics.external_total_reported == null) {
                        syncMetrics.external_total_reported = Number(reportedTotal);
                    }

                    if (!Array.isArray(contacts) || contacts.length === 0) {
                        break;
                    }

                    aggregated.push(...contacts);

                    if (pagination?.total_pages) {
                        totalPages = Number(pagination.total_pages) || 1;
                    } else {
                        // Fallback when external API does not return pagination metadata.
                        totalPages = contacts.length < perPage ? page : page + 1;
                    }

                    page += 1;
                }

                const dedupMap = new Map();
                aggregated.forEach((c) => {
                    const phone = (c?.phone || c?.number || c?.PhoneNumber || '').toString();
                    const externalId = (c?._id || c?.id || '').toString();
                    const key = externalId || phone;
                    if (!key) return;
                    dedupMap.set(key, c);
                });
                const externalContacts = Array.from(dedupMap.values());
                syncMetrics.external_unique_synced = externalContacts.length;

                if (externalContacts.length > 0) {
                    logger.info(`[WA Contacts Sync] Fetched ${externalContacts.length} contacts. Upserting...`);

                    // If we synced without a specific client (Master), we need to map to a local client
                    let targetClientId = syncClientId;
                    if (!targetClientId && req.user?.is_super_admin) {
                        const { Client } = require('../../../models');
                        const masterClient = await Client.findOne({ name: /master|admin|realnext/i }) || await Client.findOne({});
                        targetClientId = masterClient?._id;
                    }

                    if (targetClientId) {
                        const bulkOps = externalContacts.map(c => {
                            const phone = c.phone || c.number || c.PhoneNumber;
                            if (!phone) return null;

                            return {
                                updateOne: {
                                    filter: { client_id: targetClientId, phone: phone.toString() },
                                    update: {
                                        $set: {
                                            name: c.name || '',
                                            external_id: c._id || c.id,
                                            metadata: { ...c, synced_at: new Date() }
                                        },
                                        $setOnInsert: {
                                            tags: ['API Sync'],
                                            custom_attributes: {}
                                        }
                                    },
                                    upsert: true
                                }
                            };
                        }).filter(Boolean);

                        if (bulkOps.length > 0) {
                            await WaContact.bulkWrite(bulkOps, { ordered: false });
                        }
                    }
                }
            }
        } catch (syncError) {
            logger.warn('[WA Contacts Sync] Background sync failed (non-fatal):', syncError.message);
        }
        // --- END SYNC ---

        // --- START BACKFILL FROM LIVE CHAT ---
        // Ensure contact list includes users who replied in live chat but are missing from contacts.
        if (includeBackfill) try {
            const convoQuery = req.client?.id ? { client_id: req.client.id } : {};
            const conversationPhones = await WaConversation.distinct('phone_number', convoQuery);

            if (Array.isArray(conversationPhones) && conversationPhones.length > 0) {
                const normalized = conversationPhones
                    .map((p) => (p || '').toString().replace(/\D/g, ''))
                    .filter(Boolean);

                if (normalized.length > 0) {
                    const existingQuery = req.client?.id
                        ? { client_id: req.client.id, phone: { $in: normalized } }
                        : { phone: { $in: normalized } };
                    const existing = await WaContact.find(existingQuery).select('phone');
                    const existingPhones = new Set(existing.map((c) => (c.phone || '').toString().replace(/\D/g, '')));

                    const missing = normalized.filter((phone) => !existingPhones.has(phone));
                    if (missing.length > 0) {
                        const bulkOps = missing.map((phone) => ({
                            updateOne: {
                                filter: req.client?.id ? { client_id: req.client.id, phone } : { phone },
                                update: {
                                    $setOnInsert: {
                                        client_id: req.client?.id || null,
                                        phone,
                                        name: '',
                                        tags: ['Live Chat'],
                                        custom_attributes: {},
                                        metadata: { source: 'conversation_backfill', synced_at: new Date() }
                                    }
                                },
                                upsert: true
                            }
                        }));
                        await WaContact.bulkWrite(bulkOps, { ordered: false });
                        logger.info(`[WA Contacts Sync] Backfilled ${missing.length} contacts from live chat conversations.`);
                        syncMetrics.live_chat_backfilled = missing.length;
                    }
                }
            }
        } catch (backfillError) {
            logger.warn('[WA Contacts Sync] Conversation backfill failed (non-fatal):', backfillError.message);
        }
        // --- END BACKFILL FROM LIVE CHAT ---

        // --- START BACKFILL FROM LEADS ---
        // Include lead phones so Audience can represent full reachable base.
        if (includeBackfill) try {
            const leadQuery = req.client?.id ? { client_id: req.client.id } : {};
            const leadPhones = await Lead.distinct('phone', leadQuery);
            const normalizedLeads = (Array.isArray(leadPhones) ? leadPhones : [])
                .map((p) => (p || '').toString().replace(/\D/g, ''))
                .filter(Boolean);

            if (normalizedLeads.length > 0) {
                const existingQuery = req.client?.id
                    ? { client_id: req.client.id, phone: { $in: normalizedLeads } }
                    : { phone: { $in: normalizedLeads } };
                const existing = await WaContact.find(existingQuery).select('phone');
                const existingPhones = new Set(existing.map((c) => (c.phone || '').toString().replace(/\D/g, '')));

                const missingLeadPhones = normalizedLeads.filter((phone) => !existingPhones.has(phone));
                if (missingLeadPhones.length > 0) {
                    const leadBulk = missingLeadPhones.map((phone) => ({
                        updateOne: {
                            filter: req.client?.id ? { client_id: req.client.id, phone } : { phone },
                            update: {
                                $setOnInsert: {
                                    client_id: req.client?.id || null,
                                    phone,
                                    name: '',
                                    tags: ['Lead Sync'],
                                    custom_attributes: {},
                                    metadata: { source: 'lead_backfill', synced_at: new Date() }
                                }
                            },
                            upsert: true
                        }
                    }));
                    await WaContact.bulkWrite(leadBulk, { ordered: false });
                    logger.info(`[WA Contacts Sync] Backfilled ${missingLeadPhones.length} contacts from leads.`);
                    syncMetrics.leads_backfilled = missingLeadPhones.length;
                }
            }
        } catch (leadBackfillError) {
            logger.warn('[WA Contacts Sync] Lead backfill failed (non-fatal):', leadBackfillError.message);
        }
        // --- END BACKFILL FROM LEADS ---

        let query = {};
        if (req.client?.id) {
            query.client_id = req.client.id;
        }
        if (!includeBackfill) {
            query['metadata.source'] = { $nin: ['lead_backfill', 'conversation_backfill'] };
        }
        if (req.query.search) {
            query.$or = [
                { name: { $regex: req.query.search, $options: 'i' } },
                { phone: { $regex: req.query.search, $options: 'i' } }
            ];
        }

        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        const count = await WaContact.countDocuments(query);
        const contacts = await WaContact.find(query)
            .sort({ created_at: -1 })
            .skip(skip)
            .limit(limit);

        res.json({
            success: true,
            data: {
                data: contacts,
                pagination: {
                    current_page: page,
                    total_pages: Math.ceil(count / limit),
                    total_count: count,
                    limit
                },
                source_metrics: syncMetrics
            }
        });
    } catch (error) {
        logger.error('[WA Contacts] Failed to fetch local contacts:', error);
        next(error);
    }
});

/**
 * @route POST /api/wa-marketing/contacts
 * @desc Create a single contact in local DB
 */
router.post('/', async (req, res, next) => {
    try {
        await ensureClient(req);
        const { name, phone, tags, custom_attributes } = req.body;
        if (!phone) {
            return res.status(400).json({ success: false, message: 'Phone number is required' });
        }

        // Check if exists
        const clientFilter = req.client?.id ? { client_id: req.client.id } : {};
        const exists = await WaContact.findOne({ ...clientFilter, phone });
        if (exists) {
            return res.status(409).json({ success: false, message: 'Phone number already exists in your audience' });
        }

        const contact = await WaContact.create({
            client_id: req.client.id,
            name: name || '',
            phone: phone,
            tags: tags || [],
            custom_attributes: custom_attributes || {}
        });

        res.status(201).json({
            success: true,
            message: 'Contact created successfully',
            data: contact
        });
    } catch (error) {
        logger.error('[WA Contacts] Failed to create local contact:', error);
        next(error);
    }
});

/**
 * @route DELETE /api/wa-marketing/contacts/:id
 * @desc Delete a contact from local DB
 */
router.delete('/:id', async (req, res, next) => {
    try {
        await ensureClient(req);
        const query = { _id: req.params.id };
        if (req.client?.id) {
            query.client_id = req.client.id;
        }
        const contact = await WaContact.findOneAndDelete(query);

        if (!contact) {
            return res.status(404).json({ success: false, message: 'Contact not found' });
        }

        res.json({
            success: true,
            message: 'Contact deleted successfully',
            data: contact
        });
    } catch (error) {
        logger.error(`[WA Contacts] Failed to delete local contact ${req.params.id}:`, error);
        next(error);
    }
});

/**
 * @route POST /api/wa-marketing/contacts/upload
 * @desc Upload CSV of contacts and import into local DB
 */
router.post('/upload', upload.single('file'), async (req, res, next) => {
    try {
        await ensureClient(req);
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'No file uploaded' });
        }

        const results = [];
        let skipped = 0;
        let processed = 0;

        fs.createReadStream(req.file.path)
            .pipe(csv())
            .on('data', (data) => {
                const phone = data.phone || data.number || data.PhoneNumber || data['Phone Number'];
                const name = data.name || data.Name || data.first_name || '';

                if (phone) {
                    results.push({
                        client_id: req.client.id,
                        phone: phone.replace(/[^0-9]/g, ''), // Sanitize phone to digits only
                        name: name,
                        tags: ['CSV Import'],
                        custom_attributes: {}
                    });
                }
            })
            .on('end', async () => {
                // Bulk operation ignoring duplicates (phone + client_id index)
                const bulkOps = results.map(contact => ({
                    updateOne: {
                        filter: { client_id: req.client.id, phone: contact.phone },
                        update: { $setOnInsert: contact },
                        upsert: true
                    }
                }));

                try {
                    if (bulkOps.length > 0) {
                        const bulkResult = await WaContact.bulkWrite(bulkOps, { ordered: false });
                        processed = bulkResult.upsertedCount + bulkResult.modifiedCount;
                        skipped = results.length - processed;
                    }

                    // Cleanup temp file
                    fs.unlink(req.file.path, () => { });

                    res.json({
                        success: true,
                        message: 'Contacts uploaded successfully',
                        data: {
                            processed_records: processed,
                            failed_records: skipped,
                            total_submitted: results.length
                        }
                    });
                } catch (bulkError) {
                    fs.unlink(req.file.path, () => { });
                    logger.error('[WA Contacts] Bulk write failed:', bulkError);
                    next(bulkError);
                }
            })
            .on('error', (err) => {
                fs.unlink(req.file.path, () => { });
                logger.error('[WA Contacts] CSV parse failed:', err);
                next(err);
            });

    } catch (error) {
        if (req.file) {
            fs.unlink(req.file.path, () => { });
        }
        logger.error('[WA Contacts] Failed to upload CSV locally:', error);
        next(error);
    }
});

module.exports = router;

