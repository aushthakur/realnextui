const express = require('express');
const router = express.Router();
const { KnowledgeBase, Client } = require('../../../models');
const { ApiError } = require('../../../middleware/errorHandler');
const logger = require('../../../config/logger');
const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage() }); // External API usually handles the storage, we just proxy

const { authenticate } = require('../../../middleware/auth');
const { setClientContext, enforceClientScope } = require('../../../middleware/scopeEnforcer');

const getExternalClientId = (req) => {
    const explicitClient = req.headers['x-client-id'] || req.headers['x-tenant-id'] || req.query?.client_id || req.query?.tenant_id;
    if (req.user?.is_super_admin && !explicitClient) {
        return null;
    }
    return req.client?.id || null;
};

// All routes require authentication and target tenant context
router.use(authenticate, setClientContext, enforceClientScope);

/**
 * Helper to ensure client context for Super Admin fallback
 */
const ensureClient = async (req) => {
    // If we already have a client from middleware, skip lookup
    if (req.client && req.client.id) return;

    // If Super Admin, attempt to find a default context (Master Client)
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

    // If still no client, only allow GET to proceed for Master/Global if we can
    if (req.method === 'GET') {
        const { Client } = require('../../../models');
        const firstClient = await Client.findOne();
        if (firstClient) {
            req.client = firstClient.toObject({ virtuals: true });
            return;
        }
    }

    throw new ApiError(400, 'Client context is required.');
};

/**
 * @route GET /api/knowledge-base
 * @desc List Knowledge Bases (Sync from External)
 */
router.get('/', async (req, res, next) => {
    try {
        await ensureClient(req);
        if (!req.client?.id) return res.json({ success: true, data: [] });

        const waService = require('../../../services/waService');
        logger.info(`[KB_API] Listing KBs for client: ${req.client.id} (${req.client.name || 'Unknown'})`);

        // Sync with external
        try {
            const externalKBs = await waService.getKnowledgeBases(getExternalClientId(req));
            logger.info(`[KB_API] External sync for client ${req.client.id} returned data type: ${typeof externalKBs}`);

            let kbList = [];
            if (Array.isArray(externalKBs)) {
                kbList = externalKBs;
            } else if (externalKBs && externalKBs.success && Array.isArray(externalKBs.data)) {
                kbList = externalKBs.data;
            } else if (externalKBs && Array.isArray(externalKBs.data)) {
                kbList = externalKBs.data;
            }

            logger.info(`[KB_API] Found ${kbList.length} collections to sync`);

            if (kbList.length > 0) {
                for (const kb of kbList) {
                    const kbId = kb._id || kb.id;
                    if (!kbId) continue;

                    await KnowledgeBase.findOneAndUpdate(
                        { kb_id: kbId },
                        {
                            $set: {
                                name: kb.name,
                                description: kb.description,
                                document_count: kb.document_count,
                                total_chunks: kb.total_chunks,
                                client_id: req.client.id
                            }
                        },
                        { upsert: true, new: true }
                    );
                }
            }
        } catch (syncError) {
            logger.error(`[KB_API] KB list sync failed for client ${req.client.id}:`, syncError.message);
            // Optionally we could throw this but keeping it silent for now as per sync pattern
        }

        const kbs = await KnowledgeBase.find({ client_id: req.client.id }).sort({ created_at: -1 });
        res.json({ success: true, data: kbs });
    } catch (error) {
        logger.error('[KB_API] Failed to get Knowledge Bases', error);
        if (error.response) {
            return next(new ApiError(error.response.status, error.response.data?.message || error.response.data?.error || 'External API Error'));
        }
        next(error);
    }
});

/**
 * @route POST /api/knowledge-base
 * @desc Create a Knowledge Base
 */
router.post('/', async (req, res, next) => {
    try {
        await ensureClient(req);
        if (!req.client?.id) throw new ApiError(400, 'Client context required');

        const waService = require('../../../services/waService');
        const externalKB = await waService.createKnowledgeBase(req.body, getExternalClientId(req));

        const kb = await KnowledgeBase.create({
            kb_id: externalKB.kb_id || externalKB._id || externalKB.id,
            name: req.body.name,
            description: req.body.description,
            client_id: req.client.id
        });

        res.json({ success: true, data: kb });
    } catch (error) {
        logger.error('[KB_API] Failed to create Knowledge Base', error);
        if (error.response) {
            return next(new ApiError(error.response.status, error.response.data?.message || error.response.data?.error || 'External API Error'));
        }
        next(error);
    }
});

/**
 * @route GET /api/knowledge-base/:id/documents
 * @desc List documents for a Knowledge Base
 */
router.get('/:id/documents', async (req, res, next) => {
    try {
        await ensureClient(req);
        const kb = await KnowledgeBase.findById(req.params.id);
        if (!kb) throw new ApiError(404, 'Knowledge Base not found');

        const waService = require('../../../services/waService');
        const docs = await waService.getKnowledgeBaseDocuments(kb.kb_id, getExternalClientId(req));
        res.json({ success: true, data: docs });
    } catch (error) {
        logger.error(`[KB_API] Failed to get documents for KB ${req.params.id}`, error);
        if (error.response) {
            return next(new ApiError(error.response.status, error.response.data?.message || error.response.data?.error || 'External API Error'));
        }
        next(error);
    }
});

/**
 * @route POST /api/knowledge-base/:id/upload
 * @desc Upload a document to Knowledge Base
 */
router.post('/:id/upload', upload.single('file'), async (req, res, next) => {
    try {
        await ensureClient(req);
        const kb = await KnowledgeBase.findById(req.params.id);
        if (!kb) throw new ApiError(404, 'Knowledge Base not found');

        if (!req.file) throw new ApiError(400, 'No file uploaded');

        const waService = require('../../../services/waService');
        const FormData = require('form-data');
        const formData = new FormData();
        formData.append('file', req.file.buffer, {
            filename: req.file.originalname,
            contentType: req.file.mimetype
        });

        const result = await waService.uploadKnowledgeBaseDocument(kb.kb_id, formData, getExternalClientId(req));

        // Update document count locally if possible
        kb.document_count = (kb.document_count || 0) + 1;
        await kb.save();

        res.json({ success: true, data: result });
    } catch (error) {
        logger.error(`[KB_API] Failed to upload document to KB ${req.params.id}`, error);
        if (error.response) {
            return next(new ApiError(error.response.status, error.response.data?.message || error.response.data?.error || 'External API Error'));
        }
        next(error);
    }
});

module.exports = router;

