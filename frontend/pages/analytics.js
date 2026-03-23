import { useState, useEffect, useMemo, useCallback } from 'react';
import Link from 'next/link';
import Layout from '../components/Layout';
import { useAuth } from '../contexts/AuthContext';
import { analyticsAPI } from '../utils/api';
import {
    ChartBarIcon, ChatBubbleLeftRightIcon, UserGroupIcon, CurrencyRupeeIcon,
    ArrowTrendingUpIcon, ArrowTrendingDownIcon, EnvelopeIcon, ArrowPathIcon,
    HomeModernIcon, LockClosedIcon, SparklesIcon, RocketLaunchIcon,
    ClockIcon, FunnelIcon, BoltIcon, CheckCircleIcon, XCircleIcon,
    PresentationChartBarIcon
} from '@heroicons/react/24/outline';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    BarChart, Bar, Cell, PieChart, Pie, Legend,
    FunnelChart, Funnel, LabelList
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';

// ─── Demo data for graceful fallback ──────────────────────────────────────────
const DEMO = {
    period_days: 30,
    leads: {
        total: 284, new_in_period: 47, growth_pct: 17,
        by_stage: [
            { _id: 'Screening', count: 110 }, { _id: 'Sourcing', count: 86 },
            { _id: 'Walk-in', count: 55 }, { _id: 'Closure', count: 33 }
        ],
        by_source: [
            { _id: 'Facebook Ads', count: 120 }, { _id: 'Google Ads', count: 62 },
            { _id: 'Referral', count: 44 }, { _id: 'Walk-in', count: 30 },
            { _id: 'WhatsApp', count: 18 }, { _id: 'Website', count: 10 }
        ],
        by_status: [
            { _id: 'Hot', count: 48 }, { _id: 'Warm', count: 75 }, { _id: 'Cold', count: 60 },
            { _id: 'Qualified', count: 32 }, { _id: 'Not Responding', count: 40 },
            { _id: 'Uncontacted', count: 29 }
        ],
        trend: Array.from({ length: 30 }, (_, i) => ({
            date: new Date(Date.now() - (29 - i) * 86400000).toISOString().slice(0, 10),
            count: Math.floor(Math.random() * 8 + 1)
        }))
    },
    campaigns: {
        total: 12, active: 3, completed: 7, draft: 2,
        by_type: [
            { _id: 'broadcast', count: 7 }, { _id: 'automation', count: 3 }, { _id: 'triggered', count: 2 }
        ],
        messages: { sent: 5840, delivered: 5620, read: 3980, failed: 220, replied: 610 }
    },
    workflows: { active: 4 },
    inventory: {
        total: 38, active: 24, sold: 9, draft: 5, synced_to_wa: 18,
        avg_price: 7500000, total_value: 285000000,
        by_category: [
            { _id: 'Apartment', count: 20, avgPrice: 6500000 },
            { _id: 'Villa', count: 8, avgPrice: 14000000 },
            { _id: 'Plot', count: 6, avgPrice: 3500000 },
            { _id: 'Commercial', count: 4, avgPrice: 22000000 },
        ]
    },
    recent_activity: [
        { leadName: 'Rahul Sharma', type: 'status_change', content: 'Status changed from Warm to Hot', timestamp: new Date(Date.now() - 300000) },
        { leadName: 'Priya Singh', type: 'stage_change', content: 'Moved to Walk-in stage', timestamp: new Date(Date.now() - 900000) },
        { leadName: 'Amit Gupta', type: 'note', content: 'Interested in 3BHK in Whitefield', timestamp: new Date(Date.now() - 1800000) },
        { leadName: 'Neha Agarwal', type: 'status_change', content: 'Status changed to Qualified', timestamp: new Date(Date.now() - 3600000) },
        { leadName: 'Vivek Rao', type: 'assignment', content: 'Assigned to sales team', timestamp: new Date(Date.now() - 7200000) },
    ]
};

