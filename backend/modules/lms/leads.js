const express = require('express');
const router = express.Router();
const { Lead, User, ClientUser, LeadStage } = require('../../models');
const { authenticate } = require('../../middleware/auth');
const { requireClientAccess } = require('../../middleware/roles');
const { enforceClientScope, setClientContext } = require('../../middleware/scopeEnforcer');
const { requireFeature, checkUsageLimit, incrementUsage } = require('../../middleware/featureGate');
const { auditAction } = require('../../middleware/auditLogger');
const { ApiError } = require('../../middleware/errorHandler');
const { getPagination, getPaginatedResponse, getSorting, buildSearchFilter, mergeFilters, buildDateRangeFilter } = require('../../utils/helpers');
const { createLead, validate, validators } = require('../../utils/validators');
const mongoose = require('mongoose');
const waService = require('../../services/waService');
const logger = require('../../config/logger');
const DEFAULT_STAGES = ['Screening', 'Sourcing', 'Walk-in', 'Closure'];

const { restrictActions } = require('../../middleware/accountRestriction');
const LMS_ALLOWED_SOURCES = ['Facebook Ads', 'manual', 'Manual', 'import', 'csv', 'CSV', 'meta', 'Meta Ads'];

const shouldRestrictToLmsSources = (req) => {
    const v = String(req.query.only_lms_sources || '').toLowerCase();
    return v === '1' || v === 'true' || v === 'yes';
};

const lmsOnlySourceMatch = () => ({
    $or: [
        { source: { $in: LMS_ALLOWED_SOURCES } },
        { source: { $exists: false } },
        { source: null },
        { source: '' }
    ]
});

// Middleware
router.use(authenticate, requireClientAccess, setClientContext, enforceClientScope, restrictActions);

// Defensive helper to ensure client context exists before using req.client.id
const ensureClient = (req, force = false) => {
    // Regular users always need client context
    if (!req.user?.is_super_admin) {
        if (!req.client?.id) {
            console.error('[LEADS-API] Missing client context. User:', req.user?.email);
            throw ApiError.unauthorized('Client context missing');
        }
        return;
    }

    // Super admins only restricted if explicitly forced (e.g. for Stage Management)
    if (force && !req.client?.id) {
        throw ApiError.badRequest('Client context required for this operation. Please select a client.');
    }
};

const buildLeadWhere = (req) => {
    const where = {};
    if (req.client?.id) {
        where.client_id = req.client.id;
    } else if (!req.user?.is_super_admin) {
        throw ApiError.unauthorized('Client context missing');
    }

    if (req.query.search) {
        where.$or = [
            { name: { $regex: req.query.search, $options: 'i' } },
            { email: { $regex: req.query.search, $options: 'i' } },
            { phone: { $regex: req.query.search, $options: 'i' } }
        ];
    }

    if (req.query.status) where.status = req.query.status;
    if (req.query.stage) where.stage = req.query.stage;
    if (req.query.source) where.source = req.query.source;
    if (req.query.form_name) where.form_name = req.query.form_name;
    if (req.query.campaign_name) where.campaign_name = req.query.campaign_name;

    const isClientAdmin = req.user?.is_super_admin || (req.clientUser?.role === 'admin');
    if (!isClientAdmin) {
        where.assigned_to = req.user.id;
    } else if (req.query.assigned_to) {
        const assignedToValue = req.query.assigned_to;
        if (assignedToValue && assignedToValue !== 'null' && assignedToValue !== 'undefined') {
            if (mongoose.Types.ObjectId.isValid(assignedToValue)) {
                where.assigned_to = assignedToValue;
            } else if (assignedToValue === 'unassigned') {
                where.assigned_to = null;
            }
        }
    }

    if (req.query.budget_min || req.query.budget_max) {
        where.$and = where.$and || [];
        if (req.query.budget_min) where.$and.push({ budget_min: { $gte: parseInt(req.query.budget_min, 10) } });
        if (req.query.budget_max) where.$and.push({ budget_max: { $lte: parseInt(req.query.budget_max, 10) } });
    }

    if (req.query.ai_score_min || req.query.ai_score_max) {
        where.$and = where.$and || [];
        if (req.query.ai_score_min) where.$and.push({ ai_score: { $gte: parseInt(req.query.ai_score_min, 10) } });
        if (req.query.ai_score_max) where.$and.push({ ai_score: { $lte: parseInt(req.query.ai_score_max, 10) } });
    }

    if (req.query.start_date || req.query.end_date) {
        where.created_at = {};
        if (req.query.start_date) where.created_at.$gte = new Date(req.query.start_date);
        if (req.query.end_date) {
            const endDate = new Date(req.query.end_date);
            endDate.setHours(23, 59, 59, 999);
            where.created_at.$lte = endDate;
        }
    }

    if (shouldRestrictToLmsSources(req)) {
        where.$and = where.$and || [];
        where.$and.push(lmsOnlySourceMatch());
    }

    return where;
};

