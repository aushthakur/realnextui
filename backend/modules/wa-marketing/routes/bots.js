const express = require('express');
const router = express.Router();
const { authenticate } = require('../../../middleware/auth');
const { requireClientAccess } = require('../../../middleware/roles');
const { enforceClientScope, setClientContext } = require('../../../middleware/scopeEnforcer');
const waService = require('../../../services/waService');
const logger = require('../../../config/logger');
const { ApiError } = require('../../../middleware/errorHandler');

const getExternalClientId = (req) => {
    const explicitClient = req.headers['x-client-id'] || req.headers['x-tenant-id'] || req.query?.client_id || req.query?.tenant_id;
    if (req.user?.is_super_admin && !explicitClient) {
        return null;
    }
    return req.client?.id || null;
};

// Middleware chain for security and client context
router.use(authenticate, requireClientAccess, setClientContext, enforceClientScope);

/**
 * @route GET /api/bots
 * @desc List all bots from WFB External API
 */
router.get('/', async (req, res, next) => {
    try {
        logger.info(`Fetching bots for client: ${req.client?.id || 'GLOBAL'}`);
        const bots = await waService.getBots(getExternalClientId(req));
        res.json({
            status: 'success',
            data: bots
        });
    } catch (error) {
        logger.error('Error fetching bots:', error.message);
        next(error);
    }
});

/**
 * @route POST /api/bots
 * @desc Create a new bot in WFB External API
 */
router.post('/', async (req, res, next) => {
    try {
        const result = await waService.createBot(req.body, getExternalClientId(req));
        res.status(201).json({
            status: 'success',
            message: 'Bot created successfully',
            data: result
        });
    } catch (error) {
        logger.error('Error creating bot:', error.message);
        next(error);
    }
});

/**
 * @route GET /api/bots/:id
 * @desc Get bot details
 */
router.get('/:id', async (req, res, next) => {
    try {
        const bot = await waService.getBot(req.params.id, getExternalClientId(req));
        res.json({
            status: 'success',
            data: bot
        });
    } catch (error) {
        logger.error(`Error fetching bot ${req.params.id}:`, error.message);
        next(error);
    }
});

/**
 * @route PUT /api/bots/:id
 * @desc Update bot details
 */
router.put('/:id', async (req, res, next) => {
    try {
        const result = await waService.updateBot(req.params.id, req.body, getExternalClientId(req));
        res.json({
            status: 'success',
            message: 'Bot updated successfully',
            data: result
        });
    } catch (error) {
        logger.error(`Error updating bot ${req.params.id}:`, error.message);
        next(error);
    }
});

/**
 * @route DELETE /api/bots/:id
 * @desc Delete a bot
 */
router.delete('/:id', async (req, res, next) => {
    try {
        await waService.deleteBot(req.params.id, getExternalClientId(req));
        res.json({
            status: 'success',
            message: 'Bot deleted successfully'
        });
    } catch (error) {
        logger.error(`Error deleting bot ${req.params.id}:`, error.message);
        next(error);
    }
});

/**
 * @route POST /api/bots/:id/test
 * @desc Test a bot
 */
router.post('/:id/test', async (req, res, next) => {
    try {
        const response = await waService.testBot(req.params.id, req.body, getExternalClientId(req));
        res.json({
            status: 'success',
            data: response
        });
    } catch (error) {
        logger.error(`Error testing bot ${req.params.id}:`, error.message);
        next(error);
    }
});

module.exports = router;

