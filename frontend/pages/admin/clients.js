import { useRouter } from 'next/router';
import { useState, useEffect } from 'react';
import Head from 'next/head';
import Layout from '../../components/Layout';
import Button from '../../components/ui/Button';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import Toggle from '../../components/ui/Switch';
import {
    Building2,
    List,
    ChevronRight,
    ChevronDown,
    Cpu,
    CreditCard,
    Trash2,
    Plus,
    Search,
    RefreshCw,
    X,
    LayoutGrid,
    CheckCircle,
    XCircle,
    Clock,
    Mail,
    Users,
    ShieldCheck,
    Phone,
    Sparkles,
    MoreVertical,
    Pencil,
    Activity,
    LifeBuoy,
    ExternalLink
} from 'lucide-react';
import axios from '../../utils/api';
import { toast } from 'react-hot-toast';
import { USER_NAVIGATION } from '../../utils/navigationConfig';
import { useAuth } from '../../contexts/AuthContext';

const FEATURES = [
    { code: 'lms', label: 'LMS — Leads', desc: 'Lead pipeline, follow-ups, matrix', icon: '👥', color: 'blue' },
    { code: 'wa_marketing', label: 'WA Marketing', desc: 'Campaigns, flows, contacts, AI bots', icon: '📣', color: 'green' },
    { code: 'inventory', label: 'Inventory', desc: 'Property catalog & listings', icon: '🏠', color: 'purple' },
];

const FEATURE_COLORS = {
    blue: 'bg-primary/5 border-primary/20 text-primary',
    green: 'bg-emerald-50 border-emerald-200 text-emerald-700',
    purple: 'bg-violet-50 border-violet-200 text-violet-700',
};

const emptyCreate = { name: '', email: '', password: '', phone: '', company_name: '' };

function Avatar({ name, size = 'md' }) {
    const sz = size === 'lg' ? 'h-14 w-14 text-xl' : size === 'sm' ? 'h-8 w-8 text-[10px]' : 'h-10 w-10 text-xs';
    return (
        <div className={`${sz} bg-blue-100 border border-blue-200 rounded-sm flex items-center justify-center text-blue-700 font-bold flex-shrink-0 uppercase tracking-tighter shadow-sm`}>
            {name ? name.charAt(0) : '?'}
        </div>
    );
}

