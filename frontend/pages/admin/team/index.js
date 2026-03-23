import { useState, useEffect } from 'react';
import Head from 'next/head';
import Layout from '../../../components/Layout';
import Button from '../../../components/ui/Button';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import axios from '../../../utils/api';
import { toast } from 'react-hot-toast';
import {
    Plus,
    Trash2,
    X,
    Users,
    ShieldCheck,
    Mail,
    Clock,
    Search,
    RefreshCw,
    CheckCircle,
    XCircle,
    Sparkles,
    Pencil,
    ChevronRight,
    LayoutGrid,
    List,
    User,
    ShieldAlert,
    Building2,
    Shield
} from 'lucide-react';

const emptyInvite = { name: '', email: '', system_role_id: '' };

function Avatar({ name, size = 'md' }) {
    const sz = size === 'lg' ? 'h-14 w-14 text-xl' : size === 'sm' ? 'h-8 w-8 text-[10px]' : 'h-10 w-10 text-xs';
    return (
        <div className={`${sz} bg-blue-50 border border-blue-100 rounded-none flex items-center justify-center text-blue-700 font-bold flex-shrink-0 uppercase tracking-tighter shadow-sm`}>
            {name ? name.charAt(0) : '?'}
        </div>
    );
}

function RoleBadge({ member }) {
    if (member.email === 'admin@realnext.com' || (member.is_super_admin && !member.systemRole)) {
        return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-none text-[10px] font-bold bg-blue-600 text-white uppercase tracking-widest">Root Admin</span>;
    }
    if (member.is_super_admin) {
        return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-none text-[10px] font-bold bg-slate-900 text-white uppercase tracking-widest border border-slate-900">Super Admin</span>;
    }
    return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-none text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200 uppercase tracking-widest">{member.systemRole?.name || 'No Role'}</span>;
}

