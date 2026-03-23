import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { useAuth } from '../../contexts/AuthContext';
import { useRouter } from 'next/router';
import { metaAdsAPI } from '../../utils/api';
import { motion } from 'framer-motion';
import {
    MegaphoneIcon,
    CurrencyRupeeIcon,
    CursorArrowRaysIcon,
    UserPlusIcon,
    ChartBarIcon,
    RocketLaunchIcon,
    AdjustmentsHorizontalIcon,
    ArrowPathIcon,
    PlusIcon
} from '@heroicons/react/24/outline';

export default function MetaAds() {
    const [campaigns, setCampaigns] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/');
        } else if (user) {
            fetchCampaigns();
        }
    }, [user, authLoading]);

    const fetchCampaigns = async () => {
        try {
            const res = await metaAdsAPI.getCampaigns();
            const data = res.data;
            setCampaigns(Array.isArray(data) ? data : (data.data || []));
            setLoading(false);
        } catch (error) {
            console.error(error);
            setCampaigns([]);
            setLoading(false);
        }
    };

    if (loading || authLoading) {
        return (
            <Layout>
                <div className="flex items-center justify-center h-screen">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary shadow-[0_0_15px_rgba(249,115,22,0.5)]"></div>
                </div>
            </Layout>
        );
    }

    const totalActive = campaigns.filter(c => c.status === 'ACTIVE').length;
    const totalSpend = campaigns.reduce((acc, curr) => acc + Number(curr.spend || 0), 0);
    const totalClicks = campaigns.reduce((acc, curr) => acc + Number(curr.clicks || 0), 0);
    const avgCpc = totalClicks > 0 ? (totalSpend / totalClicks) : 0;

    return (
        <Layout>
            <div className="relative min-h-screen bg-white text-slate-900 selection:bg-blue-100 overflow-x-hidden font-sans">
                {/* Ambient Effects */}
                <div className="fixed inset-0 pointer-events-none z-0">
                    <div className="absolute top-0 right-0 w-[1000px] h-[1000px] bg-blue-50/20 blur-[130px] rounded-full -translate-y-1/2 translate-x-1/2 opacity-70" />
                    <div className="absolute bottom-0 left-0 w-[800px] h-[800px] bg-indigo-50/20 blur-[120px] rounded-full translate-y-1/2 -translate-x-1/2 opacity-50" />
                </div>

                <div className="relative z-10 space-y-8 content-container animate-fade-in py-12">
                    {/* Header Section */}
                    <div className="bg-white/40 backdrop-blur-2xl ring-1 ring-slate-100 rounded-[3rem] p-10 md:p-12 shadow-2xl shadow-blue-900/5">
                        <div className="flex flex-col gap-10 lg:flex-row lg:items-center lg:justify-between">
                            <div className="text-left">
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="h-10 w-10 bg-primary/10 rounded-2xl flex items-center justify-center text-primary ring-1 ring-primary/20">
                                        <MegaphoneIcon className="h-6 w-6 stroke-[2.5]" />
                                    </div>
                                    <span className="text-[10px] font-black uppercase tracking-[0.4em] text-primary">Marketing Engine</span>
                                </div>
                                <h1 className="text-5xl font-black text-slate-900 tracking-tighter italic uppercase">
                                    Meta Ads <span className="text-primary not-italic">Manager</span>
                                </h1>
                                <p className="text-sm font-medium text-slate-400 mt-5 max-w-2xl leading-relaxed">
                                    Command center for Facebook and Instagram acquisitions. Sync conversion pixels and scale your reach.
                                </p>
                            </div>
                            <div className="flex flex-wrap gap-4 items-center">
                                <motion.button
                                    whileHover={{ scale: 1.05, y: -2 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => router.push('/wa-marketing/meta-ads/new')}
                                    className="px-12 py-5 bg-primary text-white rounded-[2rem] text-[10px] font-black uppercase tracking-[0.3em] shadow-2xl shadow-blue-200 hover:bg-blue-600 transition-all flex items-center gap-4"
                                >
                                    <PlusIcon className="h-4 w-4 stroke-[4]" />
                                    Initialize Campaign
                                </motion.button>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {[
                            { title: 'Active Reach', val: `${totalActive} CAMPAIGNS`, sub: 'Real-time telemetry', icon: MegaphoneIcon, color: 'text-blue-500', bg: 'bg-blue-50/50' },
                            { title: 'Total Capital', val: `₹${totalSpend.toLocaleString()}`, sub: 'Budget allocation', icon: CurrencyRupeeIcon, color: 'text-emerald-600', bg: 'bg-emerald-50/50' },
                            { title: 'Signal Clicks', val: totalClicks.toLocaleString(), sub: 'Traffic throughput', icon: CursorArrowRaysIcon, color: 'text-indigo-600', bg: 'bg-indigo-50/50' },
                            { title: 'Efficiency (CPC)', val: `₹${avgCpc.toFixed(2)}`, sub: 'Cost per signal', icon: ChartBarIcon, color: 'text-orange-500', bg: 'bg-orange-50/50' },
                        ].map((stat, i) => (
                            <motion.div
                                key={i}
                                whileHover={{ y: -5 }}
                                className="bg-white ring-1 ring-slate-100 rounded-3xl p-6 shadow-sm hover:shadow-2xl hover:shadow-blue-900/5 transition-all duration-300 group"
                            >
                                <div className="flex items-start justify-between">
                                    <div className="text-left">
                                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2">{stat.title}</p>
                                        <p className="text-2xl font-black text-slate-900 tracking-tighter italic">{stat.val}</p>
                                        <p className="text-[10px] font-bold text-slate-400 mt-2 flex items-center gap-1.5 opacity-60">
                                            <span className="h-1.5 w-1.5 rounded-full bg-primary/20 animate-pulse" />
                                            {stat.sub}
                                        </p>
                                    </div>
                                    <div className={`rounded-[1.25rem] ${stat.bg} p-4 ring-1 ring-slate-100 group-hover:ring-primary/20 transition-all duration-300 ${stat.color}`}>
                                        <stat.icon className="h-6 w-6 stroke-[2]" />
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    <div className="space-y-6">
                        {campaigns.map((campaign) => (
                            <motion.div
                                key={campaign.id}
                                whileHover={{ y: -4 }}
                                className="bg-white/60 backdrop-blur-sm ring-1 ring-slate-100 rounded-[2.5rem] p-8 hover:shadow-2xl hover:shadow-blue-900/5 transition-all duration-500 group"
                            >
                                <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between text-left">
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-4 mb-3">
                                            <h3 className="text-xl font-black text-slate-900 italic tracking-tighter uppercase truncate">
                                                {campaign.name || 'Protocol_Unnamed'}
                                            </h3>
                                            <div className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest ring-1 flex items-center gap-2 ${campaign.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-600 ring-emerald-100' :
                                                    campaign.status === 'PAUSED' ? 'bg-amber-50 text-amber-600 ring-amber-100' :
                                                        'bg-slate-50 text-slate-400 ring-slate-100'
                                                }`}>
                                                <div className={`h-1.5 w-1.5 rounded-full ${campaign.status === 'ACTIVE' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
                                                {campaign.status}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                            <span className="flex items-center gap-1.5"><AdjustmentsHorizontalIcon className="h-3.5 w-3.5 mt-[-2px]" /> CAMPAIGN_NODE_{campaign.id}</span>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap gap-3 min-w-[360px]">
                                        {[
                                            { label: 'Capital Spent', val: `₹${campaign.spend.toLocaleString()}`, color: 'text-slate-900', bg: 'bg-white', icon: CurrencyRupeeIcon },
                                            { label: 'Interaction', val: campaign.clicks, color: 'text-primary', bg: 'bg-blue-50/50', icon: CursorArrowRaysIcon },
                                            { label: 'Signal Leads', val: campaign.leads, color: 'text-emerald-600', bg: 'bg-emerald-50/50', icon: UserPlusIcon },
                                        ].map((stat, i) => (
                                            <div key={i} className={`flex-1 min-w-[100px] ${stat.bg} ring-1 ring-slate-100 rounded-2xl px-5 py-4 text-center group-hover:ring-primary/10 transition-all`}>
                                                <div className="flex items-center justify-center gap-2 mb-1">
                                                    <stat.icon className={`h-3 w-3 ${stat.color}`} />
                                                    <p className="text-[8px] font-black uppercase tracking-[0.2em] text-slate-400">{stat.label}</p>
                                                </div>
                                                <p className={`text-sm font-black ${stat.color} tracking-tight`}>{stat.val}</p>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="flex items-center gap-4">
                                        <motion.button
                                            whileHover={{ scale: 1.05 }}
                                            whileTap={{ scale: 0.95 }}
                                            onClick={() => router.push(`/wa-marketing/meta-ads/${campaign.id}`)}
                                            className="h-11 px-8 bg-slate-50 text-slate-500 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-primary hover:text-white transition-all flex items-center gap-2.5 shadow-sm"
                                        >
                                            View Insights <RocketLaunchIcon className="h-4 w-4 stroke-[2.5]" />
                                        </motion.button>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>
        </Layout>
    );
}