function PlanBadge({ client }) {
    const plan = client.plan;
    const sub = client.subscription;
    if (!plan) return <span className="text-[10px] text-slate-400 italic">Unassigned</span>;
    const statusColor = sub?.status === 'active' ? 'bg-blue-50 text-blue-700 border-blue-100'
        : sub?.status === 'trial' ? 'bg-amber-50 text-amber-700 border-amber-200'
            : 'bg-slate-100 text-slate-500 border-slate-200';
    return (
        <div className="flex flex-col gap-1 items-end">
            <span className={`inline-flex items-center px-2 py-0.5 rounded-sm text-[10px] font-bold border uppercase tracking-wider ${statusColor}`}>
                {plan.name}
            </span>
            {sub?.status && <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest leading-none">{sub.status}</span>}
        </div>
    );
}

function StatusBadge({ status }) {
    const active = status === 'active';
    return (
        <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-sm text-[10px] font-bold uppercase tracking-widest border ${active ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-rose-50 text-rose-700 border-rose-100'}`}>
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
    if (d < 30) return `${Math.floor(d / 7)}w ago`;
    return new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

function inputCls() {
    return 'w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-none text-slate-900 text-sm placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white transition-all shadow-inner';
}

export default function AdminClients() {
    const { user } = useAuth();
    const [clients, setClients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [plans, setPlans] = useState([]);
    const [confirmDialog, setConfirmDialog] = useState(null);

    // Drawer
    const [drawerClient, setDrawerClient] = useState(null);
    const [drawerTab, setDrawerTab] = useState('overview'); // overview | menus | features | subscription

    // Modals
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [createForm, setCreateForm] = useState(emptyCreate);
    const [creating, setCreating] = useState(false);

    // Editable state inside drawer
    const [menuAccess, setMenuAccess] = useState({});
    const [clientFeatures, setClientFeatures] = useState({});
    const [expandedNodes, setExpandedNodes] = useState({});
    const [selectedPlanId, setSelectedPlanId] = useState('');
    const [saving, setSaving] = useState(false);

    useEffect(() => { fetchAll(); }, []);

    const fetchAll = async () => {
        setLoading(true);
        try {
            const [cRes, pRes] = await Promise.all([
                axios.get('/api/admin/clients'),
                axios.get('/api/admin/plans'),
            ]);
            setClients(cRes.data.data);
            setPlans(pRes.data.data || []);
        } catch {
            toast.error('Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    // Drawer open
    const openDrawer = (client, tab = 'overview') => {
        setDrawerClient(client);
        setDrawerTab(tab);
        setMenuAccess(client.settings?.menu_access || {});
        setClientFeatures(client.settings?.features || {});
        setSelectedPlanId('');
    };

    const closeDrawer = () => setDrawerClient(null);

    // Status toggle
    const toggleClientStatus = async (client, isActive) => {
        try {
            await axios.put(`/api/admin/clients/${client.id}/override`, { status: isActive ? 'active' : 'inactive' });
            toast.success(`Client ${isActive ? 'activated' : 'deactivated'}`);
            fetchAll();
            if (drawerClient?.id === client.id) setDrawerClient(prev => ({ ...prev, status: isActive ? 'active' : 'inactive' }));
        } catch {
            toast.error('Failed to update status');
        }
    };

    // Save menu access
    const saveMenuAccess = async () => {
        setSaving(true);
        try {
            await axios.put(`/api/admin/clients/${drawerClient.id}/override`, { settings: { menu_access: menuAccess } });
            toast.success('Menu access saved');
            fetchAll();
        } catch { toast.error('Failed to save'); } finally { setSaving(false); }
    };

    // Save features
    const saveFeatures = async () => {
        setSaving(true);
        try {
            await axios.put(`/api/admin/clients/${drawerClient.id}/override`, {
                settings: { features: clientFeatures, menu_access: menuAccess }
            });
            toast.success('Features & Menus saved');
            fetchAll();
        } catch { toast.error('Failed to save features'); } finally { setSaving(false); }
    };

    // Assign subscription
    const handleAssignSubscription = async () => {
        if (!selectedPlanId) { toast.error('Select a plan first'); return; }
        setSaving(true);
        try {
            await axios.post('/api/admin/subscriptions', { plan_id: selectedPlanId, client_id: drawerClient.id });
            toast.success('Subscription assigned');
            setSelectedPlanId('');
            fetchAll();
        } catch { toast.error('Failed to assign subscription'); } finally { setSaving(false); }
    };

    // Menu tree helpers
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

    const toggleNode = (id) => setExpandedNodes(p => ({ ...p, [id]: !p[id] }));

    const renderMenuTree = (items, level = 0) => items.map(item => {
        const isChecked = menuAccess[item.id] !== false;
        const isExpanded = expandedNodes[item.id];
        return (
            <div key={item.id} className="select-none">
                <div className={`flex items-center py-2 px-2 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer ${level > 0 ? 'ml-5 border-l border-border/60' : ''}`}>
                    {item.children ? (
                        <button onClick={() => toggleNode(item.id)} className="p-0.5 mr-2 text-slate-400 hover:text-slate-900 transition-colors">
                            {isExpanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
                        </button>
                    ) : <span className="w-6 mr-1" />}
                    <input type="checkbox" className="h-3.5 w-3.5 accent-blue-600 mr-3 cursor-pointer" checked={isChecked} onChange={e => toggleMenuAccess(item.id, e.target.checked)} />
                    <item.icon className={`h-4 w-4 mr-2 ${isChecked ? 'text-blue-600' : 'text-slate-400'}`} />
                    <span className={`text-[11px] font-bold uppercase tracking-wider ${isChecked ? 'text-slate-900' : 'text-slate-400 line-through'}`}>{item.label}</span>
                </div>
                {item.children && isExpanded && <div className="ml-2">{renderMenuTree(item.children, level + 1)}</div>}
            </div>
        );
    });

    // Delete
    const handleDeleteClient = (client) => {
        setConfirmDialog({
            title: 'Delete Client',
            message: `Delete "${client.name}"? This permanently removes ALL data — leads, campaigns, contacts, team members. This cannot be undone.`,
            confirmLabel: 'Delete Permanently',
            variant: 'danger',
            onConfirm: async () => {
                try {
                    await axios.delete(`/api/admin/clients/${client.id}`);
                    toast.success('Client deleted');
                    if (drawerClient?.id === client.id) closeDrawer();
                    fetchAll();
                } catch { toast.error('Failed to delete'); }
            }
        });
    };

    // Create
    const handleCreateClient = async () => {
        if (!createForm.name || !createForm.email || !createForm.password) {
            toast.error('Name, email and password are required');
            return;
        }
        setCreating(true);
        try {
            await axios.post('/api/admin/clients', createForm);
            toast.success('Client created! 🎉');
            setShowCreateModal(false);
            setCreateForm(emptyCreate);
            fetchAll();
        } catch (e) {
            const msg = e.response?.data?.message || e.response?.data?.error || e.response?.data?.errors?.[0]?.msg || 'Failed to create client';
            toast.error(msg, { duration: 6000 });
        } finally {
            setCreating(false);
        }
    };

    const filtered = clients.filter(c => {
        const matchSearch = !search || c.name?.toLowerCase().includes(search.toLowerCase()) || c.email?.toLowerCase().includes(search.toLowerCase());
        const matchStatus = filterStatus === 'all' || c.status === filterStatus;
        return matchSearch && matchStatus;
    });

    const stats = {
        total: clients.length,
        active: clients.filter(c => c.status === 'active').length,
        withPlan: clients.filter(c => c.plan).length,
        trial: clients.filter(c => c.subscription?.status === 'trial').length,
    };

    const router = useRouter();

    return (
        <Layout>
            <Head><title>Clients — Admin | RealNext</title></Head>

            <div className="flex h-full relative bg-white min-h-screen">
                {/* Main */}
                <div className={`flex-1 min-w-0 transition-all duration-300 ${drawerClient ? 'mr-[440px]' : ''}`}>
                    <div className="space-y-8 container-custom pb-12">

                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-100 pb-8">
                            <div>
                                <div className="flex items-center gap-3 mb-2">
                                    <span className="px-2 py-0.5 bg-blue-600 text-[10px] font-bold text-white uppercase tracking-widest">TENANTS</span>
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Global Registry</span>
                                </div>
                                <h1 className="text-4xl font-bold text-slate-900 tracking-tighter uppercase flex items-center gap-4">
                                    Client Nexus
                                    <Building2 className="h-8 w-8 text-blue-600" />
                                </h1>
                                <p className="text-xs font-bold text-slate-400 mt-2 uppercase tracking-widest">
                                    Global workspace orchestration and telemetry
                                </p>
                            </div>
                            <div className="flex items-center gap-3">
                                <button onClick={fetchAll} className="p-2.5 bg-white border border-slate-200 rounded-none text-slate-400 hover:text-blue-600 hover:border-blue-500 transition-all shadow-sm active:scale-95">
                                    <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                                </button>
                                <Button onClick={() => setShowCreateModal(true)} className="text-white font-bold px-6 py-2.5 rounded-none bg-blue-600 hover:bg-blue-700 transition-all shadow-md active:scale-95 uppercase text-[10px] tracking-widest">
                                    <Plus className="h-4 w-4 mr-2" />
                                    Provision Cluster
                                </Button>
                            </div>
                        </div>

                        {/* Stats */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {[
                                { label: 'TOTAL INSTANCES', value: stats.total, icon: Building2, color: 'text-blue-600', bg: 'bg-blue-50' },
                                { label: 'ACTIVE NODES', value: stats.active, icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                                { label: 'REVENUE STREAMS', value: stats.withPlan, icon: CreditCard, color: 'text-violet-600', bg: 'bg-violet-50' },
                                { label: 'TRIAL PHASES', value: stats.trial, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
                            ].map(s => (
                                <div key={s.label} className="bg-white border border-slate-200 shadow-sm rounded-none p-6 flex items-center gap-4 group hover:border-blue-400 transition-all">
                                    <div className={`${s.bg} p-3 rounded-none transition-transform group-hover:scale-110 border border-transparent group-hover:border-blue-200`}><s.icon className={`w-5 h-5 ${s.color}`} /></div>
                                    <div>
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{s.label}</p>
                                        <p className="text-2xl font-bold text-slate-900 tracking-tight leading-none">{s.value}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="flex gap-4">
                            <div className="relative flex-1">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input type="text" placeholder="Filter instances by name, email or ID…" value={search} onChange={e => setSearch(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-none text-slate-900 text-sm placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white transition-all shadow-inner" />
                            </div>
                            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
                                className="px-4 py-2 bg-white border border-slate-200 rounded-none text-xs font-bold uppercase tracking-wider text-slate-600 focus:outline-none focus:border-blue-500 shadow-sm transition-all cursor-pointer">
                                <option value="all">ALL DEPLOYMENTS</option>
                                <option value="active">ONLINE</option>
                                <option value="inactive">OFFLINE</option>
                            </select>
                        </div>

                        {/* Client Cards */}
                        {loading ? (
                            <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary" /></div>
                        ) : filtered.length === 0 ? (
                            <div className="bg-slate-50 border border-slate-200 border-dashed rounded-none py-20 flex flex-col items-center">
                                <Building2 className="w-16 h-16 text-slate-200 mb-4" />
                                <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">{search ? 'No telemetry data matches your query' : 'No active instances detected'}</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                                {filtered.map(client => (
                                    <ClientCard
                                        key={client.id}
                                        client={client}
                                        isSelected={drawerClient?.id === client.id}
                                        onOpen={(tab) => openDrawer(client, tab)}
                                        onToggleStatus={(v) => toggleClientStatus(client, v)}
                                        onDelete={() => handleDeleteClient(client)}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Side Drawer */}
                {drawerClient && (
                    <div className="fixed top-0 right-0 h-screen w-[440px] bg-card border-l border-border flex flex-col z-30 shadow-2xl transition-transform duration-300">
                        {/* Drawer Header */}
                        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-200 bg-slate-50/50">
                            <div className="flex items-center gap-4 min-w-0">
                                <Avatar name={drawerClient.name} size="md" />
                                <div className="min-w-0">
                                    <h2 className="text-sm font-bold text-slate-900 truncate uppercase tracking-tight">{drawerClient.name}</h2>
                                    <p className="text-[10px] font-bold text-slate-400 truncate uppercase tracking-wider">{drawerClient.email}</p>
                                </div>
                            </div>
                            <button onClick={closeDrawer} className="p-2 rounded-sm text-slate-400 hover:text-slate-900 hover:bg-slate-200 transition-all">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Tabs */}
                        <div className="flex border-b border-border px-4">
                            {[
                                { id: 'overview', label: 'Overview', icon: '📋' },
                                { id: 'features', label: 'Features', icon: '⚙️' },
                                { id: 'menus', label: 'Menus', icon: '📌' },
                                { id: 'subscription', label: 'Plan', icon: '💳' },
                            ].map(tab => (
                                <button key={tab.id} onClick={() => setDrawerTab(tab.id)}
                                    className={`flex items-center gap-1.5 px-3 py-4 text-[11px] font-medium border-b-2 transition-all whitespace-nowrap uppercase tracking-wider ${drawerTab === tab.id ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
                                    <span>{tab.icon}</span>{tab.label}
                                </button>
                            ))}
                        </div>

                        {/* Tab Content */}
                        <div className="flex-1 overflow-y-auto">

                            {/* OVERVIEW TAB */}
                            {drawerTab === 'overview' && (
                                <div className="px-6 py-6 space-y-6">
                                    {/* Status toggle */}
                                    {/* Status toggle */}
                                    <div className="flex items-center justify-between p-5 bg-slate-50 border border-slate-200 rounded-none">
                                        <div>
                                            <p className="text-xs font-bold text-slate-900 uppercase tracking-tight">Deployment status</p>
                                            <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-wider font-medium">Control cloud environment availability</p>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <StatusBadge status={drawerClient.status} />
                                            <Toggle checked={drawerClient.status === 'active'} onCheckedChange={(v) => toggleClientStatus(drawerClient, v)} />
                                        </div>
                                    </div>

                                    {/* Info grid */}
                                    <div className="grid grid-cols-2 gap-4">
                                        {[
                                            { label: 'Primary email', value: drawerClient.email, icon: Mail },
                                            { label: 'Comms link', value: drawerClient.phone || '—', icon: Phone },
                                            { label: 'Current SKU', value: drawerClient.plan?.name || 'Unassigned', icon: CreditCard },
                                            { label: 'Runtime status', value: drawerClient.subscription?.status || '—', icon: Activity },
                                            { label: 'Deployment init', value: drawerClient.created_at ? new Date(drawerClient.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—', icon: CheckCircle },
                                            { label: 'Heartbeat (Last)', value: timeAgo(drawerClient.last_login_at), icon: Clock },
                                        ].map(({ label, value, icon: Icon }) => (
                                            <div key={label} className="bg-white border border-slate-100 rounded-none p-4 shadow-sm">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <Icon className="w-4 h-4 text-blue-500" />
                                                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none">{label}</span>
                                                </div>
                                                <p className="text-sm font-bold text-slate-900 truncate tracking-tight">{value}</p>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Quick actions */}
                                    <div className="space-y-3">
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Configuration Directives</p>
                                        <div className="space-y-2">
                                            <button onClick={() => setDrawerTab('features')} className="w-full flex items-center justify-between p-4 bg-white border border-slate-200 rounded-none hover:border-blue-500 hover:shadow-md transition-all group">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-10 h-10 rounded-sm bg-blue-50 flex items-center justify-center text-blue-600 transition-transform group-hover:scale-110"><Cpu className="w-5 h-5" /></div>
                                                    <div className="text-left">
                                                        <p className="text-xs font-bold text-slate-900 uppercase">Module access registry</p>
                                                        <p className="text-[10px] text-slate-500 font-medium">Provision/Deprovision system modules</p>
                                                    </div>
                                                </div>
                                                <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
                                            </button>
                                            <button onClick={() => setDrawerTab('menus')} className="w-full flex items-center justify-between p-4 bg-white border border-slate-200 rounded-none hover:border-blue-500 hover:shadow-md transition-all group">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-10 h-10 rounded-sm bg-blue-50 flex items-center justify-center text-blue-600 transition-transform group-hover:scale-110"><List className="w-5 h-5" /></div>
                                                    <div className="text-left">
                                                        <p className="text-xs font-bold text-slate-900 uppercase">UI Navigation Schema</p>
                                                        <p className="text-[10px] text-slate-500 font-medium">Configure individual menu node visibility</p>
                                                    </div>
                                                </div>
                                                <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
                                            </button>
                                            <button onClick={() => setDrawerTab('subscription')} className="w-full flex items-center justify-between p-4 bg-white border border-slate-100 rounded-none hover:border-blue-500 hover:shadow-md transition-all group">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-10 h-10 rounded-sm bg-blue-50 flex items-center justify-center text-blue-600 transition-transform group-hover:scale-110"><CreditCard className="w-5 h-5" /></div>
                                                    <div className="text-left">
                                                        <p className="text-xs font-bold text-slate-900 uppercase">Plan reconciliation</p>
                                                        <p className="text-[10px] text-slate-500 font-medium">Current SKU: {drawerClient.plan?.name || 'Unassigned'}</p>
                                                    </div>
                                                </div>
                                                <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* FEATURES TAB */}
                            {drawerTab === 'features' && (
                                <div className="relative px-6 py-6 space-y-6">
                                    {/* Disabled overlay when client is inactive */}
                                    {drawerClient.status !== 'active' && (
                                        <div className="absolute inset-0 z-10 bg-background/60 backdrop-blur-sm flex flex-col items-center justify-center rounded-xl">
                                            <span className="text-3xl mb-3">🔒</span>
                                            <p className="text-sm font-semibold text-foreground">Client is inactive</p>
                                            <p className="text-xs text-muted-foreground mt-1 text-center px-6">Activate the client first to manage module access</p>
                                        </div>
                                    )}
                                    <div>
                                        <p className="text-sm font-semibold text-foreground mb-1">Module access</p>
                                        <p className="text-[11px] text-muted-foreground mb-4 font-medium uppercase tracking-wider">Control which product modules this client can access</p>
                                        <div className="space-y-3">
                                            {FEATURES.map(f => {
                                                const enabled = clientFeatures[f.code] !== false;
                                                return (
                                                    <div key={f.code} className={`flex items-center justify-between p-4 rounded-xl border transition-all ${enabled ? FEATURE_COLORS[f.color] : 'bg-muted/10 border-border/50'}`}>
                                                        <div className="flex items-start gap-3">
                                                            <span className="text-xl">{f.icon}</span>
                                                            <div>
                                                                <p className={`text-sm font-semibold ${enabled ? 'text-foreground' : 'text-muted-foreground'}`}>{f.label}</p>
                                                                <p className="text-xs text-muted-foreground mt-0.5">{f.desc}</p>
                                                            </div>
                                                        </div>
                                                        <Toggle checked={enabled} onCheckedChange={v => {
                                                            setClientFeatures(p => ({ ...p, [f.code]: v }));
                                                            toggleMenuAccess(f.code, v); // Sync menu access with feature
                                                        }} />
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                    <button onClick={saveFeatures} disabled={saving || drawerClient.status !== 'active'}
                                        className="w-full py-2.5 bg-primary hover:bg-primary/90 text-white rounded-xl font-semibold text-sm transition-all shadow-sm active:scale-[0.98] disabled:opacity-50">
                                        {saving ? 'Saving…' : 'Save features'}
                                    </button>
                                </div>
                            )}

                            {/* MENUS TAB */}
                            {drawerTab === 'menus' && (
                                <div className="relative px-6 py-6 space-y-6">
                                    {/* Disabled overlay when client is inactive */}
                                    {drawerClient.status !== 'active' && (
                                        <div className="absolute inset-0 z-10 bg-background/60 backdrop-blur-sm flex flex-col items-center justify-center rounded-xl">
                                            <span className="text-3xl mb-3">🔒</span>
                                            <p className="text-sm font-semibold text-foreground">Client is inactive</p>
                                            <p className="text-xs text-muted-foreground mt-1 text-center px-6">Activate the client first to manage menu access</p>
                                        </div>
                                    )}
                                    <div>
                                        <p className="text-sm font-semibold text-foreground mb-1">Menu visibility</p>
                                        <p className="text-[11px] text-muted-foreground mb-4 font-medium uppercase tracking-wider">Check/uncheck items to show or hide them for this client</p>
                                        <div className="space-y-1 bg-muted/10 p-2 rounded-xl border border-border/50">{renderMenuTree(USER_NAVIGATION)}</div>
                                    </div>
                                    <button onClick={saveMenuAccess} disabled={saving || drawerClient.status !== 'active'}
                                        className="w-full py-2.5 bg-primary hover:bg-primary/90 text-white rounded-xl font-semibold text-sm transition-all shadow-sm active:scale-[0.98] disabled:opacity-50">
                                        {saving ? 'Saving…' : 'Save menu access'}
                                    </button>
                                </div>
                            )}

                            {/* SUBSCRIPTION TAB */}
                            {drawerTab === 'subscription' && (
                                <div className="px-6 py-6 space-y-6">
                                    <div>
                                        <p className="text-sm font-semibold text-foreground mb-2">Current subscription</p>
                                        {drawerClient.plan ? (
                                            <div className="p-4 bg-primary/5 border border-primary/20 rounded-xl">
                                                <p className="text-sm font-semibold text-primary">{drawerClient.plan.name}</p>
                                                <p className="text-[11px] text-muted-foreground mt-1 font-medium uppercase tracking-wider">Status: {drawerClient.subscription?.status || 'unknown'}</p>
                                                {drawerClient.plan.price_monthly && (
                                                    <p className="text-xs text-foreground font-medium mt-2">₹{drawerClient.plan.price_monthly}/month</p>
                                                )}
                                            </div>
                                        ) : (
                                            <div className="p-4 bg-muted/10 border border-border rounded-xl text-center">
                                                <p className="text-sm text-muted-foreground font-medium">No plan assigned yet</p>
                                            </div>
                                        )}
                                    </div>

                                    <div>
                                        <p className="text-sm font-semibold text-foreground mb-3">{drawerClient.plan ? 'Change plan' : 'Assign plan'}</p>
                                        <div className="space-y-2">
                                            {plans.map(plan => (
                                                <label key={plan.id} className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${selectedPlanId === plan.id ? 'bg-primary/5 border-primary/40' : 'bg-card border-border hover:border-primary/20'}`}>
                                                    <div className="flex items-center gap-3">
                                                        <input type="radio" name="plan" value={plan.id} checked={selectedPlanId === plan.id} onChange={() => setSelectedPlanId(plan.id)} className="accent-primary" />
                                                        <div>
                                                            <p className="text-sm font-semibold text-foreground">{plan.name}</p>
                                                            {plan.price_monthly && <p className="text-xs text-muted-foreground">₹{plan.price_monthly}/month</p>}
                                                        </div>
                                                    </div>
                                                    {drawerClient.plan?.id === plan.id && (
                                                        <span className="text-[10px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-100 px-2 py-0.5 rounded-full uppercase tracking-wider">Current</span>
                                                    )}
                                                </label>
                                            ))}
                                        </div>
                                        <button onClick={handleAssignSubscription} disabled={saving || !selectedPlanId}
                                            className="w-full mt-6 py-2.5 bg-primary hover:bg-primary/90 text-white rounded-xl font-semibold text-sm shadow-sm transition-all active:scale-[0.98] disabled:opacity-40">
                                            {saving ? 'Assigning…' : 'Confirm & assign plan'}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Delete footer */}
                        <div className="px-6 py-6 border-t border-border bg-muted/5 mt-auto">
                            <button onClick={() => handleDeleteClient(drawerClient)}
                                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 transition-all text-[11px] font-semibold uppercase tracking-wider">
                                <TrashIcon className="w-4 h-4" />
                                Delete client & all data
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Create Client Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white border border-slate-200 rounded-sm shadow-xl w-full max-w-md max-h-[90vh] flex flex-col overflow-hidden">
                        <div className="flex justify-between items-center px-6 py-4 border-b border-slate-200 bg-slate-50">
                            <div>
                                <h2 className="text-lg font-semibold text-slate-900">Create new client</h2>
                                <p className="text-xs text-slate-500 mt-1">Set up a new client workspace</p>
                            </div>
                            <button onClick={() => { setShowCreateModal(false); setCreateForm(emptyCreate); }}
                                className="p-2 rounded hover:bg-slate-200 text-slate-500 transition-colors">
                                <XMarkIcon className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto px-8 py-8 space-y-6 text-foreground">
                            <div className="grid grid-cols-2 gap-6">
                                <div className="col-span-2">
                                    <label className="block text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-2">Company name</label>
                                    <input type="text" className={inputCls()} placeholder="Acme Realty Ltd." value={createForm.company_name}
                                        onChange={e => setCreateForm({ ...createForm, company_name: e.target.value })} />
                                </div>
                                <div className="col-span-2">
                                    <label className="block text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-2">Admin full name *</label>
                                    <input type="text" className={inputCls()} placeholder="John Doe" required value={createForm.name}
                                        onChange={e => setCreateForm({ ...createForm, name: e.target.value })} />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-2">Email *</label>
                                    <input type="email" className={inputCls()} placeholder="john@company.com" required value={createForm.email}
                                        onChange={e => setCreateForm({ ...createForm, email: e.target.value })} />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-2">Phone</label>
                                    <input type="tel" className={inputCls()} placeholder="+91 98765 43210" value={createForm.phone}
                                        onChange={e => setCreateForm({ ...createForm, phone: e.target.value })} />
                                </div>
                                <div className="col-span-2">
                                    <label className="block text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-2">Password *</label>
                                    <input type="password" className={inputCls()} placeholder="Min. 8 characters" required minLength={8} value={createForm.password}
                                        onChange={e => setCreateForm({ ...createForm, password: e.target.value })} />
                                    <p className="text-[10px] text-muted-foreground mt-2 font-medium">Client will use this to log in</p>
                                </div>
                            </div>
                            <div className="flex gap-3 pt-4">
                                <button onClick={() => { setShowCreateModal(false); setCreateForm(emptyCreate); }}
                                    className="flex-1 py-2.5 rounded-xl border border-border text-muted-foreground hover:text-foreground transition-all text-sm font-semibold">
                                    Cancel
                                </button>
                                <Button onClick={handleCreateClient} className="flex-1 text-white font-semibold" disabled={creating}>
                                    {creating ? 'Creating…' : 'Create client'}
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <ConfirmDialog config={confirmDialog} onClose={() => setConfirmDialog(null)} />
        </Layout>
    );
}

function ClientCard({ client, isSelected, onOpen, onToggleStatus, onDelete }) {
    const features = client.settings?.features || {};
    const enabledFeatures = Object.entries(features).filter(([, v]) => v !== false).map(([k]) => k);

    return (
        <div
            onClick={() => onOpen('overview')}
            className={`group relative bg-white border p-6 cursor-pointer transition-all hover:shadow-lg rounded-none ${isSelected ? 'border-blue-600 shadow-md ring-1 ring-blue-600/10' : 'border-slate-200'}`}
        >
            {/* Header */}
            <div className="flex items-start justify-between mb-6">
                <div className="flex items-center gap-4 min-w-0">
                    <Avatar name={client.name} />
                    <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 uppercase tracking-tight truncate">{client.name}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest truncate flex items-center gap-1.5 mt-1">
                            <Mail className="w-3 h-3 shrink-0" />{client.email}
                        </p>
                    </div>
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" onClick={e => e.stopPropagation()}>
                    <button onClick={() => onOpen('features')} className="p-2 rounded-sm text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors" title="Features">
                        <Cpu className="w-4 h-4" />
                    </button>
                    <button onClick={() => onOpen('menus')} className="p-2 rounded-sm text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors" title="Menus">
                        <List className="w-4 h-4" />
                    </button>
                    <button onClick={onDelete} className="p-2 rounded-sm text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors" title="Delete">
                        <Trash2 className="w-4 h-4" />
                    </button>
                </div>
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-2 gap-x-6 gap-y-4 mb-6 pt-4 border-t border-slate-50">
                <div className="flex flex-col gap-1">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Plan Config</span>
                    <PlanBadge client={client} />
                </div>
                <div className="flex flex-col gap-1 items-end" onClick={e => e.stopPropagation()}>
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Runtime</span>
                    <div className="flex items-center gap-2">
                        <Toggle checked={client.status === 'active'} onCheckedChange={onToggleStatus} />
                        <StatusBadge status={client.status} />
                    </div>
                </div>
                <div className="flex flex-col gap-1">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Init Date</span>
                    <span className="text-xs text-slate-900 font-bold uppercase tracking-tight">{client.created_at ? new Date(client.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '—'}</span>
                </div>
                <div className="flex flex-col gap-1 items-end">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Telemetry</span>
                    <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                        Details <ChevronRight className="w-3 h-3" />
                    </span>
                </div>
            </div>

            {/* Features Registry */}
            {enabledFeatures.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-4 border-t border-slate-100">
                    {enabledFeatures.map(f => {
                        const feat = FEATURES.find(x => x.code === f);
                        return feat ? (
                            <span key={f} className="text-[9px] font-bold uppercase tracking-widest px-2 py-1 rounded-sm bg-slate-50 text-slate-500 border border-slate-200">
                                {feat.label.split('—')[0].trim()}
                            </span>
                        ) : null;
                    })}
                </div>
            )}
        </div>
    );
}