const buildLeadRowsForExport = (leads) => (
    leads.map((lead) => ({
        name: lead.name || '',
        phone: lead.phone || '',
        email: lead.email || '',
        campaign_name: lead.campaign_name || '',
        created_at: lead.created_at ? new Date(lead.created_at).toISOString() : '',
        status: lead.status || '',
        stage: lead.stage || '',
        source: lead.source || '',
        form_name: lead.form_name || '',
        assigned_user: lead.assigned_to?.name || '',
        ai_score: lead.ai_score ?? lead.lead_score ?? 0,
        location: lead.location || '',
        budget_min: lead.budget_min ?? '',
        budget_max: lead.budget_max ?? '',
        property_type: lead.property_type || '',
        tags: Array.isArray(lead.tags) ? lead.tags.join(', ') : '',
        last_contacted_at: lead.last_contacted_at ? new Date(lead.last_contacted_at).toISOString() : ''
    }))
);

const toCsv = (headers, rows) => {
    const esc = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const lines = [headers.map((h) => esc(h.label)).join(',')];
    rows.forEach((row) => {
        lines.push(headers.map((h) => esc(row[h.key])).join(','));
    });
    return lines.join('\n');
};

const toTsv = (headers, rows) => {
    const esc = (val) => String(val ?? '').replace(/\t/g, ' ').replace(/\r?\n/g, ' ');
    const lines = [headers.map((h) => esc(h.label)).join('\t')];
    rows.forEach((row) => {
        lines.push(headers.map((h) => esc(row[h.key])).join('\t'));
    });
    return lines.join('\n');
};

const escapePdfText = (value = '') => String(value)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');

