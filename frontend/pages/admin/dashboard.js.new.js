import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
    motion,
    AnimatePresence,
    useScroll,
    useTransform
} from 'framer-motion';
import {
    BuildingOfficeIcon,
    UsersIcon,
    CreditCardIcon,
    CpuChipIcon,
    ChartBarIcon,
    Cog6ToothIcon,
    ArrowUpRightIcon,
    CurrencyRupeeIcon,
    CommandLineIcon,
    ServerIcon,
    ArrowPathIcon,
    ShieldCheckIcon
} from '@heroicons/react/24/outline';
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

const StatCard = ({ title, value, change, trend, loading, icon: Icon, color }) => (
    <motion.div
        variants={fadeIn}
        whileHover={{ y: -5, scale: 1.02 }}
        className="relative group"
    >
        <div className={`absolute -inset-0.5 bg-gradient-to-r ${color} opacity-20 group-hover:opacity-40 blur rounded-2xl transition duration-500`}></div>
        <Card className="relative p-6 bg-[#161B22]/80 backdrop-blur-xl border-white/5 overflow-hidden">
            <div className="flex items-center justify-between mb-4">
                <div className={`p-2.5 rounded-xl bg-white/5 border border-white/10 ${color.split(' ')[1].replace('to-', 'text-')}`}>
                    <Icon className="h-5 w-5" />
                </div>
                <div className={`flex items-center space-x-1 px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${trend === 'up' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-orange-500/10 text-orange-500'}`}>
                    <span>{change}</span>
                    <ArrowUpRightIcon className={`h-3 w-3 ${trend === 'down' ? 'rotate-90' : ''}`} />
                </div>
            </div>

            <div className="space-y-1">
                <h3 className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">{title}</h3>
                <div className="text-3xl font-black text-white tracking-tighter tabular-nums">
                    {loading ? <div className="h-9 w-24 bg-white/5 animate-pulse rounded-lg mt-2" /> : value}
                </div>
            </div>

            {/* Sparkline Decorative */}
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-white/5 to-transparent"></div>
        </Card>
    </motion.div>
);

const QuickLinkCard = ({ title, description, icon: Icon, href, color }) => (
    <Link href={href} className="group relative block h-full">
        <motion.div
            whileHover={{ y: -8, scale: 1.02 }}
            className="h-full"
        >
            <div className={`absolute -inset-1 bg-gradient-to-r ${color} opacity-0 group-hover:opacity-10 blur-2xl rounded-[2.5rem] transition duration-700`}></div>
            <Card className="p-8 h-full bg-[#161B22]/40 backdrop-blur-3xl border-white/5 hover:border-white/20 transition-all duration-500 rounded-[2.5rem] flex flex-col justify-between overflow-hidden">
                <div className="relative z-10">
                    <div className={`p-4 w-fit rounded-2xl bg-white/5 border border-white/10 mb-8 transition-all duration-500 group-hover:scale-110 group-hover:shadow-glow-sm ${color.split(' ')[1].replace('to-', 'text-')}`}>
                        <Icon className="h-8 w-8" />
                    </div>
                    <h3 className="text-2xl font-black text-white tracking-tighter mb-3 uppercase group-hover:text-primary transition-colors">{title}</h3>
                    <p className="text-sm text-gray-500 font-medium leading-relaxed uppercase tracking-tight line-clamp-2">{description}</p>
                </div>

                <div className="mt-8 flex items-center text-[10px] font-black text-primary uppercase tracking-[0.3em] opacity-0 group-hover:opacity-100 transform translate-x-[-10px] group-hover:translate-x-0 transition-all duration-500">
                    Execute Matrix <ArrowUpRightIcon className="h-3 w-3 ml-2" />
                </div>

                {/* Background Decoration */}
                <div className="absolute top-0 right-0 p-8 opacity-[0.02] -rotate-12 pointer-events-none group-hover:rotate-0 transition-all duration-1000">
                    <Icon className="h-32 w-32" />
                </div>
            </Card>
        </motion.div>
    </Link>
);

