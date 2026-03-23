import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../components/Layout';
import axios from 'axios';
import toast from 'react-hot-toast';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import {
    UserGroupIcon, PlusIcon, TrashIcon, XMarkIcon, EnvelopeIcon,
    BriefcaseIcon, ShieldCheckIcon, ClockIcon, MagnifyingGlassIcon,
    PencilSquareIcon, CheckCircleIcon, XCircleIcon, SparklesIcon,
    ChevronRightIcon, Squares2X2Icon, ListBulletIcon, EllipsisVerticalIcon,
    ArrowPathIcon, UserCircleIcon, BuildingOfficeIcon
} from '@heroicons/react/24/outline';
import { Button } from '../../components/ui/Button';
import { USER_NAVIGATION } from '../../utils/navigationConfig';


const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.realnext.in';

const MODULES = [
    { id: 'lms', label: 'LMS — Leads', description: 'Access lead management & pipeline', color: 'blue', icon: '👥' },
    { id: 'wa_marketing', label: 'WA Marketing', description: 'Campaigns, flows, contacts, bots', color: 'green', icon: '📣' },
    { id: 'inventory', label: 'Inventory', description: 'Property catalog & listings', color: 'purple', icon: '🏠' },
];

const MODULE_COLOR = {
    lms: 'bg-blue-500/10 border-blue-500/30 text-blue-400',
    wa_marketing: 'bg-green-500/10 border-green-500/30 text-green-400',
    inventory: 'bg-purple-500/10 border-purple-500/30 text-purple-400',
};

const MODULE_BADGE = {
    lms: 'bg-blue-500/20 text-blue-300',
    wa_marketing: 'bg-green-500/20 text-green-300',
    inventory: 'bg-purple-500/20 text-purple-300',
};

const DEPARTMENTS = ['Sales', 'Marketing', 'Operations', 'Support', 'Management', 'Technology', 'Finance', 'HR'];

function Avatar({ name, size = 'md' }) {
    const colors = ['bg-orange-500', 'bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-pink-500', 'bg-yellow-500'];
    const colorIdx = name ? name.charCodeAt(0) % colors.length : 0;
    const sizeClasses = size === 'lg' ? 'h-14 w-14 text-xl' : size === 'sm' ? 'h-8 w-8 text-xs' : 'h-10 w-10 text-sm';
    return (
        <div className={`${sizeClasses} ${colors[colorIdx]} rounded-full flex items-center justify-center text-white font-bold flex-shrink-0`}>
            {name ? name.charAt(0).toUpperCase() : '?'}
        </div>
    );
}

function StatusBadge({ status }) {
    const s = status === 'active';
    return (
        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold border ${s ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${s ? 'bg-green-400' : 'bg-red-400'}`} />
            {status}
        </span>
    );
}

function ModuleToggle({ mod, checked, onChange }) {
    return (
        <label className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all duration-200 ${checked ? MODULE_COLOR[mod.id] : 'bg-[#161B22] border-border/40 text-gray-500 hover:border-border'}`}>
            <input type="checkbox" className="hidden" checked={checked} onChange={onChange} />
            <span className="text-xl leading-none mt-0.5">{mod.icon}</span>
            <span className={`w-5 h-5 mt-0.5 flex-shrink-0 rounded-md border-2 flex items-center justify-center transition-all ${checked ? 'bg-primary border-primary' : 'border-gray-600'}`}>
                {checked && <CheckCircleIcon className="w-3 h-3 text-white" />}
            </span>
            <div>
                <p className="text-sm font-semibold leading-tight">{mod.label}</p>
                <p className="text-xs opacity-60 mt-0.5">{mod.description}</p>
            </div>
        </label>
    );
}