const generateLeadsPdf = ({ rows, title = 'Leads Export Report' }) => {
    const lines = [
        title,
        `Generated: ${new Date().toLocaleString()}`,
        `Total Leads: ${rows.length}`,
        '------------------------------------------------------------'
    ];

    rows.forEach((row, idx) => {
        lines.push(
            `${idx + 1}. ${row.name || 'N/A'} | ${row.phone || 'N/A'} | ${row.email || 'N/A'}`,
            `Campaign: ${row.campaign_name || 'N/A'} | Stage: ${row.stage || 'N/A'} | Status: ${row.status || 'N/A'} | Score: ${row.ai_score ?? '0'}`,
            `Assigned: ${row.assigned_user || 'Unassigned'} | Source: ${row.source || 'N/A'} | Created: ${row.created_at || 'N/A'}`,
            `Form: ${row.form_name || 'N/A'} | Location: ${row.location || 'N/A'} | Budget: ${row.budget_min || '-'}-${row.budget_max || '-'}`
        );
        if (row.tags) {
            lines.push(`Tags: ${row.tags}`);
        }
        lines.push(' ');
    });

    const pageWidth = 595;
    const pageHeight = 842;
    const topY = 800;
    const lineHeight = 14;
    const maxLinesPerPage = Math.max(10, Math.floor((topY - 60) / lineHeight));

    const chunks = [];
    for (let i = 0; i < lines.length; i += maxLinesPerPage) {
        chunks.push(lines.slice(i, i + maxLinesPerPage));
    }

    const objects = [];
    const addObj = (body) => objects.push(body);

    addObj('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
    const pageObjectIds = chunks.map((_, idx) => 3 + (idx * 2));
    addObj(`2 0 obj\n<< /Type /Pages /Kids [${pageObjectIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${chunks.length} >>\nendobj\n`);

    chunks.forEach((chunk, pageIdx) => {
        const pageObjId = 3 + (pageIdx * 2);
        const contentObjId = pageObjId + 1;

        const contentLines = [
            'BT',
            '/F1 10 Tf',
            `40 ${topY} Td`,
            `(${escapePdfText(chunk[0] || '')}) Tj`
        ];
        for (let i = 1; i < chunk.length; i += 1) {
            contentLines.push(`0 -${lineHeight} Td`);
            contentLines.push(`(${escapePdfText(chunk[i])}) Tj`);
        }
        contentLines.push('ET');
        const content = contentLines.join('\n');

        addObj(`${pageObjId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 ${3 + (chunks.length * 2)} 0 R >> >> /Contents ${contentObjId} 0 R >>\nendobj\n`);
        addObj(`${contentObjId} 0 obj\n<< /Length ${Buffer.byteLength(content, 'utf8')} >>\nstream\n${content}\nendstream\nendobj\n`);
    });

    const fontObjId = 3 + (chunks.length * 2);
    addObj(`${fontObjId} 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n`);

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
 * @route GET /api/leads
 * @desc List leads for tenant
 * @access Tenant User
 */
router.get('/', async (req, res, next) => {
    try {
        ensureClient(req);
        const pagination = getPagination(req.query);
        const sorting = getSorting(req.query, ['created_at', 'name', 'status', 'stage', 'ai_score', 'budget_max', 'campaign_name'], 'created_at', 'DESC');
        const where = buildLeadWhere(req);

        const leads = await Lead.find(where)
            .populate({
                path: 'assigned_to',
                select: 'name email avatar_url'
            })
            .sort(sorting)
            .limit(pagination.limit)
            .skip(pagination.offset);

        const count = await Lead.countDocuments(where);

        res.json({
            success: true,
            ...getPaginatedResponse(leads, count, pagination)
        });
    } catch (error) {
        next(error);
    }
});

/**
 * @route GET /api/leads/export
 * @desc Export filtered leads (csv/pdf)
 */
router.get('/export', async (req, res, next) => {
    try {
        ensureClient(req);
        const sorting = getSorting(req.query, ['created_at', 'name', 'status', 'stage', 'ai_score', 'budget_max', 'campaign_name'], 'created_at', 'DESC');
        const where = buildLeadWhere(req);
        const format = String(req.query.format || 'csv').toLowerCase();

        const leads = await Lead.find(where)
            .populate({ path: 'assigned_to', select: 'name email' })
            .sort(sorting)
            .limit(50000);

        const rows = buildLeadRowsForExport(leads);
        const headers = [
            { key: 'name', label: 'Lead Name' },
            { key: 'phone', label: 'Phone Number' },
            { key: 'email', label: 'Email' },
            { key: 'campaign_name', label: 'Campaign Name' },
            { key: 'created_at', label: 'Created Date & Time' },
            { key: 'stage', label: 'Stage' },
            { key: 'status', label: 'Status' },
            { key: 'source', label: 'Source' },
            { key: 'form_name', label: 'Form Name' },
            { key: 'assigned_user', label: 'Assigned User' },
            { key: 'ai_score', label: 'AI Score' },
            { key: 'location', label: 'Location' },
            { key: 'budget_min', label: 'Budget Min' },
            { key: 'budget_max', label: 'Budget Max' },
            { key: 'property_type', label: 'Property Type' },
            { key: 'tags', label: 'Tags' },
            { key: 'last_contacted_at', label: 'Last Contacted At' }
        ];

        const stamp = new Date().toISOString().replace(/[:.]/g, '-');
        if (format === 'pdf') {
            const payload = generateLeadsPdf({ rows });
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', `attachment; filename="leads-${stamp}.pdf"`);
            return res.send(payload);
        }

        const payload = toCsv(headers, rows);
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename="leads-${stamp}.csv"`);
        return res.send(payload);
    } catch (error) {
        next(error);
    }
});

/**
 * @route GET /api/leads/stats/overview
 * @desc Get lead statistics
 */
router.get('/stats/overview', requireFeature('leads'), async (req, res, next) => {
    try {
        ensureClient(req);
        let matchStage = {};
        if (req.client?.id) {
            matchStage.client_id = new mongoose.Types.ObjectId(req.client.id);
        }

        const [byStatus, byStage] = await Promise.all([
            Lead.aggregate([
                { $match: matchStage },
                { $group: { _id: "$status", count: { $sum: 1 } } }
            ]),
            Lead.aggregate([
                { $match: matchStage },
                { $group: { _id: "$stage", count: { $sum: 1 } } }
            ])
        ]);

        const startOfToday = new Date().setHours(0, 0, 0, 0);
        const todayCount = await Lead.countDocuments({
            ...matchStage,
            created_at: { $gte: startOfToday }
        });

        const totalLeads = await Lead.countDocuments(matchStage);
        const successfulLeads = await Lead.countDocuments({
            ...matchStage,
            $or: [
                { stage: 'Closure' },
                { stage: 'Walk-in' },
                { status: { $in: ['Hot', 'Warm'] } }
            ]
        });
        const conversionRate = totalLeads > 0 ? (successfulLeads / totalLeads) * 100 : 0;

        res.json({
            success: true,
            data: {
                by_status: byStatus.map(s => ({ status: s._id, count: s.count })),
                by_stage: byStage.map(s => ({ stage: s._id, count: s.count })),
                stats: {
                    total: totalLeads,
                    today: todayCount,
                    conversion_rate: parseFloat(conversionRate.toFixed(1))
                }
            }
        });
    } catch (error) {
        next(error);
    }
});

/**
 * @route GET /api/leads/filters
 * @desc Get unique filter values
 */
router.get('/filters', requireFeature('leads'), async (req, res, next) => {
    try {
        ensureClient(req);
        const matchStage = req.client?.id ? { client_id: new mongoose.Types.ObjectId(req.client.id) } : {};

        const [sources, campaigns, assignedUsers, formNames] = await Promise.all([
            Lead.distinct('source', matchStage),
            Lead.distinct('campaign_name', matchStage),
            Lead.distinct('assigned_to', matchStage),
            Lead.distinct('form_name', matchStage)
        ]);

        const users = await User.find({ _id: { $in: assignedUsers } }).select('name email');

        res.json({
            success: true,
            data: {
                sources,
                campaign_names: campaigns,
                assigned_users: users,
                form_names: formNames
            }
        });
    } catch (error) {
        next(error);
    }
});

/**
 * @route GET /api/leads/stage-metadata
 * @desc Get stages and counts
 */
router.get('/stage-metadata', async (req, res, next) => {
    try {
        ensureClient(req);

        // 1. Get custom stages for client AND global stages
        const stageFilter = req.client?.id
            ? { $or: [{ client_id: req.client.id }, { client_id: null }] }
            : { client_id: null };

        const customStages = await LeadStage.find(stageFilter).sort('order');

        // 2. Build full list: Default + Custom
        const allStageNames = [...DEFAULT_STAGES, ...customStages.map(s => s.name)];

        // 3. Count leads per stage
        const aggregateMatch = req.client?.id ? { client_id: new mongoose.Types.ObjectId(req.client.id) } : {};
        const matchStage = shouldRestrictToLmsSources(req)
            ? { $and: [aggregateMatch, lmsOnlySourceMatch()] }
            : aggregateMatch;
        const counts = await Lead.aggregate([
            { $match: matchStage },
            { $group: { _id: "$stage", count: { $sum: 1 } } }
        ]);

        const countMap = counts.reduce((acc, c) => {
            acc[c._id || 'Screening'] = c.count;
            return acc;
        }, {});

        const stages = allStageNames.map(name => {
            const custom = customStages.find(s => s.name === name);
            return {
                name,
                count: countMap[name] || 0,
                color: custom?.color || null,
                is_custom: !!custom
            };
        });

        res.json({ success: true, data: stages });
    } catch (error) {
        next(error);
    }
});

/**
 * @route GET /api/leads/stages
 * @desc Get all custom stages for client
 */
router.get('/stages', async (req, res, next) => {
    try {
        ensureClient(req); // Allow Super Admin without client
        const filter = req.client?.id
            ? { $or: [{ client_id: req.client.id }, { client_id: null }] }
            : { client_id: null };

        const stages = await LeadStage.find(filter).sort('order');
        res.json({ success: true, data: stages });
    } catch (error) {
        next(error);
    }
});

/**
 * @route POST /api/leads/stages
 * @desc Create new custom stage
 */
router.post('/stages', async (req, res, next) => {
    try {
        ensureClient(req); // Allow Super Admin to create global stages
        const { name, color, status_mapping } = req.body;

        if (!name) throw ApiError.badRequest('Stage name is required');

        const clientId = req.client?.id || null;

        const existing = await LeadStage.findOne({ client_id: clientId, name });
        if (existing) throw ApiError.conflict('Stage already exists');

        const lastStage = await LeadStage.findOne({ client_id: clientId }).sort('-order');
        const order = lastStage ? lastStage.order + 1 : 10;

        const stage = await LeadStage.create({
            client_id: clientId,
            name,
            color,
            order,
            status_mapping
        });

        res.status(201).json({ success: true, data: stage });
    } catch (error) {
        next(error);
    }
});

/**
 * @route PUT /api/leads/stages/reorder
 * @desc Reorder stages
 */
router.put('/stages/reorder', async (req, res, next) => {
    try {
        ensureClient(req); // Allow Super Admin
        const { ids } = req.body;
        if (!Array.isArray(ids)) throw ApiError.badRequest('IDs array is required');

        const clientId = req.client?.id || null;

        const operations = ids.map((id, index) => ({
            updateOne: {
                filter: { _id: id, client_id: clientId },
                update: { $set: { order: index } }
            }
        }));

        await LeadStage.bulkWrite(operations);
        res.json({ success: true, message: 'Stages reordered' });
    } catch (error) {
        next(error);
    }
});

/**
 * @route DELETE /api/leads/stages/:name
 * @desc Delete custom stage and migrate leads
 */
router.delete('/stages/:name', async (req, res, next) => {
    try {
        ensureClient(req);
        const { name } = req.params;
        const clientId = req.client?.id || null;

        if (DEFAULT_STAGES.map(s => s.toLowerCase()).includes(name.toLowerCase())) {
            throw ApiError.badRequest('System stages cannot be deleted');
        }

        const query = { name: new RegExp(`^${name}$`, 'i') };
        if (clientId) {
            // Find stage specific to this client or global
            query.$or = [{ client_id: clientId }, { client_id: null }];
        } else {
            query.client_id = null;
        }

        const stage = await LeadStage.findOne(query);
        if (!stage) {
            console.error(`[DELETE STAGE] Stage not found. Name: ${name}, query:`, JSON.stringify(query));
            throw ApiError.notFound('Group not found in the database. It may have already been deleted.');
        }

        // Migrate leads in this stage to 'Screening'
        await Lead.updateMany(
            { client_id: stage.client_id, stage: stage.name },
            { $set: { stage: 'Screening' } }
        );

        await stage.deleteOne();

        res.json({
            success: true,
            message: `Stage '${name}' deleted and leads migrated to Screening`
        });
    } catch (error) {
        next(error);
    }
});

/**
 * @route POST /api/leads/import
 * @desc Bulk import leads
 */
router.post('/import',
    requireFeature('leads'),
    checkUsageLimit('contacts', 'max_contacts'),
    auditAction('import', 'lead'),
    async (req, res, next) => {
        try {
            ensureClient(req);
            const { leads } = req.body;

            if (!Array.isArray(leads) || leads.length === 0) {
                throw ApiError.badRequest('Leads array is required');
            }

            const leadsToCreate = leads.map(lead => ({
                ...lead,
                client_id: req.client.id,
                source: lead.source || 'import',
                status: lead.status || 'Uncontacted',
                activity_logs: [{
                    type: 'creation',
                    content: 'Lead created via bulk import',
                    user_id: req.user.id,
                    created_at: new Date()
                }]
            }));

            const result = await Lead.insertMany(leadsToCreate, { ordered: false });
            if (result.length > 0) {
                await incrementUsage(req, 'contacts', result.length);
            }

            res.status(201).json({
                success: true,
                data: result,
                imported: result.length
            });
        } catch (error) {
            next(error);
        }
    }
);

/**
 * @route PATCH /api/leads/bulk-move
 * @desc Move multiple leads to a new stage
 */
router.patch('/bulk-move',
    requireFeature('leads'),
    auditAction('bulk_move', 'lead'),
    async (req, res, next) => {
        try {
            ensureClient(req);
            const { lead_ids, stage } = req.body;

            if (!Array.isArray(lead_ids) || !stage) {
                throw ApiError.badRequest('lead_ids array and stage are required');
            }

            const query = { _id: { $in: lead_ids } };
            if (!req.user?.is_super_admin && req.client?.id) {
                query.client_id = req.client.id;
            }
            const leads = await Lead.find(query);

            for (const lead of leads) {
                if (lead.stage !== stage) {
                    lead.activity_logs.push({
                        type: 'stage_change',
                        content: `Bulk moved to stage: ${stage}`,
                        old_value: lead.stage,
                        new_value: stage,
                        user_id: req.user.id,
                        created_at: new Date()
                    });
                    lead.stage = stage;
                    await lead.save();
                }
            }

            res.json({
                success: true,
                message: `Successfully moved ${leads.length} leads to ${stage}`,
                data: { modifiedCount: leads.length }
            });
        } catch (error) {
            next(error);
        }
    }
);

/**
 * @route POST /api/leads
 * @desc Create new lead
 */
router.post('/',
    requireFeature('leads'),
    checkUsageLimit('contacts', 'max_contacts'),
    createLead,
    auditAction('create', 'lead'),
    async (req, res, next) => {
        try {
            ensureClient(req);
            const leadData = {
                ...req.body,
                client_id: req.client?.id || req.body.client_id, // Allow fallback for Super Admin
                activity_logs: [{
                    type: 'system',
                    content: 'Lead created via API',
                    user_id: req.user.id
                }]
            };

            const lead = await Lead.create(leadData);
            await incrementUsage(req, 'contacts');

            if (lead.phone) {
                waService.createContact({
                    name: lead.name || '',
                    number: lead.phone,
                    tags: lead.tags || []
                }).catch(err => console.error('[WFB Sync] Failed to sync new lead:', err.message));
            }

            res.status(201).json({ success: true, data: lead });
        } catch (error) {
            next(error);
        }
    }
);

/**
 * @route GET /api/leads/:id
 * @desc Get lead details
 */
router.get('/:id', requireFeature('leads'), async (req, res, next) => {
    try {
        ensureClient(req);

        const query = { _id: req.params.id };
        // Super admins bypass client_id filter if they want, 
        // but if they have a client context, we usually filter.
        // For consistency with other routes, let's check super admin status.
        if (!req.user?.is_super_admin && req.client?.id) {
            query.client_id = req.client.id;
        }

        // Lead Visibility Restriction for Details
        const isClientAdmin = req.user?.is_super_admin || (req.clientUser?.role === 'admin');
        if (!isClientAdmin) {
            query.assigned_to = req.user.id;
        }

        const lead = await Lead.findOne(query)
            .populate({
                path: 'assigned_to',
                select: 'name email avatar_url'
            })
            .populate({
                path: 'activity_logs.user_id',
                select: 'name email avatar_url'
            });

        if (!lead) {
            logger.error(`[LEADS-API] GET Detail Not Found. ID: ${req.params.id}, Query: ${JSON.stringify(query)}`);
            throw ApiError.notFound('Lead not found');
        }

        res.json({ success: true, data: lead });
    } catch (error) {
        next(error);
    }
});



/**
 * @route PUT /api/leads/:id/assign
 * @desc Assign lead to user
 * @access Tenant User
 */
router.put('/:id/assign',
    requireFeature('leads'),
    auditAction('assign', 'lead'),
    async (req, res, next) => {
        try {
            ensureClient(req);
            const query = { _id: req.params.id };
            if (!req.user?.is_super_admin && req.client?.id) {
                query.client_id = req.client.id;
            }
            const lead = await Lead.findOne(query);
            if (!lead) {
                logger.error(`[LEADS-API] Assign - Lead Not Found. ID: ${req.params.id}, Query: ${JSON.stringify(query)}`);
                throw ApiError.notFound('Lead not found');
            }

            const { user_id } = req.body;
            const previousOwner = lead.assigned_to;
            lead.assigned_to = user_id || null;

            // Log Assignment Change
            const newOwner = user_id ? await User.findById(user_id).select('name') : null;
            lead.activity_logs.push({
                type: 'assignment_change',
                content: user_id ? `Lead assigned to ${newOwner?.name || 'User'}` : 'Lead unassigned',
                user_id: req.user.id,
                created_at: new Date()
            });

            await lead.save();

            // Re-populate to get user details in activity logs
            const populatedLead = await Lead.findById(lead._id)
                .populate({ path: 'assigned_to', select: 'name email avatar_url' })
                .populate({ path: 'activity_logs.user_id', select: 'name email avatar_url' });

            res.json({ success: true, data: populatedLead });
        } catch (error) {
            next(error);
        }
    }
);

/**
 * @route PUT /api/leads/:id
 * @desc Update lead
 */
router.put('/:id',
    requireFeature('leads'),
    auditAction('update', 'lead'),
    async (req, res, next) => {
        try {
            ensureClient(req);
            const query = { _id: req.params.id };
            if (!req.user?.is_super_admin && req.client?.id) {
                query.client_id = req.client.id;
            }
            const lead = await Lead.findOne(query);
            if (!lead) {
                logger.error(`[LEADS-API] Update - Lead Not Found. ID: ${req.params.id}, Query: ${JSON.stringify(query)}`);
                throw ApiError.notFound('Lead not found');
            }

            const updateData = { ...req.body };
            delete updateData.client_id;
            delete updateData.activity_logs; // Prevent overwriting logs directly

            // Detection for activity logs
            if (updateData.status && updateData.status !== lead.status) {
                lead.activity_logs.push({
                    type: 'status_change',
                    content: `Status updated from ${lead.status} to ${updateData.status}`,
                    old_value: lead.status,
                    new_value: updateData.status,
                    user_id: req.user.id,
                    created_at: new Date()
                });
            }

            if (updateData.stage && updateData.stage !== lead.stage) {
                lead.activity_logs.push({
                    type: 'stage_change',
                    content: `Stage updated from ${lead.stage} to ${updateData.stage}`,
                    old_value: lead.stage,
                    new_value: updateData.stage,
                    user_id: req.user.id,
                    created_at: new Date()
                });
            }

            // General field update log if other major fields change (optional but good)
            const trackedFields = ['name', 'email', 'phone', 'budget_min', 'budget_max', 'location'];
            let changedFields = [];
            trackedFields.forEach(field => {
                if (updateData[field] !== undefined && updateData[field] != lead[field]) {
                    changedFields.push(field);
                }
            });

            if (changedFields.length > 0 && !updateData.status && !updateData.stage) {
                lead.activity_logs.push({
                    type: 'field_update',
                    content: `Updated fields: ${changedFields.join(', ')}`,
                    user_id: req.user.id,
                    created_at: new Date()
                });
            }

            Object.assign(lead, updateData);
            await lead.save();

            // Re-populate to get user details in activity logs
            const populatedLead = await Lead.findById(lead._id)
                .populate({ path: 'assigned_to', select: 'name email avatar_url' })
                .populate({ path: 'activity_logs.user_id', select: 'name email avatar_url' });

            res.json({ success: true, data: populatedLead });
        } catch (error) {
            next(error);
        }
    }
);

/**
 * @route POST /api/leads/:id/notes
 * @desc Add a note to a lead
 */
router.post('/:id/notes',
    requireFeature('leads'),
    async (req, res, next) => {
        try {
            ensureClient(req);

            logger.info(`[LEADS-DEBUG] Add Note trigger - User: ${req.user?.email}, ID: ${req.params.id}`);

            const query = { _id: req.params.id };
            if (!req.user?.is_super_admin && req.client?.id) {
                query.client_id = req.client.id;
            }

            logger.info(`[LEADS-DEBUG] Add Note query: ${JSON.stringify(query)}`);

            const lead = await Lead.findOne(query);
            if (!lead) {
                logger.error(`[LEADS-API] Add Note - Lead Not Found. ID: ${req.params.id}, Query: ${JSON.stringify(query)}`);
                throw ApiError.notFound('Lead not found');
            }

            lead.activity_logs.push({
                type: 'note',
                content: req.body.content,
                user_id: req.user.id,
                created_at: new Date()
            });

            await lead.save();
            res.json({ success: true, message: 'Note added' });
        } catch (error) {
            next(error);
        }
    }
);

/**
 * @route DELETE /api/leads/:id
 * @desc Delete lead
 */
router.delete('/:id',
    requireFeature('leads'),
    auditAction('delete', 'lead'),
    async (req, res, next) => {
        try {
            ensureClient(req);
            const query = { _id: req.params.id };
            if (!req.user?.is_super_admin && req.client?.id) {
                query.client_id = req.client.id;
            }
            const lead = await Lead.findOne(query);
            if (!lead) {
                logger.error(`[LEADS-API] Delete - Lead Not Found. ID: ${req.params.id}, Query: ${JSON.stringify(query)}`);
                throw ApiError.notFound('Lead not found');
            }

            await lead.deleteOne();
            res.json({ success: true, message: 'Lead deleted' });
        } catch (error) {
            next(error);
        }
    }
);

module.exports = router;
