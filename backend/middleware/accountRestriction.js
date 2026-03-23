const { ApiError } = require('./errorHandler');

/**
 * Account Restriction Middleware
 * Prevents write operations for restricted/past_due accounts
 */
const restrictActions = (req, res, next) => {
    // Super admins bypass restrictions
    if (req.user?.is_super_admin) {
        return next();
    }

    if (!req.client) {
        return next();
    }

    const { status } = req.client;
    const isWriteOperation = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method);

    if (status === 'restricted' && isWriteOperation) {
        throw ApiError.forbidden(
            'Your account is currently restricted due to trial expiry or payment failure. ' +
            'Please upgrade your plan to restore full access.'
        );
    }

    next();
};

module.exports = { restrictActions };
