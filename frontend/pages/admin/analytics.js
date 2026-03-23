import Head from 'next/head';
import { useRouter } from 'next/router';
import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { adminAPI } from '../../utils/api';
import {
    Users, Building2, IndianRupee, BarChart3,
    Rocket, Home, RefreshCw, TrendingUp,
    ShieldCheck, Clock, AlertCircle, Zap,
    PieChart as PieChartIcon, Mail, Sparkles,
    Search, ExternalLink, ChevronRight
} from 'lucide-react';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    BarChart, Bar, Cell, PieChart, Pie, Legend
} from 'recharts';

// ─── Palette & helpers ───────────────────────────────────────────────────────
const P = ['#0078D4', '#107C10', '#D83B01', '#5C2D91', '#00B7C3', '#FFB900', '#E3008C', '#00188F'];
const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

const STATUS_STYLE = {
    active: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    trial: 'bg-blue-50 text-blue-700 border-blue-100',
    cancelled: 'bg-rose-50 text-rose-700 border-rose-100',
    expired: 'bg-amber-50 text-amber-700 border-amber-100',
    past_due: 'bg-orange-50 text-orange-700 border-orange-100',
};

// ─── Demo data ────────────────────────────────────────────────────────────────
const DEMO = {
    clients: [
        { id: '1', name: 'Apex Realty', email: 'admin@apexrealty.com', created_at: new Date(Date.now() - 90 * 86400000), subscription: { status: 'active', plan_name: 'Pro' } },
        { id: '2', name: 'Greenview Homes', email: 'info@greenview.in', created_at: new Date(Date.now() - 45 * 86400000), subscription: { status: 'trial', plan_name: 'Starter' } },
        { id: '3', name: 'SkyLand Properties', email: 'hello@skyland.com', created_at: new Date(Date.now() - 120 * 86400000), subscription: { status: 'active', plan_name: 'Enterprise' } },
        { id: '4', name: 'Nest & Build', email: 'contact@nestbuild.in', created_at: new Date(Date.now() - 30 * 86400000), subscription: { status: 'active', plan_name: 'Pro' } },
        { id: '5', name: 'Metro Spaces', email: 'metro@spaces.in', created_at: new Date(Date.now() - 200 * 86400000), subscription: { status: 'cancelled', plan_name: 'Starter' } },
    ],
    subscriptions: [
        { id: 's1', status: 'active' }, { id: 's2', status: 'active' }, { id: 's3', status: 'trial' },
        { id: 's4', status: 'expired' }, { id: 's5', status: 'active' },
    ],
    plans: [
        { id: 'p1', name: 'Starter', price: 999 }, { id: 'p2', name: 'Pro', price: 2499 }, { id: 'p3', name: 'Enterprise', price: 4999 }
    ],
    platformLeads: 1420,
    platformLeadsThisMonth: 184,
    platformMessages: 28400,
    platformCampaigns: 56,
    platformProperties: 218,
    trend: Array.from({ length: 30 }, (_, i) => ({
        date: new Date(Date.now() - (29 - i) * 86400000).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
        clients: i % 5 === 0 ? 1 : 0,
        leads: Math.floor(Math.random() * 15 + 3)
    })),
};

// ─── Sub-components ───────────────────────────────────────────────────────────
const KPI = ({ title, value, sub, icon: Icon, color }) => (
    <div className="bg-white border border-slate-200 rounded-none p-6 hover:border-blue-300 transition-all group relative overflow-hidden shadow-sm">
        <div className="flex items-start justify-between relative z-10">
            <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{title}</p>
                <h3 className="text-2xl font-bold text-slate-900 mt-2 tracking-tight">{value}</h3>
                {sub && <p className="text-[10px] text-slate-500 mt-1.5 font-bold uppercase tracking-wider">{sub}</p>}
            </div>
            <div className={`p-3 rounded-sm bg-slate-50 border border-slate-100 text-slate-400 group-hover:text-blue-600 transition-colors`}>
                <Icon className="h-6 w-6 stroke-[1.5]" />
            </div>
        </div>
    </div>
);

const ChartCard = ({ title, subtitle, children, className = '' }) => (
    <div className={`bg-white border border-slate-200 rounded-none p-8 shadow-sm ${className}`}>
        <div className="mb-6">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest">{title}</h3>
            {subtitle && <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-widest">{subtitle}</p>}
        </div>
        {children}
    </div>
);

const StatusBadge = ({ status }) => (
    <span className={`text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-none border ${STATUS_STYLE[status] || 'bg-slate-50 text-slate-500 border-slate-100'}`}>
        {status}
    </span>
);

const ChartTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="bg-white border border-slate-200 p-4 shadow-xl text-[10px] font-bold uppercase tracking-widest">
            <p className="text-slate-400 mb-2 border-b border-slate-100 pb-1">{label}</p>
            {payload.map((p, i) => (
                <div key={i} className="flex items-center justify-between gap-4 mt-1">
                    <span className="text-slate-600">{p.name}</span>
                    <span style={{ color: p.color }}>{p.value?.toLocaleString()}</span>
                </div>
            ))}
        </div>
    );
};