function timeAgo(date) {
    if (!date) return 'Never';
    const d = new Date(date);
    const diff = Date.now() - d.getTime();
    const days = Math.floor(diff / 86400000);
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days}d ago`;
    if (days < 30) return `${Math.floor(days / 7)}w ago`;
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

const emptyInvite = { name: '', email: '', role: 'user', role_id: null, department: '', assigned_modules: [], assigned_features: [] };
const emptyEdit = { role: '', role_id: null, department: '', status: 'active', assigned_modules: [], assigned_features: [] };

export default function TeamManagement() {
    const router = useRouter();
    const [members, setMembers] = useState([]);
    const [roles, setRoles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filterModule, setFilterModule] = useState('all');
    const [viewMode, setViewMode] = useState('grid'); // grid | list
    const [showInviteModal, setShowInviteModal] = useState(false);
    const [drawerMember, setDrawerMember] = useState(null); // member being edited in side drawer
    const [editForm, setEditForm] = useState(emptyEdit);
    const [inviteForm, setInviteForm] = useState(emptyInvite);
    const [saving, setSaving] = useState(false);
    const [inviting, setInviting] = useState(false);
    const [confirmDialog, setConfirmDialog] = useState(null);
    const [menuAccess, setMenuAccess] = useState({});
    const [drawerTab, setDrawerTab] = useState('overview'); // overview | access
    const [modalTab, setModalTab] = useState('overview'); // overview | access

    useEffect(() => {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            try {
                const user = JSON.parse(userStr);
                const role = user?.context?.tenantRole || user?.context?.clientRole;
                if (role !== 'admin' && role !== 'manager') {
                    toast.error('Access denied');
                    router.push('/dashboard');
                }
            } catch (e) { }
        }
        fetchAll();
    }, []);

    const fetchAll = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('access_token');
            const headers = { Authorization: `Bearer ${token}` };
            const [membersRes, rolesRes] = await Promise.all([
                axios.get(`${API_URL}/api/team`, { headers }),
                axios.get(`${API_URL}/api/roles`, { headers }),
            ]);
            setMembers(membersRes.data.data);
            setRoles(rolesRes.data.data.tenant_roles || []);
        } catch (e) {
            toast.error('Failed to load team data');
        } finally {
            setLoading(false);
        }
    };

    const openDrawer = (member) => {
        setDrawerMember(member);
        setEditForm({
            role: member.role || 'user',
            role_id: member.role_id || null,
            department: member.department || '',
            status: member.status || 'active',
            assigned_modules: member.assigned_modules || [],
            assigned_features: member.assigned_features || [],
        });
        setMenuAccess(member.settings?.menu_access || {});
        setDrawerTab('overview');
    };

    const closeDrawer = () => { setDrawerMember(null); setEditForm(emptyEdit); };

    const handleSave = async () => {
        setSaving(true);
        try {
            const token = localStorage.getItem('access_token');
            await axios.patch(`${API_URL}/api/team/${drawerMember.user_id}`, {
                ...editForm,
                settings: { menu_access: menuAccess }
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success('Member updated');
            closeDrawer();
            fetchAll();
        } catch (e) {
            toast.error(e.response?.data?.error || 'Failed to update member');
        } finally {
            setSaving(false);
        }
    };

    const handleInvite = async (e) => {
        e.preventDefault();
        setInviting(true);
        try {
            const token = localStorage.getItem('access_token');
            const res = await axios.post(`${API_URL}/api/team/invite`, {
                ...inviteForm,
                settings: { menu_access: menuAccess }
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setShowInviteModal(false);
            setInviteForm(emptyInvite);
            fetchAll();
            const pwd = res.data.data.generated_password;
            if (pwd) {
                toast.success(`Invited! Temp password: ${pwd}`, { duration: 12000, icon: '🔑' });
            } else {
                toast.success('Invitation email sent!', { icon: '📧' });
            }
        } catch (e) {
            toast.error(e.response?.data?.error || 'Failed to send invite');
        } finally {
            setInviting(false);
        }
    };

    const handleRemove = (member) => {
        setConfirmDialog({
            title: 'Remove Team Member',
            message: `Are you sure you want to remove ${member.name} from your team? They will lose access immediately.`,
            confirmLabel: 'Remove',
            variant: 'danger',
            onConfirm: async () => {
                try {
                    const token = localStorage.getItem('access_token');
                    await axios.delete(`${API_URL}/api/team/${member.user_id}`, {
                        headers: { Authorization: `Bearer ${token}` }
                    });
                    toast.success('Member removed');
                    if (drawerMember?.user_id === member.user_id) closeDrawer();
                    fetchAll();
                } catch (e) {
                    toast.error(e.response?.data?.error || 'Failed to remove member');
                }
            }
        });
    };

    const toggleModule = (moduleId, form, setForm) => {
        const curr = form.assigned_modules || [];
        const isAdding = !curr.includes(moduleId);
        setForm({ ...form, assigned_modules: isAdding ? [...curr, moduleId] : curr.filter(m => m !== moduleId) });

        // Sync menu visibility
        toggleMenuAccess(moduleId, isAdding);
    };

    const toggleMenuAccess = (id, checked) => {
        setMenuAccess(prev => {
            const next = { ...prev, [id]: checked };
            const disableChildren = (items) => items.forEach(item => {
                if (item.children) { item.children.forEach(c => { next[c.id] = checked; if (c.children) disableChildren(c.children); }); }
            });
            const findItem = (items) => {
                for (const item of items) {
                    if (item.id === id) { if (!checked && item.children) disableChildren(item.children); return true; }
                    if (item.children && findItem(item.children)) return true;
                }
                return false;
            };
            findItem(USER_NAVIGATION);
            return next;
        });
    };

    const renderMenuTree = (items, depth = 0) => {
        return items.map(item => (
            <div key={item.id} className="select-none">
                <div className={`flex items-center gap-2 py-1.5 hover:bg-white/5 rounded px-2 group ${depth > 0 ? 'ml-6' : ''}`}>
                    <input
                        type="checkbox"
                        checked={menuAccess[item.id] !== false}
                        onChange={(e) => toggleMenuAccess(item.id, e.target.checked)}
                        className="w-4 h-4 rounded border-gray-600 bg-transparent text-primary focus:ring-primary/40 focus:ring-offset-0"
                    />
                    <item.icon className={`w-4 h-4 ${menuAccess[item.id] !== false ? 'text-primary' : 'text-gray-600'}`} />
                    <span className={`text-sm ${menuAccess[item.id] !== false ? 'text-gray-200' : 'text-gray-600'}`}>{item.label}</span>
                </div>
                {item.children && menuAccess[item.id] !== false && renderMenuTree(item.children, depth + 1)}
            </div>
        ));
    };

    const filtered = members.filter(m => {
        const matchSearch = !search || m.name?.toLowerCase().includes(search.toLowerCase()) || m.email?.toLowerCase().includes(search.toLowerCase()) || m.department?.toLowerCase().includes(search.toLowerCase());
        const matchModule = filterModule === 'all' || (m.assigned_modules || []).includes(filterModule);
        return matchSearch && matchModule;
    });

    const stats = {
        total: members.length,
        active: members.filter(m => m.status === 'active').length,
        admins: members.filter(m => m.role === 'admin' || m.is_super_admin).length,
    };

    if (loading) {
        return (
            <Layout>
                <div className="flex items-center justify-center h-screen">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div className="flex h-full relative">
                {/* Main Content */}
                <div className={`flex-1 min-w-0 transition-all duration-300 ${drawerMember ? 'mr-[420px]' : ''}`}>
                    <div className="space-y-6 animate-fade-in content-container pb-12">

                        {/* Header */}
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                                <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
                                    <UserGroupIcon className="w-8 h-8 text-primary" />
                                    Team Management
                                </h1>
                                <p className="mt-1 text-sm text-gray-400">Manage access, roles, and module permissions for your team</p>
                            </div>
                            <Button onClick={() => { setInviteForm(emptyInvite); setMenuAccess({}); setModalTab('overview'); setShowInviteModal(true); }} variant="primary" className="shadow-glow-sm shrink-0">
                                <PlusIcon className="h-5 w-5 mr-2" />
                                Invite Member
                            </Button>
                        </div>

                        {/* Stats Row */}
                        <div className="grid grid-cols-3 gap-4">
                            {[
                                { label: 'Total Members', value: stats.total, icon: UserGroupIcon, color: 'text-blue-400', bg: 'bg-blue-500/10' },
                                { label: 'Active Now', value: stats.active, icon: CheckCircleIcon, color: 'text-green-400', bg: 'bg-green-500/10' },
                                { label: 'Admins', value: stats.admins, icon: ShieldCheckIcon, color: 'text-orange-400', bg: 'bg-orange-500/10' },
                            ].map(s => (
                                <div key={s.label} className="bg-card border border-border/50 rounded-xl p-4 flex items-center gap-4">
                                    <div className={`${s.bg} p-3 rounded-lg`}>
                                        <s.icon className={`w-5 h-5 ${s.color}`} />
                                    </div>
                                    <div>
                                        <p className="text-2xl font-bold text-white">{s.value}</p>
                                        <p className="text-xs text-gray-400">{s.label}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Filters + View Toggle */}
                        <div className="flex flex-col sm:flex-row gap-3">
                            <div className="relative flex-1">
                                <MagnifyingGlassIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                                <input
                                    type="text"
                                    placeholder="Search by name, email, department..."
                                    value={search}
                                    onChange={e => setSearch(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2.5 bg-card border border-border/50 rounded-xl text-white text-sm placeholder-gray-500 focus:ring-2 focus:ring-primary/40 focus:border-primary/40 outline-none"
                                />
                            </div>
                            <div className="flex gap-2">
                                <select
                                    value={filterModule}
                                    onChange={e => setFilterModule(e.target.value)}
                                    className="px-3 py-2.5 bg-card border border-border/50 rounded-xl text-sm text-gray-300 focus:ring-2 focus:ring-primary/40 outline-none"
                                >
                                    <option value="all">All Modules</option>
                                    {MODULES.map(m => <option key={m.id} value={m.id}>{m.label}</option>)}
                                </select>
                                <button onClick={fetchAll} className="p-2.5 bg-card border border-border/50 rounded-xl text-gray-400 hover:text-white transition-colors" title="Refresh">
                                    <ArrowPathIcon className="w-4 h-4" />
                                </button>
                                <div className="flex bg-card border border-border/50 rounded-xl overflow-hidden">
                                    <button onClick={() => setViewMode('grid')} className={`p-2.5 transition-colors ${viewMode === 'grid' ? 'bg-primary/20 text-primary' : 'text-gray-500 hover:text-white'}`}>
                                        <Squares2X2Icon className="w-4 h-4" />
                                    </button>
                                    <button onClick={() => setViewMode('list')} className={`p-2.5 transition-colors ${viewMode === 'list' ? 'bg-primary/20 text-primary' : 'text-gray-500 hover:text-white'}`}>
                                        <ListBulletIcon className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Members Grid */}
                        {filtered.length === 0 ? (
                            <div className="bg-card border border-border/50 rounded-xl py-16 flex flex-col items-center text-center">
                                <UserGroupIcon className="w-12 h-12 text-gray-600 mb-3" />
                                <p className="text-gray-400 font-medium">{search ? 'No members match your search' : 'No team members yet'}</p>
                                <p className="text-sm text-gray-600 mt-1">{!search && 'Invite your first team member to get started'}</p>
                            </div>
                        ) : viewMode === 'grid' ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                                {filtered.map(member => (
                                    <MemberCard
                                        key={member.id}
                                        member={member}
                                        isSelected={drawerMember?.user_id === member.user_id}
                                        onEdit={() => openDrawer(member)}
                                        onRemove={() => handleRemove(member)}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="bg-card border border-border/50 rounded-xl overflow-hidden">
                                <table className="min-w-full divide-y divide-border/50">
                                    <thead className="bg-[#0E1117]">
                                        <tr>
                                            {['Member', 'Role', 'Department', 'Modules', 'Status', 'Last Active', ''].map(h => (
                                                <th key={h} className="px-5 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">{h}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border/50">
                                        {filtered.map(member => (
                                            <MemberRow
                                                key={member.id}
                                                member={member}
                                                isSelected={drawerMember?.user_id === member.user_id}
                                                onEdit={() => openDrawer(member)}
                                                onRemove={() => handleRemove(member)}
                                            />
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>

                {/* Side Drawer */}
                {drawerMember && (
                    <div className="fixed top-0 right-0 h-screen w-[420px] bg-[#0E1117] border-l border-border/50 flex flex-col z-30 shadow-2xl">
                        {/* Drawer Header */}
                        <div className="flex items-center justify-between px-6 py-4 border-b border-border/50">
                            <h2 className="text-lg font-bold text-white">Edit Member</h2>
                            <button onClick={closeDrawer} className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors">
                                <XMarkIcon className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Member Info */}
                        <div className="px-6 py-5 border-b border-border/50 bg-card/50">
                            <div className="flex items-center gap-4">
                                <Avatar name={drawerMember.name} size="lg" />
                                <div className="min-w-0">
                                    <h3 className="text-white font-bold text-lg leading-tight truncate">
                                        {drawerMember.name}
                                        {drawerMember.is_owner && <span className="ml-2 text-xs bg-yellow-500/20 text-yellow-400 px-2 py-0.5 rounded-full border border-yellow-500/20">Owner</span>}
                                        {drawerMember.is_super_admin && <span className="ml-2 text-xs bg-orange-500/20 text-orange-400 px-2 py-0.5 rounded-full border border-orange-500/20">Super Admin</span>}
                                    </h3>
                                    <p className="text-sm text-gray-400 truncate flex items-center gap-1 mt-0.5">
                                        <EnvelopeIcon className="w-3 h-3 shrink-0" />{drawerMember.email}
                                    </p>
                                    <div className="flex items-center gap-3 mt-2">
                                        <StatusBadge status={drawerMember.status} />
                                        <span className="text-xs text-gray-500 flex items-center gap-1">
                                            <ClockIcon className="w-3 h-3" />Active {timeAgo(drawerMember.last_login_at)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Drawer Tabs */}
                        <div className="flex px-6 border-b border-border/50 bg-[#0E1117]">
                            <button
                                onClick={() => setDrawerTab('overview')}
                                className={`py-3 px-4 text-sm font-medium transition-all border-b-2 ${drawerTab === 'overview' ? 'border-primary text-primary' : 'border-transparent text-gray-400 hover:text-gray-200'}`}
                            >
                                Overview
                            </button>
                            <button
                                onClick={() => setDrawerTab('access')}
                                className={`py-3 px-4 text-sm font-medium transition-all border-b-2 ${drawerTab === 'access' ? 'border-primary text-primary' : 'border-transparent text-gray-400 hover:text-gray-200'}`}
                            >
                                Access & Menus
                            </button>
                        </div>

                        {/* Editable Fields — Scrollable */}
                        <div className="flex-1 overflow-y-auto">

                            {/* OVERVIEW TAB */}
                            {drawerTab === 'overview' && (
                                <div className="px-6 py-6 space-y-6">
                                    {/* Status Toggle */}
                                    {!drawerMember.is_owner && (
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
                                                <UserCircleIcon className="w-4 h-4 text-primary" />Account Status
                                            </label>
                                            <div className="grid grid-cols-2 gap-2">
                                                {['active', 'inactive'].map(s => (
                                                    <button
                                                        key={s}
                                                        type="button"
                                                        onClick={() => setEditForm({ ...editForm, status: s })}
                                                        className={`py-2 rounded-lg border text-sm font-medium transition-all ${editForm.status === s
                                                            ? s === 'active' ? 'bg-green-500/20 border-green-500/40 text-green-400' : 'bg-red-500/20 border-red-500/40 text-red-400'
                                                            : 'bg-[#161B22] border-border/40 text-gray-500 hover:border-border'
                                                            }`}
                                                    >
                                                        {s === 'active' ? '✅ Active' : '⛔ Inactive'}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Role */}
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
                                            <ShieldCheckIcon className="w-4 h-4 text-primary" />Role & Permissions
                                        </label>
                                        <select
                                            value={editForm.role_id || ''}
                                            onChange={e => setEditForm({ ...editForm, role_id: e.target.value || null })}
                                            className="w-full px-3 py-2.5 bg-[#161B22] border border-border/50 rounded-lg text-white text-sm focus:ring-2 focus:ring-primary/40 outline-none"
                                        >
                                            <option value="">No custom role (use default)</option>
                                            {roles.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                                        </select>
                                        <p className="text-xs text-gray-600 mt-1.5">Custom roles override default permission rules</p>
                                    </div>

                                    {/* Department */}
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
                                            <BuildingOfficeIcon className="w-4 h-4 text-primary" />Department
                                        </label>
                                        <select
                                            value={editForm.department}
                                            onChange={e => setEditForm({ ...editForm, department: e.target.value })}
                                            className="w-full px-3 py-2.5 bg-[#161B22] border border-border/50 rounded-lg text-white text-sm focus:ring-2 focus:ring-primary/40 outline-none"
                                        >
                                            <option value="">Select Department</option>
                                            {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                                        </select>
                                    </div>

                                    {/* Quick info */}
                                    <div className="bg-card/60 border border-border/40 rounded-xl p-4 space-y-2 text-xs">
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Joined</span>
                                            <span className="text-gray-300">{drawerMember.joined_at ? new Date(drawerMember.joined_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Last login</span>
                                            <span className="text-gray-300">{drawerMember.last_login_at ? new Date(drawerMember.last_login_at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'Never'}</span>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* ACCESS TAB */}
                            {drawerTab === 'access' && (
                                <div className="px-6 py-6 space-y-8">
                                    {/* Module Access */}
                                    <div>
                                        <p className="text-sm font-bold text-white mb-1">Module Assignment</p>
                                        <p className="text-xs text-gray-500 mb-4">Toggling a module automatically updates menu visibility</p>
                                        <div className="space-y-2">
                                            {MODULES.map(mod => (
                                                <ModuleToggle
                                                    key={mod.id}
                                                    mod={mod}
                                                    checked={(editForm.assigned_modules || []).includes(mod.id)}
                                                    onChange={() => toggleModule(mod.id, editForm, setEditForm)}
                                                />
                                            ))}
                                        </div>
                                    </div>

                                    {/* Menu Tree */}
                                    <div>
                                        <p className="text-sm font-bold text-white mb-1">Manual Menu Overrides</p>
                                        <p className="text-xs text-gray-500 mb-4">Hide specific individual sub-menus for this user</p>
                                        <div className="bg-[#161B22]/50 border border-border/40 rounded-xl p-3 space-y-0.5">
                                            {renderMenuTree(USER_NAVIGATION)}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Drawer Footer */}
                        <div className="px-6 py-4 border-t border-border/50 flex gap-3">
                            {!drawerMember.is_owner && (
                                <button
                                    onClick={() => handleRemove(drawerMember)}
                                    className="flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg border border-red-500/20 transition-colors"
                                >
                                    <TrashIcon className="w-4 h-4" />Remove
                                </button>
                            )}
                            <Button onClick={handleSave} variant="primary" className="flex-1" disabled={saving}>
                                {saving ? 'Saving...' : 'Save Changes'}
                            </Button>
                        </div>
                    </div>
                )}
            </div>

            {/* Invite Modal */}
            {showInviteModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-card border border-border/50 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col">
                        <div className="flex justify-between items-center px-8 py-6 border-b border-border/50">
                            <div>
                                <h2 className="text-xl font-bold text-white">Invite Team Member</h2>
                                <p className="text-sm text-gray-400 mt-0.5">They'll receive an email with login credentials</p>
                            </div>
                            <button onClick={() => setShowInviteModal(false)} className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors">
                                <XMarkIcon className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Modal Tabs */}
                        <div className="flex px-8 border-b border-border/50 bg-card/50">
                            <button
                                type="button"
                                onClick={() => setModalTab('overview')}
                                className={`py-4 px-4 text-sm font-medium transition-all border-b-2 ${modalTab === 'overview' ? 'border-primary text-primary' : 'border-transparent text-gray-400 hover:text-gray-200'}`}
                            >
                                1. Details
                            </button>
                            <button
                                type="button"
                                onClick={() => setModalTab('access')}
                                className={`py-4 px-4 text-sm font-medium transition-all border-b-2 ${modalTab === 'access' ? 'border-primary text-primary' : 'border-transparent text-gray-400 hover:text-gray-200'}`}
                            >
                                2. Access Control
                            </button>
                        </div>

                        <form onSubmit={handleInvite} className="flex-1 overflow-y-auto min-h-0 flex flex-col">

                            {/* OVERVIEW TAB */}
                            {modalTab === 'overview' && (
                                <div className="px-8 py-6 space-y-5">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Full Name *</label>
                                            <input type="text" required value={inviteForm.name} onChange={e => setInviteForm({ ...inviteForm, name: e.target.value })}
                                                className="w-full px-3 py-2.5 bg-[#161B22] border border-border/50 rounded-lg text-white text-sm placeholder-gray-600 focus:ring-2 focus:ring-primary/40 outline-none"
                                                placeholder="John Doe" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Department</label>
                                            <select value={inviteForm.department} onChange={e => setInviteForm({ ...inviteForm, department: e.target.value })}
                                                className="w-full px-3 py-2.5 bg-[#161B22] border border-border/50 rounded-lg text-white text-sm focus:ring-2 focus:ring-primary/40 outline-none">
                                                <option value="">Select</option>
                                                {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                                            </select>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Email Address *</label>
                                        <input type="email" required value={inviteForm.email} onChange={e => setInviteForm({ ...inviteForm, email: e.target.value })}
                                            className="w-full px-3 py-2.5 bg-[#161B22] border border-border/50 rounded-lg text-white text-sm placeholder-gray-600 focus:ring-2 focus:ring-primary/40 outline-none"
                                            placeholder="john@company.com" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Assign Role</label>
                                        <select value={inviteForm.role_id || ''} onChange={e => setInviteForm({ ...inviteForm, role_id: e.target.value || null })}
                                            className="w-full px-3 py-2.5 bg-[#161B22] border border-border/50 rounded-lg text-white text-sm focus:ring-2 focus:ring-primary/40 outline-none">
                                            <option value="">No custom role</option>
                                            {roles.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                                        </select>
                                    </div>
                                </div>
                            )}

                            {/* ACCESS TAB */}
                            {modalTab === 'access' && (
                                <div className="px-8 py-6 space-y-8">
                                    {/* Module Access */}
                                    <div>
                                        <p className="text-sm font-bold text-white mb-1 tracking-tight">Assign Modules</p>
                                        <p className="text-xs text-gray-500 mb-4">Modules automatically enable corresponding menus</p>
                                        <div className="grid grid-cols-1 gap-2">
                                            {MODULES.map(mod => (
                                                <ModuleToggle
                                                    key={mod.id}
                                                    mod={mod}
                                                    checked={(inviteForm.assigned_modules || []).includes(mod.id)}
                                                    onChange={() => toggleModule(mod.id, inviteForm, setInviteForm)}
                                                />
                                            ))}
                                        </div>
                                    </div>

                                    {/* Menu Tree */}
                                    <div>
                                        <p className="text-sm font-bold text-white mb-1 tracking-tight">Advanced Menu Control</p>
                                        <p className="text-xs text-gray-500 mb-4">Override individual sub-menu visibility</p>
                                        <div className="bg-[#161B22]/50 border border-border/40 rounded-xl p-3 space-y-0.5">
                                            {renderMenuTree(USER_NAVIGATION)}
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="flex gap-3 px-8 py-6 border-t border-border/50 mt-auto bg-card/30">
                                {modalTab === 'overview' ? (
                                    <Button type="button" onClick={() => setModalTab('access')} variant="primary" className="flex-1 group">
                                        Next: Access Controls <ChevronRightIcon className="w-4 h-4 ml-1 group-hover:translate-x-0.5 transition-transform" />
                                    </Button>
                                ) : (
                                    <>
                                        <Button type="button" onClick={() => setModalTab('overview')} variant="outline" className="flex-1 text-gray-400">Back</Button>
                                        <Button type="submit" variant="primary" className="flex-1 shadow-glow-sm" disabled={inviting}>
                                            {inviting ? 'Sending...' : '📧 Send Invitation'}
                                        </Button>
                                    </>
                                )}
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <ConfirmDialog config={confirmDialog} onClose={() => setConfirmDialog(null)} />
        </Layout>
    );
}

function MemberCard({ member, isSelected, onEdit, onRemove }) {
    const modules = member.assigned_modules || [];
    return (
        <div
            onClick={onEdit}
            className={`group bg-card border rounded-xl p-5 cursor-pointer transition-all duration-200 hover:border-primary/40 hover:shadow-[0_0_20px_rgba(249,115,22,0.08)] ${isSelected ? 'border-primary/60 shadow-[0_0_20px_rgba(249,115,22,0.12)]' : 'border-border/50'}`}
        >
            <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3 min-w-0">
                    <Avatar name={member.name} />
                    <div className="min-w-0">
                        <div className="text-sm font-semibold text-white flex items-center gap-1.5 truncate">
                            {member.name}
                            {member.is_owner && <span className="text-[10px] bg-yellow-500/20 text-yellow-400 px-1.5 py-0.5 rounded-full border border-yellow-500/20 shrink-0">Owner</span>}
                            {member.is_super_admin && <span className="text-[10px] bg-orange-500/20 text-orange-400 px-1.5 py-0.5 rounded-full border border-orange-500/20 shrink-0">Admin</span>}
                        </div>
                        <p className="text-xs text-gray-500 truncate">{member.email}</p>
                    </div>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" onClick={e => e.stopPropagation()}>
                    <button onClick={onEdit} className="p-1.5 rounded-lg text-gray-500 hover:text-primary hover:bg-primary/10 transition-colors"><PencilSquareIcon className="w-3.5 h-3.5" /></button>
                    {!member.is_owner && <button onClick={onRemove} className="p-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"><TrashIcon className="w-3.5 h-3.5" /></button>}
                </div>
            </div>

            <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">Role</span>
                    <span className="text-xs font-medium text-gray-300 bg-white/5 px-2 py-0.5 rounded-md">
                        {member.custom_role?.name || member.role || 'user'}
                    </span>
                </div>
                {member.department && (
                    <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-500">Department</span>
                        <span className="text-xs text-gray-300">{member.department}</span>
                    </div>
                )}
                <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">Status</span>
                    <StatusBadge status={member.status} />
                </div>
                <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">Last active</span>
                    <span className="text-xs text-gray-400 flex items-center gap-1"><ClockIcon className="w-3 h-3" />{timeAgo(member.last_login_at)}</span>
                </div>
            </div>

            {modules.length > 0 && (
                <div className="mt-4 pt-4 border-t border-border/40">
                    <div className="flex flex-wrap gap-1.5">
                        {modules.map(m => (
                            <span key={m} className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${MODULE_BADGE[m] || 'bg-gray-500/20 text-gray-300'}`}>
                                {MODULES.find(mod => mod.id === m)?.icon} {MODULES.find(mod => mod.id === m)?.label.split(' ')[0] || m}
                            </span>
                        ))}
                    </div>
                </div>
            )}

            <div className="mt-3 flex items-center justify-end text-primary/60 group-hover:text-primary transition-colors">
                <ChevronRightIcon className="w-4 h-4" />
            </div>
        </div>
    );
}

