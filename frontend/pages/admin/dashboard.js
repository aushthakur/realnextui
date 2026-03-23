import { useRouter } from 'next/router';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
    motion,
    AnimatePresence,
    useScroll,
    useTransform
} from 'framer-motion';
import {
    Building2,
    Users,
    CreditCard,
    Cpu,
    BarChart3,
    Settings,
    ArrowUpRight,
    IndianRupee,
    Terminal,
    Server,
    RefreshCw,
    ShieldCheck,
    LayoutDashboard,
    Briefcase,
    Activity,
    Settings2,
    Globe
} from 'lucide-react';
import Layout from '../../components/Layout';
import { Card } from '../../components/ui/Card';
import axios from '../../utils/api';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler,
    BarElement,
    ArcElement
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

const fadeIn = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5 }
};

const StatCard = ({ title, value, change, trend, loading, icon: Icon }) => (
    <Card className="p-5 bg-white border border-slate-200 shadow-sm hover:border-slate-300 transition-all group rounded-none">
        <div className="flex items-center justify-between mb-3">
            <div className="p-2 rounded-sm bg-blue-50 text-blue-600 transition-transform group-hover:scale-110">
                <Icon className="h-5 w-5" />
            </div>
            <div className={`flex items-center gap-1 px-2 py-0.5 rounded-sm text-[10px] font-bold uppercase tracking-wider ${trend === 'up' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-rose-50 text-rose-600 border border-rose-100'}`}>
                <span>{change}</span>
                <ArrowUpRight className={`h-3 w-3 ${trend === 'down' ? 'rotate-90' : ''}`} />
            </div>
        </div>

        <div className="space-y-1">
            <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-500">{title}</h3>
            <div className="text-2xl font-bold text-slate-900 tracking-tight">
                {loading ? <div className="h-8 w-24 bg-slate-100 animate-pulse rounded-sm mt-1" /> : value}
            </div>
        </div>
    </Card>
);

const QuickLinkCard = ({ title, description, icon: Icon, href }) => (
    <Link href={href} className="group block h-full">
        <Card className="p-8 h-full bg-white border border-slate-200 shadow-sm hover:border-blue-400 hover:shadow-lg transition-all flex flex-col rounded-none group">
            <div className="p-3 w-fit rounded-none bg-blue-50 mb-6 transition-all group-hover:bg-blue-600 text-blue-600 group-hover:text-white border border-blue-100 group-hover:border-blue-700">
                <Icon className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-3 uppercase tracking-tight group-hover:text-blue-600 transition-colors">{title}</h3>
            <p className="text-sm font-medium text-slate-500 leading-relaxed">{description}</p>
        </Card>
    </Link>
);