// ─── Palette ──────────────────────────────────────────────────────────────────
const PALETTE = ['#F97316', '#3B82F6', '#10B981', '#8B5CF6', '#F59E0B', '#EF4444', '#06B6D4', '#EC4899'];
const STAGE_COLOR = { Screening: '#3B82F6', Sourcing: '#F97316', 'Walk-in': '#10B981', Closure: '#8B5CF6' };
const STATUS_COLOR = { Hot: '#EF4444', Warm: '#F97316', Cold: '#3B82F6', Qualified: '#10B981', Lost: '#6B7280', 'Not Responding': '#8B5CF6' };

const fmtPrice = (n) => {
    if (!n) return '₹0';
    if (n >= 10000000) return `₹${(n / 10000000).toFixed(1)} Cr`;
    if (n >= 100000) return `₹${(n / 100000).toFixed(1)} L`;
    return `₹${n.toLocaleString('en-IN')}`;
};

const relTime = (d) => {
    const diff = Date.now() - new Date(d).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1) return 'Just now';
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

// ─── Sub-components ───────────────────────────────────────────────────────────
const ChartCard = ({ title, subtitle, children, className = '' }) => (
    <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`bg-white border border-slate-200 rounded-sm p-5 shadow-sm ${className}`}
    >
        <div className="mb-5 flex items-center justify-between">
            <div>
                <h3 className="text-base font-semibold text-slate-800">{title}</h3>
                {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}
            </div>
        </div>
        {children}
    </motion.div>
);

const StatCard = ({ title, value, sub, icon: Icon, trend, color = 'text-primary', badge }) => (
    <div
        className="bg-white border border-slate-200 rounded-sm p-4 shadow-sm hover:shadow-md transition-shadow group"
    >
        <div className="flex justify-between items-start mb-3">
            <div className={`p-2 rounded-sm bg-slate-50 border border-slate-100 ${color}`}>
                <Icon className="h-4 w-4" />
            </div>
            <div className="flex flex-col items-end">
                {trend === 'up' && <span className="text-[10px] font-semibold text-green-600 flex items-center gap-1"><ArrowTrendingUpIcon className="h-3 w-3" />{badge}</span>}
                {trend === 'down' && <span className="text-[10px] font-semibold text-red-600 flex items-center gap-1"><ArrowTrendingDownIcon className="h-3 w-3" />{badge}</span>}
            </div>
        </div>
        <div>
            <p className="text-[11px] font-semibold text-slate-500 mb-1">{title}</p>
            <h3 className="text-xl font-bold text-slate-900">{value}</h3>
            {sub && (
                <p className="text-[10px] text-slate-400 mt-1">
                    {sub}
                </p>
            )}
        </div>
    </div>
);

const ProgressBar = ({ label, value, max, color, suffix = '' }) => {
    const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
    return (
        <div className="group">
            <div className="flex justify-between text-[11px] font-medium mb-2">
                <span className="text-muted-foreground">{label}</span>
                <span className="text-foreground">{value.toLocaleString()}{suffix} <span className="text-muted-foreground/50">({pct}%)</span></span>
            </div>
            <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className={`h-full ${color.replace('bg-[', 'bg-')} rounded-full`}
                />
            </div>
        </div>
    );
};

const LockedSection = ({ title, feature }) => (
    <div className="bg-slate-50 border border-slate-200 rounded-sm p-8 flex flex-col items-center justify-center text-center gap-4">
        <div className="h-10 w-10 bg-white rounded-sm flex items-center justify-center border border-slate-200 text-slate-400">
            <LockClosedIcon className="h-5 w-5" />
        </div>
        <div>
            <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
            <p className="text-xs text-slate-500 mt-1">Upgrade plan to unlock {feature}</p>
        </div>
        <Link
            href="/settings/billing"
            className="px-6 h-8 flex items-center justify-center bg-primary text-white text-xs font-semibold rounded-sm shadow-sm hover:bg-blue-600 transition-colors"
        >
            Upgrade plan
        </Link>
    </div>
);

const ChartTooltip = ({ active, payload, label, prefix = '', suffix = '' }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="bg-card border border-border p-3 rounded-lg shadow-lg text-[11px] font-medium">
            <p className="text-muted-foreground mb-2 border-b border-border pb-1">{label}</p>
            {payload.map((p, i) => (
                <div key={i} className="flex items-center justify-between gap-4 py-0.5">
                    <span className="text-muted-foreground">{p.name || 'Value'}:</span>
                    <span className="text-foreground font-semibold">{prefix}{p.value?.toLocaleString()}{suffix}</span>
                </div>
            ))}
        </div>
    );
};

