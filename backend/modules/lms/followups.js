const express = require('express');
const router = express.Router();
const { FollowUp, Lead, User } = require('../../models');
const { authenticate } = require('../../middleware/auth');
const { requireClientAccess } = require('../../middleware/roles');
const { enforceClientScope, setClientContext } = require('../../middleware/scopeEnforcer');
const { auditAction } = require('../../middleware/auditLogger');
const { ApiError } = require('../../middleware/errorHandler');
const { getPagination } = require('../../utils/helpers');
const mongoose = require('mongoose');

// Middleware applied to all routes
router.use(authenticate, requireClientAccess, setClientContext, enforceClientScope);

// Helper: build client query
const buildQuery = (req) => {
    const q = {};
    if (req.client?.id) q.client_id = req.client.id;
    return q;
};

const buildFollowupFilters = (req) => {
    const {
        lead_id,
        status,
        date_from,
        date_to,
        created_from,
        created_to,
        assigned_to,
        campaign_name,
        search
    } = req.query;

    const match = buildQuery(req);
    if (lead_id) match.lead_id = mongoose.Types.ObjectId.isValid(lead_id) ? new mongoose.Types.ObjectId(lead_id) : lead_id;
    if (status) match.status = status;
    if (assigned_to && mongoose.Types.ObjectId.isValid(assigned_to)) {
        match.scheduled_by = new mongoose.Types.ObjectId(assigned_to);
    }
    if (date_from || date_to) {
        match.follow_up_date = {};
        if (date_from) match.follow_up_date.$gte = new Date(date_from);
        if (date_to) {
            const to = new Date(date_to);
            to.setHours(23, 59, 59, 999);
            match.follow_up_date.$lte = to;
        }
    }
    if (created_from || created_to) {
        match.created_at = {};
        if (created_from) match.created_at.$gte = new Date(created_from);
        if (created_to) {
            const to = new Date(created_to);
            to.setHours(23, 59, 59, 999);
            match.created_at.$lte = to;
        }
    }

    const extraMatch = {};
    if (campaign_name) {
        extraMatch['lead.campaign_name'] = { $regex: String(campaign_name), $options: 'i' };
    }
    if (search) {
        extraMatch.$or = [
            { 'lead.name': { $regex: String(search), $options: 'i' } },
            { 'lead.phone': { $regex: String(search), $options: 'i' } },
            { 'scheduled_by_user.name': { $regex: String(search), $options: 'i' } }
        ];
    }

    return { match, extraMatch };
};

const parseFollowupSorting = (query = {}) => {
    const allowed = ['follow_up_date', 'created_at', 'status'];
    const sort = allowed.includes(query.sort) ? query.sort : 'follow_up_date';
    const order = String(query.order || 'ASC').toUpperCase() === 'DESC' ? -1 : 1;
    return { [sort]: order };
};

const toCsv = (headers, rows) => {
    const esc = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const lines = [headers.map((h) => esc(h.label)).join(',')];
    rows.forEach((row) => lines.push(headers.map((h) => esc(row[h.key])).join(',')));
    return lines.join('\n');
};

const toTsv = (headers, rows) => {
    const esc = (val) => String(val ?? '').replace(/\t/g, ' ').replace(/\r?\n/g, ' ');
    const lines = [headers.map((h) => esc(h.label)).join('\t')];
    rows.forEach((row) => lines.push(headers.map((h) => esc(row[h.key])).join('\t')));
    return lines.join('\n');
};

/**
 * @route GET /api/followups
 * @desc List follow-ups for client, with optional filters
 */