function StatusDot({ status }) {
    const active = status === 'active';
    return (
        <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-none text-[10px] font-bold uppercase tracking-widest border ${active ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-rose-50 text-rose-700 border-rose-100'}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-emerald-500' : 'bg-rose-500'}`} />
            {active ? 'Online' : 'Offline'}
        </span>
    );
}

function timeAgo(date) {
    if (!date) return '—';
    const d = Math.floor((Date.now() - new Date(date)) / 86400000);
    if (d === 0) return 'Today';
    if (d < 7) return `${d}d ago`;
    return new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

const isRootAdmin = (m) => m.email === 'admin@realnext.com' || (m.is_super_admin && !m.systemRole);

export default function AdminTeam() {
    const [team, setTeam] = useState([]);
    const [roles, setRoles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showInviteModal, setShowInviteModal] = useState(false);
    const [inviteData, setInviteData] = useState(emptyInvite);
    const [inviting, setInviting] = useState(false);
    const [confirmDialog, setConfirmDialog] = useState(null);
    const [search, setSearch] = useState('');
    const [viewMode, setViewMode] = useState('grid');
    const [drawerMember, setDrawerMember] = useState(null);
    const [resettingFor, setResettingFor] = useState(null);
    const [successModal, setSuccessModal] = useState(null);

    useEffect(() => { fetchData(); }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [teamRes, rolesRes] = await Promise.all([
                axios.get('/api/admin/team'),
                axios.get('/api/admin/roles')
            ]);
            setTeam(teamRes.data.data);
            setRoles(rolesRes.data.data || []);
        } catch (err) {
            toast.error('Failed to load team data');
        } finally {
            setLoading(false);
        }
    };

    const handleInvite = async (e) => {
        e.preventDefault();
        setInviting(true);
        try {
            await axios.post('/api/admin/team/invite', inviteData);
            toast.success('Invitation sent');
            setShowInviteModal(false);
            setInviteData(emptyInvite);
            fetchData();
        } catch (err) {
            toast.error(err.response?.data?.message || err.response?.data?.error || 'Failed to invite member');
        } finally {
            setInviting(false);
        }
    };

    const handleResetPassword = (member) => {
        setConfirmDialog({
            title: 'Reset Password',
            message: `Generate a new temporary password for ${member.name}?`,
            confirmLabel: 'Reset & Send',
            onConfirm: async () => {
                setResettingFor(member);
                try {
                    await axios.post(`/api/admin/team/${member.id}/reset-password`);
                    setSuccessModal({ name: member.name, email: member.email });
                } catch {
                    toast.error('Failed to reset password');
                } finally {
                    setResettingFor(null);
                }
            }
        });
    };

    const handleRemove = (member) => {
        setConfirmDialog({
            title: 'Remove Team Member',
            message: `Remove ${member.name}? They will lose all platform access immediately.`,
            confirmLabel: 'Remove Access',
            variant: 'danger',
            onConfirm: async () => {
                try {
                    await axios.delete(`/api/admin/team/${member.id}`);
                    toast.success('Access removed');
                    if (drawerMember?.id === member.id) setDrawerMember(null);
                    fetchData();
                } catch {
                    toast.error('Failed to remove member');
                }
            }
        });
    };

    const filtered = team.filter(m =>
        !search ||
        m.name?.toLowerCase().includes(search.toLowerCase()) ||
        m.email?.toLowerCase().includes(search.toLowerCase())
    );

    const stats = {
        total: team.length,
        active: team.filter(m => m.status === 'active').length,
        superAdmins: team.filter(m => m.is_super_admin).length,
    };

    return (
        <Layout>
            <Head><title>Platform Team — Admin | RealNext</title></Head>

            <div className="flex h-full relative bg-white min-h-screen">
                {/* Main area */}
                <div className={`flex-1 min-w-0 transition-all duration-300 ${drawerMember ? 'mr-[440px]' : ''}`}>
                    <div className="max-w-[1600px] mx-auto p-8 space-y-10 animate-fade-in pb-20">

                        {/* Header */}
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-100 pb-8">
                            <div>
                                <div className="flex items-center gap-3 mb-2">
                                    <span className="px-2 py-0.5 bg-blue-600 text-[10px] font-bold text-white uppercase tracking-widest">PERSONNEL</span>
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Super Admin Team</span>
                                </div>
                                <h1 className="text-4xl font-bold text-slate-900 tracking-tighter uppercase flex items-center gap-4">
                                    Personnel Nexus
                                    <ShieldCheck className="h-8 w-8 text-blue-600" />
                                </h1>
                                <p className="text-xs font-bold text-slate-400 mt-2 uppercase tracking-widest">
                                    Orchestrate administrative privilege and platform guardianship
                                </p>
                            </div>
                            <div className="flex items-center gap-3">
                                <button onClick={fetchData} className="p-3 bg-white border border-slate-200 text-slate-400 hover:text-blue-600 hover:border-blue-300 transition-all rounded-none" title="Refresh">
                                    <RefreshCw className="h-5 w-5" />
                                </button>
                                <Button onClick={() => setShowInviteModal(true)} className="rounded-none h-11 px-8">
                                    <Plus className="h-5 w-5 mr-2" />
                                    Invite Member
                                </Button>
                            </div>
                        </div>

                        {/* Toolbar */}
                        <div className="flex flex-col md:flex-row gap-4">
                            <div className="relative flex-1">
                                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Search by name or email..."
                                    value={search}
                                    onChange={e => setSearch(e.target.value)}
                                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-none text-slate-900 text-sm placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white transition-all shadow-inner uppercase font-bold tracking-wider"
                                />
                            </div>
                            <div className="flex bg-white border border-slate-200 rounded-none overflow-hidden">
                                <button onClick={() => setViewMode('grid')} className={`px-4 py-2 transition-all ${viewMode === 'grid' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-50'}`}>
                                    <LayoutGrid className="h-4 w-4" />
                                </button>
                                <button onClick={() => setViewMode('list')} className={`px-4 py-2 transition-all ${viewMode === 'list' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-50'}`}>
                                    <List className="h-4 w-4" />
                                </button>
                            </div>
                        </div>

                        {/* Content */}
                        {loading ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {[1, 2, 3].map(i => <div key={i} className="h-64 bg-slate-50 animate-pulse border border-slate-100 rounded-none" />)}
                            </div>
                        ) : filtered.length === 0 ? (
                            <div className="bg-slate-50 border border-slate-200 border-dashed p-20 text-center rounded-none">
                                <Users className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                                <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">
                                    {search ? 'Zero records match the query' : 'No personnel registered'}
                                </p>
                            </div>
                        ) : viewMode === 'grid' ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                {filtered.map(member => (
                                    <div
                                        key={member.id}
                                        onClick={() => setDrawerMember(member)}
                                        className={`group relative bg-white border p-6 cursor-pointer transition-all duration-200 rounded-none ${drawerMember?.id === member.id ? 'border-blue-600 ring-1 ring-blue-600 bg-blue-50/10' : 'border-slate-200 hover:border-slate-400'}`}
                                    >
                                        <div className="flex items-start justify-between mb-6">
                                            <Avatar name={member.name} size="lg" />
                                            <div className="flex flex-col items-end gap-2">
                                                <StatusDot status={member.status} />
                                                <RoleBadge member={member} />
                                            </div>
                                        </div>

                                        <div className="space-y-1 mb-6">
                                            <h3 className="text-lg font-bold text-slate-900 truncate uppercase tracking-tight">{member.name}</h3>
                                            <p className="text-xs font-medium text-slate-500 truncate">{member.email}</p>
                                        </div>

                                        <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">
                                            <span className="flex items-center gap-1.5">
                                                <Clock className="h-3 w-3" />
                                                {timeAgo(member.last_login_at)}
                                            </span>
                                            <ChevronRight className="h-4 w-4 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="bg-white border border-slate-200 rounded-none overflow-hidden">
                                <table className="w-full text-left border-collapse">
                                    <thead className="bg-slate-50 border-b border-slate-200 text-[10px] uppercase text-slate-500 font-bold tracking-widest">
                                        <tr>
                                            <th className="px-6 py-4">Personnel</th>
                                            <th className="px-6 py-4">Security Level</th>
                                            <th className="px-6 py-4">Status</th>
                                            <th className="px-6 py-4">Last Telemetry</th>
                                            <th className="px-6 py-4 text-right">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {filtered.map(member => (
                                            <tr key={member.id} onClick={() => setDrawerMember(member)} className={`cursor-pointer transition-colors hover:bg-slate-50 ${drawerMember?.id === member.id ? 'bg-blue-50/50' : ''}`}>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-4">
                                                        <Avatar name={member.name} size="sm" />
                                                        <div>
                                                            <p className="text-sm font-bold text-slate-900 uppercase tracking-tight">{member.name}</p>
                                                            <p className="text-[10px] text-slate-500 font-medium">{member.email}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4"><RoleBadge member={member} /></td>
                                                <td className="px-6 py-4"><StatusDot status={member.status} /></td>
                                                <td className="px-6 py-4">
                                                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                                                        <Clock className="h-3 w-3" /> {timeAgo(member.last_login_at)}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <ChevronRight className={`h-4 w-4 ml-auto transition-all ${drawerMember?.id === member.id ? 'text-blue-600 translate-x-1' : 'text-slate-300'}`} />
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>

                {/* Detail Drawer */}
                {drawerMember && (
                    <div className="fixed top-0 right-0 h-screen w-[440px] bg-white border-l border-slate-200 flex flex-col z-40 shadow-2xl animate-in slide-in-from-right duration-300">
                        <div className="flex items-center justify-between px-8 py-6 border-b border-slate-100 sticky top-0 bg-white z-10">
                            <div>
                                <h2 className="text-lg font-bold text-slate-900 uppercase tracking-tight">Personnel Profile</h2>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Matrix ID: {drawerMember.id?.slice(-8)}</p>
                            </div>
                            <button onClick={() => setDrawerMember(null)} className="p-2 hover:bg-slate-50 text-slate-400 hover:text-slate-900 transition-colors">
                                <X className="h-6 w-6" />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-8 space-y-10 custom-scrollbar">
                            <div className="flex items-center gap-6">
                                <Avatar name={drawerMember.name} size="lg" />
                                <div className="min-w-0">
                                    <h3 className="text-2xl font-bold text-slate-900 truncate uppercase tracking-tighter">{drawerMember.name}</h3>
                                    <p className="text-[11px] font-bold text-blue-600 uppercase tracking-widest mt-1 flex items-center gap-1.5">
                                        <Mail className="h-3 w-3" /> {drawerMember.email}
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-4 bg-slate-50 border border-slate-200 rounded-none space-y-1">
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Security Status</p>
                                    <StatusDot status={drawerMember.status} />
                                </div>
                                <div className="p-4 bg-slate-50 border border-slate-200 rounded-none space-y-1">
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Assigned Level</p>
                                    <RoleBadge member={drawerMember} />
                                </div>
                            </div>

                            <div className="space-y-4">
                                <h4 className="text-[11px] font-bold text-slate-900 uppercase tracking-[0.2em] border-b border-slate-100 pb-2">Privilege Summary</h4>
                                <div className="space-y-3">
                                    {[
                                        { label: 'Global Infrastructure Control', icon: Building2 },
                                        { label: 'Security Role Provisioning', icon: Shield },
                                        { label: 'Subscription & Revenue Matrix', icon: Sparkles },
                                        { label: 'System Configuration Access', icon: ShieldAlert },
                                    ].map((item, idx) => (
                                        <div key={idx} className="flex items-center gap-3 text-xs font-bold text-slate-600 uppercase tracking-wider">
                                            <div className="h-5 w-5 rounded-none bg-blue-50 border border-blue-100 flex items-center justify-center">
                                                <item.icon className="h-3 w-3 text-blue-600" />
                                            </div>
                                            {item.label}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="p-6 bg-slate-900 text-white space-y-6 rounded-none">
                                <div className="space-y-1">
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Platform Stewardship</p>
                                    <p className="text-xs leading-relaxed text-slate-300">
                                        This operative holds {isRootAdmin(drawerMember) ? 'ROOT' : 'SUPER-ADMIN'} level privileges and is authorized to orchestrate all platform dimensions.
                                    </p>
                                </div>
                                <div className="flex flex-col gap-3">
                                    <button onClick={() => handleResetPassword(drawerMember)} className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-xs font-bold uppercase tracking-widest transition-all">
                                        Reset Access Keys
                                    </button>
                                    {!isRootAdmin(drawerMember) && (
                                        <button onClick={() => handleRemove(drawerMember)} className="w-full py-3 border border-rose-500/50 text-rose-500 hover:bg-rose-500 hover:text-white text-xs font-bold uppercase tracking-widest transition-all">
                                            Terminate Access
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Invite Modal */}
            {showInviteModal && (
                <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white border-2 border-slate-900 w-full max-w-md animate-in fade-in zoom-in duration-200 rounded-none shadow-2xl">
                        <div className="p-8 border-b border-slate-100 flex justify-between items-center">
                            <div>
                                <h2 className="text-xl font-bold text-slate-900 uppercase tracking-tight">Provision Operative</h2>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Issue administrative credentials</p>
                            </div>
                            <button onClick={() => setShowInviteModal(false)} className="text-slate-400 hover:text-slate-900"><X className="h-6 w-6" /></button>
                        </div>

                        <form onSubmit={handleInvite} className="p-8 space-y-6">
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Legal Name</label>
                                    <input
                                        type="text" required value={inviteData.name}
                                        onChange={e => setInviteData({ ...inviteData, name: e.target.value })}
                                        placeholder="ALEX NEXUS"
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-none text-slate-900 text-sm focus:outline-none focus:border-blue-500 uppercase font-bold tracking-wider"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Matrix Email</label>
                                    <input
                                        type="email" required value={inviteData.email}
                                        onChange={e => setInviteData({ ...inviteData, email: e.target.value })}
                                        placeholder="OPS@REALNEXT.COM"
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-none text-slate-900 text-sm focus:outline-none focus:border-blue-500 uppercase font-bold tracking-wider"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Security Protocol</label>
                                    <select
                                        value={inviteData.system_role_id}
                                        onChange={e => setInviteData({ ...inviteData, system_role_id: e.target.value })}
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-none text-slate-900 text-sm focus:outline-none focus:border-blue-500 font-bold uppercase tracking-wider cursor-pointer"
                                    >
                                        <option value="">Full Super-Admin Privilege</option>
                                        {roles.map(r => (
                                            <option key={r.id} value={r.id}>{r.name.toUpperCase()}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="flex gap-4 pt-4">
                                <button type="button" onClick={() => setShowInviteModal(false)} className="flex-1 py-3 border border-slate-200 text-xs font-bold uppercase tracking-widest hover:bg-slate-50 transition-all">Cancel</button>
                                <button type="submit" disabled={inviting} className="flex-1 py-3 bg-blue-600 text-white text-xs font-bold uppercase tracking-widest hover:bg-blue-700 transition-all flex items-center justify-center gap-2">
                                    {inviting ? 'PROVISIONING...' : 'ISSUE KEYS'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <ConfirmDialog config={confirmDialog} onClose={() => setConfirmDialog(null)} />
        </Layout>
    );
}