const ActivityIcon = ({ type }) => {
    const icons = {
        status_change: { icon: BoltIcon, color: 'text-orange-400 bg-orange-400/10' },
        stage_change: { icon: FunnelIcon, color: 'text-blue-400 bg-blue-400/10' },
        note: { icon: ChatBubbleLeftRightIcon, color: 'text-green-400 bg-green-400/10' },
        assignment: { icon: UserGroupIcon, color: 'text-purple-400 bg-purple-400/10' },
        creation: { icon: SparklesIcon, color: 'text-yellow-400 bg-yellow-400/10' },
    };
    const { icon: Icon, color } = icons[type] || icons.note;
    return <div className={`h-7 w-7 rounded-full flex items-center justify-center flex-shrink-0 ${color}`}><Icon className="h-3.5 w-3.5" /></div>;
};

// ─── Main Component ───────────────────────────────────────────────────────────
export default function Analytics() {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [period, setPeriod] = useState('30');
    const [data, setData] = useState(null);
    const [error, setError] = useState(null);
    const [isDemo, setIsDemo] = useState(false);

    // Feature flags from subscription
    const features = useMemo(() => {
        const f = user?.subscription?.features || user?.client?.features || {};
        return {
            campaigns: f.campaigns !== false,
            inventory: f.catalog !== false,
            lms: f.lms !== false,
        };
    }, [user]);

    const activeClientId = user?.context?.client?._id || user?.context?.client?.id || user?.client?._id || user?.client?.id || null;

    const fetchAnalytics = useCallback(async () => {
        setLoading(true);
        setError(null);
        // Prevent stale previous-account charts from showing during account switches.
        setData(null);
        try {
            const res = await analyticsAPI.getDashboard({
                period,
                client_id: activeClientId || undefined,
                _ts: Date.now()
            });
            const d = res.data?.data || res.data;
            setData(d);
            setIsDemo(false);
        } catch (err) {
            const status = err?.response?.status;
            if (status === 400 || status === 401 || status === 403) {
                setError('Unable to load analytics for this account. Please re-login and try again.');
                setData(null);
                setIsDemo(false);
            } else {
                console.warn('Analytics API unavailable, showing demo data');
                setData(DEMO);
                setIsDemo(true);
            }
        } finally {
            setLoading(false);
        }
    }, [period, activeClientId]);

    useEffect(() => {
        if (!user?.id && !user?._id) {
            setData(null);
            setIsDemo(false);
            setError(null);
            return;
        }
        fetchAnalytics();
    }, [user?.id, user?._id, fetchAnalytics]);

    if (loading && !data) {
        return (
            <Layout>
                <div className="space-y-6 animate-pulse">
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                        {Array(6).fill(0).map((_, i) => <div key={i} className="h-28 bg-card border border-border/30 rounded-xl" />)}
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                        {Array(3).fill(0).map((_, i) => <div key={i} className="h-72 bg-card border border-border/30 rounded-xl" />)}
                    </div>
                </div>
            </Layout>
        );
    }

    const d = data || DEMO;
    const leads = d.leads || {};
    const camps = d.campaigns || {};
    const inv = d.inventory || {};
    const msgs = camps.messages || {};

    // Delivery rate
    const deliveryRate = msgs.sent > 0 ? Math.round((msgs.delivered / msgs.sent) * 100) : 0;
    const readRate = msgs.delivered > 0 ? Math.round((msgs.read / msgs.delivered) * 100) : 0;

    return (
        <Layout>
            <div className="relative min-h-screen bg-background text-foreground font-sans">
                <div className="relative z-10 space-y-8 animate-fade-in py-8 px-6">

                    {/* ─── Header ─────────────────────────────────────────────── */}
                    <div className="bg-white border border-slate-200 rounded-sm p-6 shadow-sm">
                        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                            <div className="text-left">
                                <div className="flex items-center gap-2 mb-2">
                                    <PresentationChartBarIcon className="h-5 w-5 text-primary" />
                                    <span className="text-sm font-medium text-primary">Intelligence Hub</span>
                                </div>
                                <h1 className="text-2xl font-semibold text-slate-900">
                                    Data Analytics
                                </h1>
                                <p className="text-sm text-slate-500 mt-2 max-w-2xl">
                                    Monitor performance metrics and optimize conversion insights across the ecosystem.
                                    {isDemo && <span className="ml-2 px-2 py-0.5 text-xs font-medium bg-amber-50 text-amber-600 border border-amber-200 rounded-sm">Demo mode</span>}
                                </p>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="flex bg-slate-100 rounded-sm p-1 border border-slate-200">
                                    {[['7', '7d'], ['30', '30d'], ['90', '90d']].map(([val, label]) => (
                                        <button
                                            key={val}
                                            onClick={() => setPeriod(val)}
                                            className={`px-3 py-1 text-xs font-semibold rounded-sm transition-colors ${period === val ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                                        >
                                            {label}
                                        </button>
                                    ))}
                                </div>
                                <button
                                    onClick={fetchAnalytics}
                                    className="p-1.5 bg-white border border-slate-200 rounded-sm text-slate-500 hover:text-primary transition-colors hover:bg-slate-50 shadow-sm"
                                >
                                    <ArrowPathIcon className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* ─── Top KPI Cards ───────────────────────────────────────── */}
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
                        <StatCard title="Total Leads" value={leads.total?.toLocaleString() || '0'} sub={`+${leads.new_in_period || 0} this period`} icon={UserGroupIcon} trend="up" badge={`${leads.growth_pct || 0}%`} />
                        <StatCard title="Messages Sent" value={(msgs.sent || 0).toLocaleString()} sub={`${deliveryRate}% delivery rate`} icon={EnvelopeIcon} trend="up" badge={`${deliveryRate}%`} color="text-blue-500" />
                        <StatCard title="Active Protocols" value={camps.active || 0} sub={`${camps.total || 0} total`} icon={RocketLaunchIcon} color="text-indigo-500" />
                        <StatCard title="Logic Flows" value={d.workflows?.active || 0} sub="Active automation" icon={BoltIcon} color="text-amber-500" />
                        <StatCard title="Market Assets" value={inv.total || 0} sub={`${inv.active || 0} live now`} icon={HomeModernIcon} trend="up" badge={`${inv.sold || 0} sold`} color="text-emerald-500" />
                        <StatCard title="Global Valuation" value={fmtPrice(inv.avg_price)} sub={`Portfolio: ${fmtPrice(inv.total_value)}`} icon={CurrencyRupeeIcon} color="text-orange-500" />
                    </div>

                    {/* ─── Lead Trend + Stage Funnel ───────────────────────────── */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <ChartCard title="Acquisition Matrix" subtitle={`Daily signals · last ${period} days`} className="lg:col-span-2">
                            <div className="h-72">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={leads.trend || []}>
                                        <defs>
                                            <linearGradient id="lgLead" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#1D7EF2" stopOpacity={0.1} />
                                                <stop offset="95%" stopColor="#1D7EF2" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.02)" vertical={false} />
                                        <XAxis dataKey="date" stroke="#94A3B8" fontSize={9} tickLine={false} axisLine={false}
                                            tickFormatter={s => { const d = new Date(s); return `${d.getDate()}/${d.getMonth() + 1}`; }} />
                                        <YAxis stroke="#94A3B8" fontSize={9} tickLine={false} axisLine={false} />
                                        <Tooltip content={<ChartTooltip suffix=" Leads" />} cursor={{ stroke: 'rgba(29,126,242,0.1)', strokeWidth: 2 }} />
                                        <Area type="monotone" dataKey="count" stroke="#1D7EF2" strokeWidth={3} fillOpacity={1} fill="url(#lgLead)" dot={{ r: 4, fill: '#1D7EF2', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6, strokeWidth: 0 }} />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </ChartCard>

                        <ChartCard title="Pipeline Stages" subtitle="Distribution by lifecycle phase">
                            <div className="space-y-6 mt-2">
                                {(leads.by_stage || []).map(({ _id, count }, i) => {
                                    const pct = leads.total > 0 ? Math.min(100, Math.round((count / leads.total) * 100)) : 0;
                                    return (
                                        <div key={_id}>
                                            <div className="flex justify-between text-xs font-medium mb-1.5">
                                                <span className="text-slate-600">{_id}</span>
                                                <span className="text-slate-900">{count} <span className="text-slate-400">[{pct}%]</span></span>
                                            </div>
                                            <div className="h-2 w-full bg-slate-100 rounded-sm overflow-hidden">
                                                <div className="h-full rounded-sm transition-all duration-1000" style={{ width: `${pct}%`, backgroundColor: PALETTE[i % PALETTE.length] }} />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </ChartCard>
                    </div>

                    {/* ─── Lead Sources + Status Distribution ──────────────────── */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <ChartCard title="Origin Attribution" subtitle="Direct vs Social vs Search signals">
                            <div className="h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={leads.by_source || []} layout="vertical">
                                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.02)" horizontal={false} />
                                        <XAxis type="number" stroke="#94A3B8" fontSize={9} tickLine={false} axisLine={false} />
                                        <YAxis type="category" dataKey="_id" stroke="#94A3B8" fontSize={9} tickLine={false} width={90} axisLine={false} />
                                        <Tooltip content={<ChartTooltip suffix=" leads" />} cursor={{ fill: 'rgba(29,126,242,0.02)' }} />
                                        <Bar dataKey="count" radius={[0, 10, 10, 0]} barSize={24}>
                                            {(leads.by_source || []).map((_, i) => (
                                                <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </ChartCard>

                        <ChartCard title="Status Equilibrium" subtitle="Current lead lifecycle balance">
                            <div className="h-64 flex items-center justify-center">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={leads.by_status || []}
                                            dataKey="count"
                                            nameKey="_id"
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={90}
                                            paddingAngle={8}
                                            stroke="none"
                                        >
                                            {(leads.by_status || []).map((entry, i) => (
                                                <Cell key={i} fill={STATUS_COLOR[entry._id] || PALETTE[i % PALETTE.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip content={<ChartTooltip />} />
                                        <Legend verticalAlign="bottom" height={36} iconType="circle" formatter={(val) => <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">{val}</span>} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </ChartCard>
                    </div>

                    {/* ─── Campaigns (feature-gated) ────────────────────────────── */}
                    {features.campaigns ? (
                        <div className="space-y-6">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="h-7 w-7 bg-primary/10 rounded-sm flex items-center justify-center text-primary border border-primary/20">
                                    <EnvelopeIcon className="h-4 w-4" />
                                </div>
                                <h2 className="text-lg font-semibold text-slate-900 tracking-tight">Messaging Performance</h2>
                            </div>
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                <ChartCard title="Delivery Protocol" subtitle="Aggregated messaging telemetry" className="lg:col-span-2">
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
                                        {[
                                            { label: 'Deployed', val: msgs.sent, icon: EnvelopeIcon, color: 'text-blue-500', bg: 'bg-blue-50/50' },
                                            { label: 'Confirmed', val: msgs.delivered, icon: CheckCircleIcon, color: 'text-emerald-600', bg: 'bg-emerald-50/50' },
                                            { label: 'Interacted', val: msgs.read, icon: ChatBubbleLeftRightIcon, color: 'text-indigo-600', bg: 'bg-indigo-50/50' },
                                            { label: 'Response', val: msgs.replied, icon: BoltIcon, color: 'text-amber-500', bg: 'bg-amber-50/50' },
                                        ].map(({ label, val, icon: Icon, color, bg }) => (
                                            <div key={label} className={`bg-white border border-slate-200 rounded-sm p-4 text-center shadow-sm hover:shadow-md transition-shadow`}>
                                                <Icon className={`h-4 w-4 mx-auto mb-2 ${color}`} />
                                                <p className="text-xl font-bold text-slate-900 tracking-tight">{(val || 0).toLocaleString()}</p>
                                                <p className="text-[10px] font-semibold text-slate-500 mt-1 uppercase tracking-wider">{label}</p>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="space-y-8">
                                        <ProgressBar label="Delivery Success" value={msgs.delivered || 0} max={msgs.sent || 1} color="bg-emerald-500" />
                                        <ProgressBar label="Engagement Rate" value={msgs.read || 0} max={msgs.delivered || 1} color="bg-indigo-500" />
                                        <ProgressBar label="Conversion Velocity" value={msgs.replied || 0} max={msgs.read || 1} color="bg-amber-500" />
                                    </div>
                                </ChartCard>

                                <ChartCard title="Campaign Clusters" subtitle="Distribution by execution type">
                                    <div className="h-48 flex items-center justify-center">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie data={camps.by_type || []} dataKey="count" nameKey="_id" cx="50%" cy="50%" innerRadius={40} outerRadius={65} paddingAngle={4} stroke="none">
                                                    {(camps.by_type || []).map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} />)}
                                                </Pie>
                                                <Tooltip content={<ChartTooltip />} />
                                                <Legend formatter={(val) => <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider ml-2 capitalize">{val}</span>} />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    </div>
                                    <div className="mt-6 pt-6 border-t border-slate-100 grid grid-cols-3 gap-4">
                                        {[
                                            { label: 'Active', val: camps.active, color: 'text-emerald-500' },
                                            { label: 'End', val: camps.completed, color: 'text-blue-500' },
                                            { label: 'Draft', val: camps.draft, color: 'text-slate-400' },
                                        ].map(({ label, val, color }) => (
                                            <div key={label} className="text-center">
                                                <p className={`text-xl font-semibold ${color}`}>{val || 0}</p>
                                                <p className="text-xs text-slate-500 mt-1">{label}</p>
                                            </div>
                                        ))}
                                    </div>
                                </ChartCard>
                            </div>
                        </div>
                    ) : (
                        <LockedSection title="Campaign Analytics" feature="Advanced Messaging" />
                    )}

                    {/* ─── Inventory Analytics ─────────────────────────────────── */}
                    {features.inventory ? (
                        <div className="space-y-6">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="h-7 w-7 bg-emerald-50 rounded-sm flex items-center justify-center text-emerald-600 border border-emerald-100">
                                    <HomeModernIcon className="h-4 w-4" />
                                </div>
                                <h2 className="text-lg font-semibold text-slate-900 tracking-tight">Market Strategy</h2>
                            </div>
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                <div className="grid grid-cols-2 gap-4 content-start">
                                    {[
                                        { label: 'Market Units', val: inv.total, bg: 'bg-white', color: 'text-slate-900' },
                                        { label: 'Deployed', val: inv.active, bg: 'bg-emerald-50/50', color: 'text-emerald-600' },
                                        { label: 'Transacted', val: inv.sold, bg: 'bg-orange-50/50', color: 'text-orange-500' },
                                        { label: 'Omni-Channel', val: inv.synced_to_wa, bg: 'bg-indigo-50/50', color: 'text-indigo-600' },
                                    ].map(({ label, val, bg, color }) => (
                                        <div key={label} className={`${bg} border border-slate-200 rounded-sm p-4 text-center shadow-sm`}>
                                            <p className={`text-2xl font-semibold ${color}`}>{val || 0}</p>
                                            <p className="text-xs text-slate-500 mt-1">{label}</p>
                                        </div>
                                    ))}
                                </div>

                                <ChartCard title="Sector Penetration" subtitle="Volume by asset category">
                                    <div className="h-64">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={inv.by_category || []}>
                                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.02)" vertical={false} />
                                                <XAxis dataKey="_id" stroke="#94A3B8" fontSize={9} tickLine={false} axisLine={false} />
                                                <YAxis stroke="#94A3B8" fontSize={9} tickLine={false} axisLine={false} />
                                                <Tooltip content={<ChartTooltip suffix=" properties" />} cursor={{ fill: 'rgba(0,0,0,0.01)' }} />
                                                <Bar dataKey="count" radius={[2, 2, 0, 0]}>
                                                    {(inv.by_category || []).map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} />)}
                                                </Bar>
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </ChartCard>

                                <ChartCard title="Valuation Ledger" subtitle="Asset pricing overview">
                                    <div className="space-y-4 mt-2">
                                        {(inv.by_category || []).map(({ _id, count, avgPrice }, i) => (
                                            <div key={_id} className="flex items-center justify-between py-4 border-b border-slate-50 last:border-0 group">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-2 h-2 rounded-full ring-2 ring-white shadow-sm" style={{ backgroundColor: PALETTE[i % PALETTE.length] }} />
                                                    <span className="text-[10px] font-semibold text-slate-700 uppercase tracking-wider">{_id}</span>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-sm font-bold text-slate-900 tracking-tight">{fmtPrice(avgPrice)}</p>
                                                    <p className="text-[8px] font-semibold text-slate-400 uppercase tracking-wider mt-1">avg · {count} nodes</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="mt-8 pt-6 border-t border-slate-100 flex justify-between items-center bg-slate-50 -mx-5 px-5 pb-4 rounded-b-sm">
                                        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Total Portfolio Net</span>
                                        <span className="text-xl font-bold text-primary tracking-tight">{fmtPrice(inv.total_value)}</span>
                                    </div>
                                </ChartCard>
                            </div>
                        </div>
                    ) : (
                        <LockedSection title="Inventory Analytics" feature="Sector Reporting" />
                    )}

                    {/* ─── Automation ───────────────────── */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <ChartCard title="Logic Density" subtitle="Workflow nodes" className="md:col-span-1">
                            <div className="flex flex-col items-center justify-center h-44 gap-4">
                                <div className="text-4xl font-semibold text-primary">{d.workflows?.active || 0}</div>
                                <div className="text-sm text-slate-500">Active Workflows</div>
                                <Link href="/wa-marketing/flows" className="px-4 py-2 bg-slate-50 text-primary text-xs font-semibold rounded-sm border border-slate-200 hover:bg-slate-100 transition-colors">Manage Hub &rarr;</Link>
                            </div>
                        </ChartCard>
                        <div className="md:col-span-2 bg-white border border-slate-200 rounded-sm p-8 flex flex-col sm:flex-row items-center gap-8 shadow-sm">
                            <div className="h-16 w-16 bg-blue-50 border border-blue-100 rounded-full flex items-center justify-center text-primary">
                                <BoltIcon className="h-8 w-8" />
                            </div>
                            <div className="text-center sm:text-left">
                                <h3 className="text-lg font-semibold text-slate-900">Automation Active</h3>
                                <p className="text-sm text-slate-500 mt-2">
                                    {d.workflows?.active || 0} autonomous protocols are currently optimizing your conversion funnels in the background. Stable and performance-tuned.
                                </p>
                                <Link href="/wa-marketing/flows" className="inline-flex mt-4 px-6 py-2 bg-primary text-white text-sm font-medium rounded-sm shadow-sm hover:bg-blue-600 transition-colors">
                                    Access Command Center
                                </Link>
                            </div>
                        </div>
                    </div>

                    {error && (
                        <div className="rounded-[2rem] ring-1 ring-red-100 bg-red-50/50 px-8 py-4 text-[10px] font-black uppercase tracking-widest text-red-500 shadow-sm">
                            SYSTEM_ERROR: {error}
                        </div>
                    )}

                    {/* ─── Recent Activity ─────────────────────────────────────── */}
                    <ChartCard title="Intelligence stream" subtitle="Live signal activity log">
                        <div className="space-y-3">
                            {(d.recent_activity || []).length === 0 ? (
                                <p className="text-sm text-muted-foreground py-12 text-center font-normal">No recent activities found.</p>
                            ) : (
                                (d.recent_activity || []).map((act, i) => (
                                    <div key={i} className="flex items-center gap-4 p-4 bg-slate-50 rounded-sm border border-slate-200 group hover:bg-white transition-all shadow-sm">
                                        <ActivityIcon type={act.type} />
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-semibold text-slate-900 tracking-tight">{act.leadName || 'Anonymous entity'}</p>
                                            <p className="text-xs font-normal text-slate-500 mt-1">{act.content}</p>
                                        </div>
                                        <div className="flex items-center gap-1.5 text-[11px] font-normal text-muted-foreground flex-shrink-0">
                                            <ClockIcon className="h-3.5 w-3.5" />
                                            {relTime(act.timestamp)}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </ChartCard>

                </div>
            </div>
        </Layout>
    );
}
