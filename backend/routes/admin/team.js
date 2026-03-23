const express = require('express');
const router = express.Router();
const { User, Role } = require('../../models');
const { authenticate } = require('../../middleware/auth');
const { requireSuperAdmin } = require('../../middleware/roles');
const { auditAction } = require('../../middleware/auditLogger');
const { ApiError } = require('../../middleware/errorHandler');
const emailService = require('../../services/emailService');

// Middleware
router.use(authenticate, requireSuperAdmin);

/**
 * @route GET /api/admin/team
 * @desc Get all super admin team members
 */
router.get('/', async (req, res, next) => {
    try {
        const teamMembers = await User.find({
            $or: [
                { is_super_admin: true },
                { system_role_id: { $ne: null } }
            ]
        })
            .select('id name email phone is_super_admin system_role_id status last_login_at created_at')
            .populate({
                path: 'system_role_id',
                model: 'Role'
            })
            .sort({ created_at: -1 });

        // Map systemRole for compatibility
        const teamMembersFormatted = teamMembers.map(m => {
            const obj = m.toSafeJSON();
            obj.systemRole = m.system_role_id;
            return obj;
        });

        res.json({
            success: true,
            data: teamMembersFormatted
        });
    } catch (error) {
        next(error);
    }
});

/**
 * @route POST /api/admin/team/invite
 * @desc Invite a new super admin team member
 */
router.post('/invite', auditAction('invite', 'admin_team'), async (req, res, next) => {
    try {
        const { email, name, system_role_id } = req.body;

        if (!email || !name) {
            throw ApiError.badRequest('Email and name are required');
        }

        const invitedBy = req.user?.name || req.user?.email || 'Administrator';
        const loginUrl = `${process.env.FRONTEND_URL || 'https://realnext.in'}/auth/login`;

        // Generate a temp password for both new and re-invited users
        const tempPassword = Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-4).toUpperCase() + '!';

        let user = await User.findOne({ email });
        if (user) {
            // User already exists — elevate to super admin, update role and reset password
            user.is_super_admin = true;
            user.system_role_id = system_role_id || null;
            user.password_hash = tempPassword;
            user.status = 'active';
            await user.save();
        } else {
            // Create brand new super admin team member
            user = await User.create({
                email,
                name,
                password_hash: tempPassword,
                status: 'active',
                system_role_id: system_role_id || null,
                is_super_admin: true   // ← Platform team member: full admin portal access
            });
        }

        // Send invitation email with the temp password
        try {
            await emailService.sendTeamInvitation({
                email,
                name: user.name || name,
                password: tempPassword,
                invitedBy,
                loginUrl
            });
            console.log(`[ADMIN-TEAM] Invitation email sent to ${email}`);
        } catch (emailErr) {
            console.error(`[ADMIN-TEAM] Failed to send invitation email to ${email}:`, emailErr.message);
            // Don't fail the request — user created/updated, email failed
        }

        res.status(201).json({
            success: true,
            data: user.toSafeJSON(),
            message: 'Team member invited successfully'
        });
    } catch (error) {
        next(error);
    }
});

/**
 * @route DELETE /api/admin/team/:id
 * @desc Remove access for a team member
 */
router.delete('/:id', auditAction('remove', 'admin_team'), async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            throw ApiError.notFound('User not found');
        }

        // Prevent deleting self
        if (user.id === req.user.id) {
            throw ApiError.forbidden('Cannot remove yourself');
        }

        user.system_role_id = null;
        user.is_super_admin = false;
        await user.save();

        res.json({
            success: true,
            message: 'Team member removed successfully'
        });
    } catch (error) {
        next(error);
    }
});

/**
 * @route POST /api/admin/team/:id/reset-password
 * @desc Generate a new temp password and email it to the team member
 */
router.post('/:id/reset-password', auditAction('reset_password', 'admin_team'), async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) throw ApiError.notFound('User not found');

        const tempPassword = Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-4).toUpperCase() + '!';
        user.password_hash = tempPassword; // pre-save hook hashes it
        await user.save();

        // Email the new password
        try {
            await emailService.sendTeamInvitation({
                email: user.email,
                name: user.name,
                password: tempPassword,
                invitedBy: req.user?.name || req.user?.email || 'Administrator',
                loginUrl: `${process.env.FRONTEND_URL || 'https://realnext.in'}/auth/login`
            });
            console.log(`[ADMIN-TEAM] Password reset email sent to ${user.email}`);
        } catch (emailErr) {
            console.error(`[ADMIN-TEAM] Failed to send reset email to ${user.email}:`, emailErr.message);
        }

        res.json({
            success: true,
            message: `Password reset and emailed to ${user.email}`
        });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