export default function AdminDashboard() {
    const [stats, setStats] = useState({
        totalRevenue: 0,
        activeClients: 0,
        totalUsers: 0,
        systemLoad: 'Normal',
        revenueHistory: [4500, 5200, 4800, 6100, 5900, 7200],
        clientGrowth: [2, 4, 3, 5, 4, 6]
    });
    const [loading, setLoading] = useState(true);
    const containerRef = useRef(null);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await axios.get('/api/admin/analytics/dashboard-stats');
                // Enhance stats with history for charts if not provided
                setStats(prev => ({
                    ...prev,
                    ...res.data.data
                }));
                setLoading(false);
            } catch (error) {
                console.error('Failed to fetch dashboard stats', error);
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    const revenueChartData = {
        labels: ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'],
        datasets: [
            {
                label: 'Monthly Revenue',
                data: stats.revenueHistory || [0, 0, 0, 0, 0, 0],
                borderColor: '#FF7A00',
                backgroundColor: 'rgba(255, 122, 0, 0.1)',
                fill: true,
                tension: 0.4,
                pointRadius: 0,
                borderWidth: 3,
            }
        ]
    };

    const growthChartData = {
        labels: ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'],
        datasets: [
            {
                label: 'Client Growth',
                data: stats.clientGrowth || [0, 0, 0, 0, 0, 0],
                backgroundColor: '#6366F1',
                borderRadius: 4,
                barThickness: 12,
            }
        ]
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: '#0D1117',
                titleColor: '#fff',
                bodyColor: '#6366F1',
                padding: 12,
                cornerRadius: 8,
                titleFont: { size: 10, weight: '900' },
                bodyFont: { size: 14, weight: '900' },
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
            title: 'Gross Revenue',
            value: `₹${stats.totalRevenue.toLocaleString()}`,
            change: '+12.5%',
            trend: 'up',
            icon: CurrencyRupeeIcon,
            color: 'from-orange-500 to-amber-500'
        },
        {
            title: 'Market Nodes',
            value: stats.activeClients.toString(),
            change: '+8',
            trend: 'up',
            icon: BuildingOfficeIcon,
            color: 'from-indigo-500 to-purple-500'
        },
        {
            title: 'Active Identities',
            value: stats.totalUsers.toString(),
            change: '+24',
            trend: 'up',
            icon: UsersIcon,
            color: 'from-emerald-500 to-teal-500'
        },
        {
            title: 'Core System Load',
            value: stats.systemLoad,
            change: 'NOMINAL',
            trend: 'flat',
            icon: ServerIcon,
            color: 'from-blue-500 to-cyan-500'
        },
    ];

    const modules = [
        {
            title: 'Client Nexus',
            description: 'Monitor all client instances, manage global subscriptions, and deploy updates.',
            icon: BuildingOfficeIcon,
            href: '/admin/clients',
            color: 'from-indigo-500/20 to-purple-500/20'
        },
        {
            title: 'Economy Matrix',
            description: 'Hyper-scale subscription tiers, dynamic pricing, and global billing cycles.',
            icon: CreditCardIcon,
            href: '/admin/plans',
            color: 'from-orange-500/20 to-amber-500/20'
        },
        {
            title: 'Deep Analytics',
            description: 'Real-time platform telemetry, API throughput, and advanced failure detection.',
            icon: ChartBarIcon,
            href: '/admin/analytics',
            color: 'from-emerald-500/20 to-teal-500/20'
        },
        {
            title: 'Global Logic',
            description: 'System environment variables, secure SMTP clusters, and security protocols.',
            icon: Cog6ToothIcon,
            href: '/admin/settings',
            color: 'from-blue-500/20 to-cyan-500/20'
        },
    ];

    return (
        <Layout>
            <div ref={containerRef} className="relative min-h-screen bg-[#0D1117] text-white selection:bg-primary/30 overflow-hidden">
                {/* Background Decor */}
                <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute inset-0 bg-[url('/images/noise.svg')] opacity-[0.03] mix-blend-overlay"></div>
                    <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-primary/5 via-transparent to-transparent"></div>
                    <div className="absolute -top-[20%] -right-[10%] w-[600px] h-[600px] bg-primary/5 blur-[120px] rounded-full animate-pulse-slow"></div>
                    <div className="absolute -bottom-[20%] -left-[10%] w-[600px] h-[600px] bg-indigo-600/5 blur-[120px] rounded-full"></div>
                </div>

                <div className="relative z-10 container-custom py-12 space-y-16">
                    {/* Header */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex flex-col md:flex-row md:items-end justify-between gap-6"
                    >
                        <div>
                            <div className="flex items-center gap-3 mb-4">
                                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-orange-600 flex items-center justify-center shadow-glow-sm">
                                    <CommandLineIcon className="h-6 w-6 text-black" />
                                </div>
                                <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                                <span className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.4em] font-mono">Real-Time Core Active</span>
                            </div>
                            <h1 className="text-5xl md:text-6xl font-black text-white tracking-tighter uppercase leading-none">
                                Super Admin <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-orange-600">Command Center</span>
                            </h1>
                        </div>

                        <div className="flex items-center gap-4 bg-white/5 border border-white/10 rounded-2xl px-6 py-4 backdrop-blur-md">
                            <div className="text-right">
                                <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest leading-none mb-1">Last Sync</p>
                                <p className="text-sm font-black text-white font-mono">12:44:02 UTC</p>
                            </div>
                            <div className="h-8 w-px bg-white/10 mx-2" />
                            <motion.button
                                whileHover={{ rotate: 180 }}
                                transition={{ duration: 0.5 }}
                                onClick={() => window.location.reload()}
                                className="h-10 w-10 flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 transition-colors"
                            >
                                <ArrowPathIcon className="h-5 w-5 text-gray-400" />
                            </motion.button>
                        </div>
                    </motion.div>

                    {/* Stats Grid */}
                    <motion.div
                        variants={{
                            animate: { transition: { staggerChildren: 0.1 } }
                        }}
                        initial="initial"
                        animate="animate"
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
                    >
                        {statCards.map((stat, idx) => (
                            <StatCard key={idx} {...stat} loading={loading} />
                        ))}
                    </motion.div>

                    {/* Analytics Core */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            className="lg:col-span-2 relative group"
                        >
                            <Card className="p-8 bg-[#161B22]/60 backdrop-blur-3xl border-white/5 rounded-[2.5rem] h-[450px] flex flex-col">
                                <div className="flex items-center justify-between mb-8">
                                    <div>
                                        <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.3em] mb-1">Platform Revenue</h3>
                                        <p className="text-3xl font-black text-white tracking-tighter uppercase">Economy Pulse</p>
                                    </div>
                                    <div className="flex gap-2">
                                        {['24H', '7D', '30D', 'ALL'].map(t => (
                                            <button key={t} className="px-3 py-1.5 rounded-lg text-[9px] font-black tracking-widest bg-white/5 hover:bg-primary hover:text-black transition-all border border-white/5">
                                                {t}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div className="flex-1 mt-4">
                                    <Line data={revenueChartData} options={{
                                        ...chartOptions,
                                        scales: {
                                            x: {
                                                display: true,
                                                grid: { display: false },
                                                ticks: { color: '#4B5563', font: { size: 10, weight: 'bold' } }
                                            },
                                            y: {
                                                display: true,
                                                grid: { color: 'rgba(255,255,255,0.03)' },
                                                ticks: { color: '#4B5563', font: { size: 10, weight: 'bold' } }
                                            }
                                        }
                                    }} />
                                </div>
                            </Card>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            className="space-y-8"
                        >
                            <Card className="p-8 bg-[#161B22]/60 backdrop-blur-3xl border-white/5 rounded-[2.5rem] h-full flex flex-col">
                                <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.3em] mb-6">Client Distribution</h3>
                                <div className="flex-1 min-h-[250px] relative flex items-center justify-center">
                                    <Doughnut
                                        data={{
                                            labels: ['Production', 'Staging', 'Trial'],
                                            datasets: [{
                                                data: [12, 4, 8],
                                                backgroundColor: ['#FF7A00', '#6366F1', '#10B981'],
                                                borderWidth: 0,
                                                hoverOffset: 10
                                            }]
                                        }}
                                        options={{
                                            ...chartOptions,
                                            cutout: '75%',
                                            plugins: { legend: { display: false } }
                                        }}
                                    />
                                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                        <p className="text-4xl font-black text-white tracking-tighter">24</p>
                                        <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest">Active Instances</p>
                                    </div>
                                </div>
                                <div className="mt-8 space-y-4">
                                    {[
                                        { label: 'Production', val: '12', col: 'bg-primary' },
                                        { label: 'Staging Environment', val: '4', col: 'bg-indigo-500' },
                                        { label: 'Evaluation Phase', val: '8', col: 'bg-emerald-500' }
                                    ].map((l, i) => (
                                        <div key={i} className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className={`h-2 w-2 rounded-full ${l.col}`} />
                                                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{l.label}</span>
                                            </div>
                                            <span className="text-xs font-black text-white font-mono">{l.val}</span>
                                        </div>
                                    ))}
                                </div>
                            </Card>
                        </motion.div>
                    </div>

                    {/* Terminal / Modules Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pb-20">
                        {modules.map((module, idx) => (
                            <QuickLinkCard key={idx} {...module} />
                        ))}
                    </div>
                </div>

                {/* Footer Decor */}
                <div className="absolute bottom-0 left-0 right-0 p-8 flex justify-center opacity-20 pointer-events-none">
                    <div className="flex items-center gap-6">
                        <ShieldCheckIcon className="h-6 w-6 text-primary" />
                        <span className="text-[8px] font-black text-gray-500 uppercase tracking-[0.5em]">Classified Syndicate Access Level 10</span>
                        <div className="h-1 w-32 bg-white/5 rounded-full" />
                    </div>
                </div>
            </div>

            <style jsx global>{`
                .shadow-glow { box-shadow: 0 0 50px -10px rgba(255, 122, 0, 0.4); }
                .shadow-glow-sm { box-shadow: 0 0 20px -5px rgba(255, 122, 0, 0.3); }
                .container-custom { max-width: 1400px; margin: 0 auto; px: 2rem; }
                @keyframes pulse-slow {
                    0%, 100% { opacity: 0.05; transform: scale(1); }
                    50% { opacity: 0.1; transform: scale(1.1); }
                }
                .animate-pulse-slow { animation: pulse-slow 10s ease-in-out infinite; }
            `}</style>
        </Layout>
    );
}