function MemberRow({ member, isSelected, onEdit, onRemove }) {
    const modules = member.assigned_modules || [];
    return (
        <tr
            onClick={onEdit}
            className={`cursor-pointer transition-colors hover:bg-white/5 ${isSelected ? 'bg-primary/5' : ''}`}
        >
            <td className="px-5 py-4 whitespace-nowrap">
                <div className="flex items-center gap-3">
                    <Avatar name={member.name} size="sm" />
                    <div>
                        <div className="text-sm font-medium text-white flex items-center gap-1.5">
                            {member.name}
                            {member.is_owner && <span className="text-[10px] bg-yellow-500/20 text-yellow-400 px-1.5 rounded-full">Owner</span>}
                        </div>
                        <div className="text-xs text-gray-500">{member.email}</div>
                    </div>
                </div>
            </td>
            <td className="px-5 py-4 whitespace-nowrap">
                <span className="text-sm text-gray-300 bg-white/5 px-2 py-0.5 rounded-md">{member.custom_role?.name || member.role || 'user'}</span>
            </td>
            <td className="px-5 py-4 whitespace-nowrap text-sm text-gray-400">{member.department || '—'}</td>
            <td className="px-5 py-4">
                <div className="flex flex-wrap gap-1">
                    {modules.length ? modules.map(m => (
                        <span key={m} className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${MODULE_BADGE[m] || 'bg-gray-500/20 text-gray-300'}`}>
                            {MODULES.find(mod => mod.id === m)?.icon}
                        </span>
                    )) : <span className="text-xs text-gray-600">None</span>}
                </div>
            </td>
            <td className="px-5 py-4 whitespace-nowrap"><StatusBadge status={member.status} /></td>
            <td className="px-5 py-4 whitespace-nowrap text-xs text-gray-400">{timeAgo(member.last_login_at)}</td>
            <td className="px-5 py-4 whitespace-nowrap text-right" onClick={e => e.stopPropagation()}>
                {!member.is_owner && (
                    <div className="flex items-center justify-end gap-1">
                        <button onClick={onEdit} className="p-1.5 rounded text-gray-500 hover:text-primary hover:bg-primary/10 transition-colors"><PencilSquareIcon className="w-4 h-4" /></button>
                        <button onClick={onRemove} className="p-1.5 rounded text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"><TrashIcon className="w-4 h-4" /></button>
                    </div>
                )}
            </td>
        </tr>
    );
}