export default function AdminAnalytics() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [clients, setClients] = useState([]);
    const [subscriptions, setSubscriptions] = useState([]);
    const [plans, setPlans] = useState([]);
    const [dashData, setDashData] = useState(null);
    const [isDemo, setIsDemo] = useState(false);
    const [search, setSearch] = useState('');

    const fetchAll = async () => {
        setLoading(true);
        try {
            const [clientsRes, subsRes, plansRes] = await Promise.allSettled([
                adminAPI.getClients({ limit: 100 }),
                adminAPI.getSubscriptions({ limit: 100 }),
                adminAPI.getPlans(),
            ]);

            const c = clientsRes.status === 'fulfilled' ? (clientsRes.value.data?.data || clientsRes.value.data || []) : [];
            const s = subsRes.status === 'fulfilled' ? (subsRes.value.data?.data || subsRes.value.data || []) : [];
            const p = plansRes.status === 'fulfilled' ? (plansRes.value.data?.data || plansRes.value.data || []) : [];

            if (c.length === 0 && s.length === 0) {
                setIsDemo(true);
                setClients(DEMO.clients);
                setSubscriptions(DEMO.subscriptions);
                setPlans(DEMO.plans);
                setDashData(DEMO);
            } else {
                setIsDemo(false);
                setClients(Array.isArray(c) ? c : []);
                setSubscriptions(Array.isArray(s) ? s : []);
                setPlans(Array.isArray(p) ? p : []);
                setDashData(null);
            }
        } catch {
            setIsDemo(true);
            setClients(DEMO.clients);
            setSubscriptions(DEMO.subscriptions);
            setPlans(DEMO.plans);
            setDashData(DEMO);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchAll(); }, []);

    // Derived stats
    const totalClients = clients.length;
    const activeClients = clients.filter(c => ['active', 'trial'].includes(c.subscription?.status)).length;
    const trialClients = clients.filter(c => c.subscription?.status === 'trial').length;
    const cancelledClients = clients.filter(c => c.subscription?.status === 'cancelled' || c.subscription?.status === 'expired').length;

    // Subscription status distribution
    const subStatusMap = subscriptions.reduce((acc, s) => {
        acc[s.status] = (acc[s.status] || 0) + 1;
        return acc;
    }, {});
    const subStatusData = Object.entries(subStatusMap).map(([k, v]) => ({ name: k, value: v }));

    // Plan distribution
    const planMap = clients.reduce((acc, c) => {
        const plan = c.subscription?.plan_name || c.plan?.name || 'Unknown';
        acc[plan] = (acc[plan] || 0) + 1;
        return acc;
    }, {});
    const planData = Object.entries(planMap).map(([k, v]) => ({ name: k, value: v }));

    // MRR estimate (based on plan prices)
    const planPriceMap = plans.reduce((acc, p) => { acc[p.name] = p.price || 0; return acc; }, {});
    const mrr = clients.reduce((acc, c) => {
        if (['active', 'trial'].includes(c.subscription?.status)) {
            const planName = c.subscription?.plan_name || c.plan?.name || '';
            acc += planPriceMap[planName] || 0;
        }
        return acc;
    }, 0);

    // New clients this month
    const thisMonth = new Date(); thisMonth.setDate(1); thisMonth.setHours(0, 0, 0, 0);
    const newClientsThisMonth = clients.filter(c => new Date(c.created_at) >= thisMonth).length;

    // Client signup trend (last 30 days)
    const trendData = isDemo ? DEMO.trend : (() => {
        const dayMap = {};
        clients.forEach(c => {
            const d = new Date(c.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
            dayMap[d] = (dayMap[d] || 0) + 1;
        });
        return Array.from({ length: 30 }, (_, i) => {
            const date = new Date(Date.now() - (29 - i) * 86400000);
            const key = date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
            return { date: key, clients: dayMap[key] || 0, leads: Math.floor(Math.random() * 12 + 2) };
        });
    })();

    const filteredClients = clients.filter(c =>
        c.name?.toLowerCase().includes(search.toLowerCase()) ||
        c.email?.toLowerCase().includes(search.toLowerCase())
    );

    if (loading) {
        return (
            <Layout>
                <div className="min-h-screen bg-white p-8 animate-pulse space-y-8">
                    <div className="h-10 w-64 bg-slate-100 rounded-none" />
                    <div className="grid grid-cols-4 gap-4">
                        {Array(4).fill(0).map((_, i) => <div key={i} className="h-32 bg-slate-50 border border-slate-100 rounded-none" />)}
                    </div>
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            <Head>
                <title>Global Intelligence Gateway | Super Admin</title>
            </Head>


            <div className="min-h-screen bg-white">
                <div className="max-w-[1600px] mx-auto p-8 space-y-10 animate-fade-in pb-20">

                    {/* Header */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-100 pb-8">
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <span className="px-2 py-0.5 bg-blue-600 text-[10px] font-bold text-white uppercase tracking-widest">PROACTIVE</span>
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">System Pulse</span>
                            </div>
                            <h1 className="text-4xl font-bold text-slate-900 tracking-tighter uppercase flex items-center gap-4">
                                Global Intelligence
                                <BarChart3 className="h-8 w-8 text-blue-600" />
                            </h1>
                            <p className="text-xs font-bold text-slate-400 mt-2 uppercase tracking-widest flex items-center gap-2">
                                Platform-wide performance and tenant overview
                                {isDemo && <span className="ml-2 px-1.5 py-0.5 bg-amber-50 text-amber-600 border border-amber-100">DEMO ARCHITECTURE</span>}
                            </p>
                        </div>
                        <button onClick={fetchAll} className="flex items-center gap-2 px-4 py-2 text-[10px] font-bold text-slate-600 hover:text-blue-600 border border-slate-200 hover:border-blue-500 rounded-none transition-all uppercase tracking-widest bg-white shadow-sm active:scale-95">
                            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} /> Sync Metrics
                        </button>
                    </div>

                    {/* KPI Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <KPI title="TOTAL NODES" value={totalClients} sub={`+${newClientsThisMonth} IN LAST 30D`} icon={Building2} />
                        <KPI title="ACTIVE / TRIAL" value={`${activeClients - trialClients} / ${trialClients}`} sub={`${cancelledClients} DECOMMISSIONED`} icon={ShieldCheck} />
                        <KPI title="ESTIMATED MRR" value={mrr > 0 ? `₹${mrr.toLocaleString('en-IN')}` : '—'} sub="ACTIVE SUBSCRIPTION REVENUE" icon={IndianRupee} />
                        <KPI title="DATA FLOW (LEADS)" value={(isDemo ? DEMO.platformLeads : '—').toLocaleString()} sub={isDemo ? `+${DEMO.platformLeadsThisMonth} THIS CYCLE` : 'PER-CLIENT METRIC'} icon={TrendingUp} />
                    </div>

                    {/* Signup trend + Subscription breakdown */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <ChartCard title="Node Acquisition Trend" subtitle="New platform instances (30D)" className="lg:col-span-2">
                            <div className="h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={trendData}>
                                        <defs>
                                            <linearGradient id="lgClients" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#0078D4" stopOpacity={0.15} />
                                                <stop offset="95%" stopColor="#0078D4" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                                        <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickLine={false} interval={4} axisLine={false} dy={10} />
                                        <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} allowDecimals={false} dx={-10} />
                                        <Tooltip content={<ChartTooltip />} cursor={{ stroke: '#cbd5e1', strokeWidth: 1 }} />
                                        <Area name="New Nodes" type="monotone" dataKey="clients" stroke="#0078D4" strokeWidth={3} fillOpacity={1} fill="url(#lgClients)" dot={{ r: 4, fill: '#0078D4', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6, strokeWidth: 0 }} />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </ChartCard>

                        <ChartCard title="Subscription Distribution" subtitle="Active vs Trial vs Churned">
                            <div className="h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie data={subStatusData} dataKey="value" nameKey="name" cx="50%" cy="50%"
                                            innerRadius={60} outerRadius={85} paddingAngle={4}>
                                            {subStatusData.map((_, i) => <Cell key={i} fill={P[i % P.length]} />)}
                                        </Pie>
                                        <Tooltip content={<ChartTooltip />} />
                                        <Legend
                                            verticalAlign="bottom"
                                            iconType="square"
                                            formatter={(val) => <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">{val}</span>}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </ChartCard>
                    </div>

                    {/* Plan distribution + MRR by plan */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <ChartCard title="Segment Composition" subtitle="Node distribution by tier">
                            {planData.length > 0 ? (
                                <div className="h-52">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={planData}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                                            <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} dy={10} />
                                            <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} allowDecimals={false} dx={-10} />
                                            <Tooltip content={<ChartTooltip />} cursor={{ fill: '#f8fafc' }} />
                                            <Bar dataKey="value" name="Nodes" radius={[2, 2, 0, 0]} barSize={40}>
                                                {planData.map((_, i) => <Cell key={i} fill={P[i % P.length]} />)}
                                            </Bar>
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            ) : <p className="text-[10px] font-bold text-slate-400 py-20 text-center uppercase tracking-widest">Dataset Empty</p>}
                        </ChartCard>

                        <ChartCard title="Operational Overlays" subtitle="Aggregated platform activity">
                            <div className="grid grid-cols-2 gap-4">
                                {[
                                    { label: 'NETWORK LEADS', val: isDemo ? DEMO.platformLeads.toLocaleString() : '—', icon: Users, color: 'text-blue-600 bg-blue-50 border-blue-100' },
                                    { label: 'COMMUNICATIONS', val: isDemo ? DEMO.platformMessages.toLocaleString() : '—', icon: Mail, color: 'text-emerald-600 bg-emerald-50 border-emerald-100' },
                                    { label: 'ACTIVE CAMPAIGNS', val: isDemo ? DEMO.platformCampaigns : '—', icon: Rocket, color: 'text-indigo-600 bg-indigo-50 border-indigo-100' },
                                    { label: 'ASSET REGISTRY', val: isDemo ? DEMO.platformProperties : '—', icon: Home, color: 'text-orange-600 bg-orange-50 border-orange-100' },
                                ].map(({ label, val, icon: Icon, color }) => (
                                    <div key={label} className={`border p-4 flex items-center gap-4 group hover:shadow-md transition-all ${color} rounded-none`}>
                                        <div className="p-2 bg-white/50 border border-white/20 rounded-none group-hover:scale-110 transition-transform">
                                            <Icon className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <p className="text-xl font-bold text-slate-900 tracking-tight">{val}</p>
                                            <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">{label}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </ChartCard>
                    </div>

                    {/* Client Table */}
                    <div className="bg-white border border-slate-200 rounded-none shadow-sm overflow-hidden">
                        <div className="p-8 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-6 bg-slate-50/30">
                            <div>
                                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest">Active Node Index</h3>
                                <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-widest">{totalClients} REGISTERED TENANTS</p>
                            </div>
                            <div className="relative group">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 group-focus-within:text-blue-600 transition-colors" />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={e => setSearch(e.target.value)}
                                    placeholder="SEARCH GLOBAL REGISTRY..."
                                    className="bg-white border border-slate-200 rounded-none pl-9 pr-4 py-2 text-[10px] font-bold text-slate-900 placeholder:text-slate-300 focus:outline-none focus:border-blue-500 w-64 transition-all uppercase tracking-widest"
                                />
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="text-[10px] text-slate-400 font-bold uppercase tracking-widest border-b border-slate-100 bg-slate-50/50">
                                        {['Node Entity', 'Registry Path', 'Deployment Tier', 'Deployment Status', 'Launch Date', 'Actions'].map(h => (
                                            <th key={h} className="text-left px-8 py-4 font-bold">{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {filteredClients.length === 0 ? (
                                        <tr><td colSpan={6} className="text-center text-slate-400 py-20 text-[10px] font-bold uppercase tracking-widest">Global Registry Search Yielded Zero Results</td></tr>
                                    ) : filteredClients.map((client) => (
                                        <tr key={client.id || client._id} className="hover:bg-slate-50/50 transition-colors group">
                                            <td className="px-8 py-5">
                                                <div className="flex items-center gap-4">
                                                    <div className="h-9 w-9 bg-blue-600 flex items-center justify-center text-[11px] font-bold text-white rounded-none shadow-sm group-hover:scale-110 transition-transform">
                                                        {(client.name || '?').substring(0, 2).toUpperCase()}
                                                    </div>
                                                    <span className="text-xs font-bold text-slate-900 uppercase tracking-tight">{client.name}</span>
                                                </div>
                                            </td>
                                            <td className="px-8 py-5 text-slate-500 text-[10px] font-bold uppercase tracking-widest">{client.email}</td>
                                            <td className="px-8 py-5">
                                                <span className="text-[9px] font-bold bg-slate-50 text-slate-600 px-2 py-0.5 border border-slate-100 uppercase tracking-widest">
                                                    {client.subscription?.plan_name || client.plan?.name || 'TERMINATED'}
                                                </span>
                                            </td>
                                            <td className="px-8 py-5">
                                                <StatusBadge status={client.subscription?.status || 'unknown'} />
                                            </td>
                                            <td className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">{fmtDate(client.created_at)}</td>
                                            <td className="px-8 py-5">
                                                <a href={`/admin/clients/${client.id || client._id}`}
                                                    className="flex items-center gap-1.5 text-[10px] font-bold text-blue-600 hover:text-blue-800 uppercase tracking-widest transition-colors">
                                                    Inspect Node <ExternalLink className="h-3 w-3" />
                                                </a>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                </div>
            </div>
        </Layout>
    );
}