router.get('/', async (req, res, next) => {
    try {
        const { page, limit } = req.query;
        const { match, extraMatch } = buildFollowupFilters(req);
        const sort = parseFollowupSorting(req.query);

        const skip = ((parseInt(page) || 1) - 1) * (parseInt(limit) || 50);
        const limitVal = parseInt(limit) || 50;
        const basePipeline = [
            { $match: match },
            {
                $lookup: {
                    from: 'leads',
                    localField: 'lead_id',
                    foreignField: '_id',
                    as: 'lead'
                }
            },
            { $unwind: { path: '$lead', preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: 'users',
                    localField: 'scheduled_by',
                    foreignField: '_id',
                    as: 'scheduled_by_user'
                }
            },
            { $addFields: { scheduled_by_user: { $arrayElemAt: ['$scheduled_by_user', 0] } } }
        ];
        if (Object.keys(extraMatch).length > 0) {
            basePipeline.push({ $match: extraMatch });
        }

        const [paged, totalAgg] = await Promise.all([
            FollowUp.aggregate([
                ...basePipeline,
                { $sort: sort },
                { $skip: skip },
                { $limit: limitVal }
            ]),
            FollowUp.aggregate([
                ...basePipeline,
                { $count: 'total' }
            ])
        ]);
        const total = totalAgg[0]?.total || 0;
        const followUps = paged.map((item) => ({
            ...item,
            lead_id: item.lead || null,
            scheduled_by: item.scheduled_by_user
                ? {
                    _id: item.scheduled_by_user._id,
                    id: item.scheduled_by_user._id,
                    name: item.scheduled_by_user.name,
                    email: item.scheduled_by_user.email
                }
                : null
        }));

        // Stats
        const [pending, completed, rescheduled] = await Promise.all([
            FollowUp.countDocuments({ ...buildQuery(req), status: 'Pending' }),
            FollowUp.countDocuments({ ...buildQuery(req), status: 'Completed' }),
            FollowUp.countDocuments({ ...buildQuery(req), status: 'Rescheduled' }),
        ]);

        const now = new Date();
        const overdue = await FollowUp.countDocuments({
            ...buildQuery(req),
            status: 'Pending',
            follow_up_date: { $lt: now }
        });

        res.json({
            success: true,
            data: followUps,
            meta: {
                total,
                page: parseInt(page) || 1,
                limit: limitVal,
                stats: { pending, completed, rescheduled, overdue }
            }
        });
    } catch (error) {
        next(error);
    }
});

/**
 * @route GET /api/followups/export
 * @desc Export follow-ups with active filters
 */