export default function AdminDashboard() {
    const [stats, setStats] = useState({
        totalRevenue: 0,
        activeClients: 0,
        totalUsers: 0,
        systemLoad: 'Normal',
        revenueHistory: [4500, 5200, 4800, 6100, 5900, 7200],
        clientsByEnvironment: []
    });
    const [loading, setLoading] = useState(true);
    const containerRef = useRef(null);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [statsRes, revenueRes, clientsRes] = await Promise.all([
                    axios.get('/api/admin/analytics/dashboard-stats'),
                    axios.get('/api/admin/analytics/revenue'),
                    axios.get('/api/admin/analytics/clients')
                ]);

                // Extract monthly totals for chart
                const monthlyRevenue = revenueRes.data.data.monthly_breakdown.map(m => m.total);
                const revenueLabels = revenueRes.data.data.monthly_breakdown.map(m => {
                    const [year, month] = m.month.split('-');
                    const date = new Date(year, month - 1);
                    return date.toLocaleString('default', { month: 'short' });
                });

                setStats({
                    ...statsRes.data.data,
                    revenueHistory: monthlyRevenue.length > 0 ? monthlyRevenue : [0, 0, 0, 0, 0, 0],
                    revenueLabels: revenueLabels.length > 0 ? revenueLabels : ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'],
                    clientsByEnvironment: clientsRes.data.data.by_environment || []
                });
                setLoading(false);
            } catch (error) {
                console.error('Failed to fetch dashboard data', error);
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    const revenueChartData = {
        labels: stats.revenueLabels || ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'],
        datasets: [
            {
                label: 'Monthly revenue',
                data: stats.revenueHistory || [0, 0, 0, 0, 0, 0],
                borderColor: '#1e293b', // Slate 800
                backgroundColor: 'rgba(30, 41, 59, 0.05)',
                fill: true,
                tension: 0.4,
                pointRadius: 0,
                borderWidth: 2,
            }
        ]
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: '#ffffff',
                titleColor: '#0f172a',
                bodyColor: '#64748b',
                padding: 12,
                cornerRadius: 8,
                borderColor: '#e2e8f0',
                borderWidth: 1,
                titleFont: { size: 12, weight: '600' },
                bodyFont: { size: 12, weight: '500' },
                displayColors: false
            }
        },
        scales: {
            x: { display: false },
            y: { display: false }
        }
    };

    const statCards = [
        {
            title: 'Total Revenue',
            value: `₹${stats.totalRevenue.toLocaleString()}`,
            change: '+12.5%',
            trend: 'up',
            icon: IndianRupee
        },
        {
            title: 'Active Clients',
            value: stats.activeClients.toString(),
            change: '+2',
            trend: 'up',
            icon: Building2
        },
        {
            title: 'Total Users',
            value: stats.totalUsers.toString(),
            change: '+24',
            trend: 'up',
            icon: Users
        },
        {
            title: 'System Performance',
            value: stats.systemLoad,
            change: 'NOMINAL',
            trend: 'flat',
            icon: Server
        },
    ];

    const modules = [
        {
            title: 'Client Management',
            description: 'Monitor client instances, manage subscriptions, and deploy global updates.',
            icon: Building2,
            href: '/admin/clients'
        },
        {
            title: 'Plans & Subscriptions',
            description: 'Configure subscription tiers, dynamic pricing models, and billing cycles.',
            icon: CreditCard,
            href: '/admin/plans'
        },
        {
            title: 'Platform Analytics',
            description: 'Real-time telemetry, API throughput metrics, and growth trajectories.',
            icon: BarChart3,
            href: '/admin/analytics'
        },
        {
            title: 'System Settings',
            description: 'Environment variables, secure SMTP clusters, and security protocols.',
            icon: Settings,
            href: '/admin/settings'
        },
    ];

    const router = useRouter(); // Error: useRouter is not imported. I need to import it.

    return (
        <Layout>
            <div className="min-h-screen bg-white">
                <div className="max-w-[1600px] mx-auto p-8 space-y-10 animate-fade-in pb-20">

                    {/* Header */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-100 pb-8">
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <span className="px-2 py-0.5 bg-blue-600 text-[10px] font-bold text-white uppercase tracking-widest">INFRASTRUCTURE</span>
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Node Operations</span>
                            </div>
                            <h1 className="text-4xl font-bold text-slate-900 tracking-tighter uppercase flex items-center gap-4">
                                Strategic Nexus
                                <Terminal className="h-8 w-8 text-blue-600" />
                            </h1>
                            <p className="text-xs font-bold text-slate-400 mt-2 uppercase tracking-widest">
                                Global system orchestration and resource telemetry overview
                            </p>
                        </div>

                        <div className="flex items-center gap-6">
                            <div className="flex items-center gap-3">
                                <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                                <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-600">NETWORK OPERATIONAL</span>
                            </div>
                            <div className="h-8 w-px bg-slate-200" />
                            <div className="text-right">
                                <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400 mb-0.5">Telemetry Sync</p>
                                <p className="text-xs font-bold text-slate-900 tabular-nums uppercase">
                                    {new Date().toLocaleTimeString([], { hour12: false })} UTC
                                </p>
                            </div>
                            <button
                                onClick={() => window.location.reload()}
                                className="h-10 w-10 flex items-center justify-center rounded-none bg-white border border-slate-200 hover:border-blue-500 hover:text-blue-600 transition-all active:scale-95 shadow-sm"
                            >
                                <RefreshCw className="h-4 w-4" />
                            </button>
                        </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {statCards.map((stat, idx) => (
                            <StatCard key={idx} {...stat} loading={loading} />
                        ))}
                    </div>

                    {/* Modules Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {modules.map((module, idx) => (
                            <QuickLinkCard key={idx} {...module} />
                        ))}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pb-20">
                        <div className="lg:col-span-2">
                            <Card className="p-8 bg-white border border-slate-200 shadow-sm flex flex-col h-[450px] rounded-none">
                                <div className="flex items-center justify-between mb-8">
                                    <div>
                                        <h3 className="text-[10px] font-bold uppercase tracking-widest text-blue-600 mb-1">Growth Matrix</h3>
                                        <p className="text-lg font-bold text-slate-900 uppercase tracking-tight">Aggregate Revenue Telemetry</p>
                                    </div>
                                    <div className="flex gap-2">
                                        {['24H', '7D', '30D', 'ALL'].map(t => (
                                            <button key={t} className="px-4 py-2 rounded-none text-[9px] font-bold uppercase tracking-widest transition-all border border-slate-200 bg-white hover:border-blue-500 hover:text-blue-600 text-slate-500 shadow-sm active:scale-95">
                                                {t}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div className="flex-1 mt-2">
                                    <Line data={revenueChartData} options={{
                                        ...chartOptions,
                                        scales: {
                                            x: {
                                                display: true,
                                                grid: { display: false },
                                                ticks: { color: '#94a3b8', font: { size: 10, weight: 'bold' } }
                                            },
                                            y: {
                                                display: true,
                                                grid: { color: '#f1f5f9' },
                                                ticks: { color: '#94a3b8', font: { size: 10, weight: 'bold' } }
                                            }
                                        }
                                    }} />
                                </div>
                            </Card>
                        </div>

                        <div>
                            <Card className="p-8 bg-white border border-slate-200 shadow-sm h-[450px] flex flex-col rounded-none">
                                <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-8">Environment Stratification</h3>
                                <div className="flex-1 min-h-0 relative flex items-center justify-center">
                                    <Doughnut
                                        data={{
                                            labels: stats.clientsByEnvironment.map(e => (e.environment || 'OTHER').toUpperCase()),
                                            datasets: [{
                                                data: stats.clientsByEnvironment.map(e => e.count),
                                                backgroundColor: ['#2563eb', '#3b82f6', '#60a5fa', '#93c5fd'],
                                                borderWidth: 0,
                                            }]
                                        }}
                                        options={{
                                            ...chartOptions,
                                            cutout: '80%',
                                            plugins: { legend: { display: false } }
                                        }}
                                    />
                                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                        <p className="text-4xl font-bold text-slate-900 tracking-tighter">
                                            {stats.clientsByEnvironment.reduce((acc, curr) => acc + curr.count, 0)}
                                        </p>
                                        <p className="text-[8px] font-bold text-slate-400 uppercase tracking-[0.2em] mt-1">Total Nodes</p>
                                    </div>
                                </div>
                                <div className="mt-8 space-y-3">
                                    {stats.clientsByEnvironment.map((env, idx) => (
                                        <div key={idx} className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest">
                                            <div className="flex items-center gap-2 text-slate-500">
                                                <div className="h-1.5 w-1.5" style={{ backgroundColor: ['#2563eb', '#3b82f6', '#60a5fa', '#93c5fd'][idx % 4] }} />
                                                <span>{env.environment || 'OTHER'}</span>
                                            </div>
                                            <span className="text-slate-900">{env.count} UNITS</span>
                                        </div>
                                    ))}
                                </div>
                            </Card>
                        </div>
                    </div>
                </div>

                {/* Footer Decor */}
                <div className="absolute bottom-0 left-0 right-0 p-4 flex justify-center border-t border-slate-100 bg-slate-50/30">
                    <div className="flex items-center gap-2">
                        <ShieldCheck className="h-3.5 w-3.5 text-slate-400" />
                        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Secure Administrative Environment</span>
                    </div>
                </div>
            </div>

            <style jsx global>{`
                .container-custom { max-width: 1400px; margin: 0 auto; padding: 0 2rem; }
            `}</style>
        </Layout>
    );
}