router.get('/export', async (req, res, next) => {
    try {
        const format = String(req.query.format || 'csv').toLowerCase();
        const { match, extraMatch } = buildFollowupFilters(req);
        const sort = parseFollowupSorting(req.query);

        const pipeline = [
            { $match: match },
            {
                $lookup: {
                    from: 'leads',
                    localField: 'lead_id',
                    foreignField: '_id',
                    as: 'lead'
                }
            },
            { $unwind: { path: '$lead', preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: 'users',
                    localField: 'scheduled_by',
                    foreignField: '_id',
                    as: 'scheduled_by_user'
                }
            },
            { $addFields: { scheduled_by_user: { $arrayElemAt: ['$scheduled_by_user', 0] } } }
        ];
        if (Object.keys(extraMatch).length > 0) pipeline.push({ $match: extraMatch });
        pipeline.push({ $sort: sort }, { $limit: 50000 });

        const data = await FollowUp.aggregate(pipeline);
        const rows = data.map((fu) => ({
            lead_name: fu.lead?.name || '',
            phone: fu.lead?.phone || '',
            follow_up_date: fu.follow_up_date ? new Date(fu.follow_up_date).toISOString() : '',
            created_date: fu.created_at ? new Date(fu.created_at).toISOString() : '',
            assigned_user: fu.scheduled_by_user?.name || '',
            status: fu.status || '',
            notes: fu.notes || '',
            campaign_name: fu.lead?.campaign_name || ''
        }));
        const headers = [
            { key: 'lead_name', label: 'Lead Name' },
            { key: 'phone', label: 'Phone Number' },
            { key: 'follow_up_date', label: 'Follow-up Date' },
            { key: 'created_date', label: 'Created Date' },
            { key: 'assigned_user', label: 'Assigned User' },
            { key: 'status', label: 'Status' },
            { key: 'notes', label: 'Notes' },
            { key: 'campaign_name', label: 'Campaign Name' }
        ];

        const stamp = new Date().toISOString().replace(/[:.]/g, '-');
        if (format === 'excel' || format === 'xlsx' || format === 'xls') {
            const payload = toTsv(headers, rows);
            res.setHeader('Content-Type', 'application/vnd.ms-excel; charset=utf-8');
            res.setHeader('Content-Disposition', `attachment; filename="followups-${stamp}.xls"`);
            return res.send(payload);
        }

        const payload = toCsv(headers, rows);
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename="followups-${stamp}.csv"`);
        return res.send(payload);
    } catch (error) {
        next(error);
    }
});

/**
 * @route POST /api/followups
 * @desc Create a new follow-up for a lead
 */
router.post('/',
    auditAction('create', 'followup'),
    async (req, res, next) => {
        try {
            const { lead_id, follow_up_date, follow_up_time, notes, reminder_minutes } = req.body;

            if (!lead_id) throw ApiError.badRequest('lead_id is required');
            if (!follow_up_date) throw ApiError.badRequest('follow_up_date is required');
            if (!follow_up_time) throw ApiError.badRequest('follow_up_time is required');

            // Verify the lead belongs to this client
            const leadQuery = { _id: lead_id };
            if (req.client?.id) leadQuery.client_id = req.client.id;
            const lead = await Lead.findOne(leadQuery);
            if (!lead) throw ApiError.notFound('Lead not found');

            const client_id = req.client?.id || lead.client_id;

            const followUp = await FollowUp.create({
                client_id,
                lead_id,
                scheduled_by: req.user.id,
                follow_up_date: new Date(follow_up_date),
                follow_up_time,
                notes: notes || '',
                reminder_minutes: reminder_minutes || null,
                status: 'Pending'
            });

            // Log activity to lead
            lead.activity_logs.push({
                type: 'note',
                content: `Follow-up scheduled for ${new Date(follow_up_date).toLocaleDateString()} at ${follow_up_time}${notes ? ': ' + notes : ''}`,
                user_id: req.user.id,
                created_at: new Date()
            });
            await lead.save();

            const populated = await FollowUp.findById(followUp._id)
                .populate({ path: 'lead_id', select: 'name email phone stage status' })
                .populate({ path: 'scheduled_by', select: 'name email' });

            res.status(201).json({ success: true, data: populated });
        } catch (error) {
            next(error);
        }
    }
);

/**
 * @route GET /api/followups/:id
 * @desc Get a single follow-up
 */
router.get('/:id', async (req, res, next) => {
    try {
        const query = { _id: req.params.id, ...buildQuery(req) };
        const followUp = await FollowUp.findOne(query)
            .populate({ path: 'lead_id', select: 'name email phone stage status' })
            .populate({ path: 'scheduled_by', select: 'name email' });

        if (!followUp) throw ApiError.notFound('Follow-up not found');
        res.json({ success: true, data: followUp });
    } catch (error) {
        next(error);
    }
});

/**
 * @route PUT /api/followups/:id
 * @desc Edit a follow-up (date, time, notes, reminder)
 */
router.put('/:id',
    auditAction('update', 'followup'),
    async (req, res, next) => {
        try {
            const query = { _id: req.params.id };
            if (req.client?.id) query.client_id = req.client.id;

            const followUp = await FollowUp.findOne(query);
            if (!followUp) throw ApiError.notFound('Follow-up not found');

            const { follow_up_date, follow_up_time, notes, reminder_minutes } = req.body;
            if (follow_up_date !== undefined) followUp.follow_up_date = new Date(follow_up_date);
            if (follow_up_time !== undefined) followUp.follow_up_time = follow_up_time;
            if (notes !== undefined) followUp.notes = notes;
            if (reminder_minutes !== undefined) followUp.reminder_minutes = reminder_minutes;

            await followUp.save();

            const populated = await FollowUp.findById(followUp._id)
                .populate({ path: 'lead_id', select: 'name email phone stage status' })
                .populate({ path: 'scheduled_by', select: 'name email' });

            res.json({ success: true, data: populated });
        } catch (error) {
            next(error);
        }
    }
);

/**
 * @route PATCH /api/followups/:id/status
 * @desc Update follow-up status (Completed / Rescheduled / Pending)
 */
router.patch('/:id/status',
    auditAction('update', 'followup'),
    async (req, res, next) => {
        try {
            const query = { _id: req.params.id };
            if (req.client?.id) query.client_id = req.client.id;

            const followUp = await FollowUp.findOne(query);
            if (!followUp) throw ApiError.notFound('Follow-up not found');

            const { status } = req.body;
            if (!['Pending', 'Completed', 'Rescheduled'].includes(status)) {
                throw ApiError.badRequest('Invalid status value');
            }

            const oldStatus = followUp.status;
            followUp.status = status;
            if (status === 'Completed') {
                followUp.completed_at = new Date();
            }
            await followUp.save();

            // Log activity to lead
            const lead = await Lead.findById(followUp.lead_id);
            if (lead && oldStatus !== status) {
                lead.activity_logs.push({
                    type: 'status_change',
                    content: `Follow-up status changed from ${oldStatus} to ${status}`,
                    user_id: req.user.id,
                    created_at: new Date()
                });
                await lead.save();
            }

            const populated = await FollowUp.findById(followUp._id)
                .populate({ path: 'lead_id', select: 'name email phone stage status' })
                .populate({ path: 'scheduled_by', select: 'name email' });

            res.json({ success: true, data: populated });
        } catch (error) {
            next(error);
        }
    }
);

/**
 * @route DELETE /api/followups/:id
 * @desc Delete a follow-up
 */
router.delete('/:id',
    auditAction('delete', 'followup'),
    async (req, res, next) => {
        try {
            const query = { _id: req.params.id };
            if (req.client?.id) query.client_id = req.client.id;

            const followUp = await FollowUp.findOne(query);
            if (!followUp) throw ApiError.notFound('Follow-up not found');

            await followUp.deleteOne();
            res.json({ success: true, message: 'Follow-up deleted' });
        } catch (error) {
            next(error);
        }
    }
);

module.exports = router;
