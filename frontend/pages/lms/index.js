import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useQuery } from '@tanstack/react-query';
import Layout from '../../components/Layout';
import { metaAdsAPI, leadsAPI, internalLeadsAPI } from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import { formatDistanceToNow } from 'date-fns';
import {
    CalendarIcon,
    PlusIcon,
    ArrowPathIcon,
    UsersIcon,
    MegaphoneIcon,
    EnvelopeIcon,
    ChevronRightIcon,
    ArrowTrendingUpIcon,
    ChartBarIcon,
    AdjustmentsHorizontalIcon,
    BoltIcon,
    ShieldCheckIcon,
    CursorArrowRaysIcon
} from '@heroicons/react/24/outline';
import { motion, AnimatePresence } from 'framer-motion';

const KPICard = ({ title, value, subValue, icon: Icon, color, delay }) => {
    return (
        <div className="bg-white border border-slate-200 rounded-sm p-5 shadow-sm transition-colors hover:border-slate-300 group">
            <div className="flex justify-between items-start mb-3">
                <div className="p-2 rounded bg-slate-50 border border-slate-100 text-primary">
                    <Icon className="h-5 w-5" />
                </div>
                {subValue && (
                    <span className="text-[10px] font-medium text-primary bg-primary/5 px-2 py-0.5 rounded-sm border border-primary/20 uppercase tracking-wide">
                        {subValue}
                    </span>
                )}
            </div>
            <div>
                <p className="text-xs font-medium text-slate-500 mb-1">{title}</p>
                <h3 className="text-2xl font-semibold text-slate-900">{value}</h3>
            </div>
        </div>
    );
};

export default function LMSDashboard() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();

    // 1. Fetch Facebook Pages (for active campaigns count)
    const { data: pages = [] } = useQuery({
        queryKey: ['facebook-pages'],
        queryFn: async () => {
            const res = await metaAdsAPI.getPages();
            return res.data?.data || [];
        },
        enabled: !!user,
        refetchInterval: 10000,
    });

    // 2. Fetch Lead Stats Overview
    const { data: statsData } = useQuery({
        queryKey: ['lead-stats-overview'],
        queryFn: async () => {
            const res = await leadsAPI.getStats();
            return res.data?.data || {};
        },
        enabled: !!user,
        refetchInterval: 5000,
    });

    // 3. Fetch Stage Metadata (Dynamic Pipeline)
    const { data: stages = [] } = useQuery({
        queryKey: ['lead-stage-metadata'],
        queryFn: async () => {
            const res = await leadsAPI.getStageMetadata();
            return res.data?.data || [];
        },
        enabled: !!user,
    });

    // 4. Fetch Recent Activity
    const { data: recentLeads = [] } = useQuery({
        queryKey: ['recent-leads'],
        queryFn: async () => {
            const res = await internalLeadsAPI.getLeads({ limit: 5, sort: '-created_at' });
            return res.data?.data || [];
        },
        enabled: !!user,
        refetchInterval: 5000,
    });

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/');
        }
    }, [user, authLoading]);

    if (authLoading) {
        return (
            <Layout>
                <div className="flex h-screen items-center justify-center bg-background">
                    <div className="h-10 w-10 border-4 border-primary/10 border-t-primary rounded-full animate-spin" />
                </div>
            </Layout>
        );
    }

    const metrics = statsData?.stats || {};
    const totalLeads = metrics.total || 0;
    const todayLeads = metrics.today || 0;
    const conversionRate = metrics.conversion_rate || 0;
    const activeCampaigns = pages.length || 0;

    // Chart Data Preparation
    const sources = statsData?.by_status?.sort((a, b) => b.count - a.count).slice(0, 5) || [];
    const maxCount = Math.max(...sources.map(s => s.count), 1);

    return (
        <Layout>
            <Head>
                <title>LMS | Lead management dashboard | RealNext</title>
            </Head>

            <div className="relative min-h-screen bg-slate-50 text-slate-900 overflow-x-hidden">
                <div className="relative z-10 flex flex-col h-screen overflow-hidden">
                    {/* Header */}
                    <header className="h-16 border-b border-slate-200 bg-white px-8 flex items-center justify-between shrink-0 sticky top-0 z-50">
                        <div className="flex items-center gap-4">
                            <h1 className="text-xl font-semibold text-slate-900">
                                LMS Overview
                            </h1>
                            <div className="flex items-center gap-2">
                                <div className="h-2 w-2 rounded-full bg-emerald-500" />
                                <span className="text-xs font-medium text-slate-500">System Online</span>
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="hidden xl:flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-sm px-3 py-1.5 shadow-sm">
                                <p className="text-xs font-medium text-slate-500">Status: </p>
                                <div className="flex items-center gap-1.5">
                                    <span className="text-xs font-semibold text-slate-900">Authorized</span>
                                    <ShieldCheckIcon className="h-4 w-4 text-emerald-600" />
                                </div>
                            </div>
                            <button
                                onClick={() => router.push('/lms/leads/new')}
                                className="bg-primary text-white px-4 py-2 rounded-sm text-sm font-medium shadow-sm hover:bg-blue-600 transition-colors flex items-center gap-2"
                            >
                                <PlusIcon className="h-4 w-4" />
                                New Lead
                            </button>
                        </div>
                    </header>

                    {/* Main Scrollable Content */}
                    <main className="flex-1 overflow-y-auto p-8 scrollbar-hide">
                        <div className="max-w-7xl mx-auto space-y-10 pb-12">

                            {/* KPI Row */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                <KPICard
                                    title="Total pipeline"
                                    value={totalLeads.toLocaleString()}
                                    subValue="All time"
                                    icon={UsersIcon}
                                    color="primary"
                                    delay={0.1}
                                />
                                <KPICard
                                    title="Active campaigns"
                                    value={activeCampaigns}
                                    subValue="Live"
                                    icon={MegaphoneIcon}
                                    color="blue-500"
                                    delay={0.2}
                                />
                                <KPICard
                                    title="Conversion rate"
                                    value={`${conversionRate}%`}
                                    subValue="Growth"
                                    icon={ArrowTrendingUpIcon}
                                    color="emerald-500"
                                    delay={0.3}
                                />
                                <KPICard
                                    title="Today's intake"
                                    value={todayLeads}
                                    subValue="Recent"
                                    icon={BoltIcon}
                                    color="orange-500"
                                    delay={0.4}
                                />
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                                {/* Left Side: Pipeline & Activity */}
                                <div className="lg:col-span-8 space-y-10">

                                    {/* Lead Pipeline */}
                                    <section className="bg-white border border-slate-200 rounded-sm p-6 shadow-sm">
                                        <div className="flex justify-between items-center mb-6">
                                            <div>
                                                <h3 className="text-lg font-semibold text-slate-900">Active Pipeline</h3>
                                                <p className="text-sm text-slate-500 mt-1">Status of current workflows</p>
                                            </div>
                                            <button
                                                onClick={() => router.push('/lms/lead-center')}
                                                className="text-sm font-medium text-primary hover:text-blue-700 transition-colors flex items-center gap-1"
                                            >
                                                Lead Center <ChevronRightIcon className="h-4 w-4" />
                                            </button>
                                        </div>

                                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                                            {stages.length > 0 ? stages.map((stage) => (
                                                <div
                                                    key={stage.name}
                                                    onClick={() => router.push(`/lms/lead-center`)}
                                                    className="bg-slate-50 border border-slate-200 rounded-sm p-4 hover:border-slate-300 transition-colors cursor-pointer group/stage shadow-sm flex flex-col justify-between"
                                                >
                                                    <div>
                                                        <div className="h-1 w-8 rounded-sm mb-4" style={{ backgroundColor: stage.color || '#0078D4' }}></div>
                                                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">{stage.name}</p>
                                                    </div>
                                                    <div className="mt-4">
                                                        <span className="text-2xl font-semibold text-slate-900">{stage.count}</span>
                                                    </div>
                                                </div>
                                            )) : (
                                                <div className="col-span-full py-12 text-center text-slate-500 font-medium text-sm">
                                                    No pipeline stages found
                                                </div>
                                            )}
                                        </div>
                                    </section>

                                    {/* Middle Charts */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="bg-white border border-slate-200 rounded-sm p-6 shadow-sm">
                                            <h3 className="text-sm font-semibold text-slate-900 mb-6">Lead Distribution</h3>
                                            <div className="space-y-5">
                                                {sources.length > 0 ? sources.map((src, i) => {
                                                    const perc = (src.count / maxCount) * 100;
                                                    return (
                                                        <div key={i} className="space-y-2">
                                                            <div className="flex justify-between items-center text-xs">
                                                                <span className="text-slate-600 font-medium">{src.status || 'Unknown'}</span>
                                                                <span className="text-slate-900 font-semibold">{src.count} leads</span>
                                                            </div>
                                                            <div className="h-1.5 w-full bg-slate-100 rounded-sm overflow-hidden">
                                                                <motion.div
                                                                    initial={{ width: 0 }}
                                                                    animate={{ width: `${perc}%` }}
                                                                    transition={{ delay: 0.2, duration: 0.8, ease: "easeOut" }}
                                                                    className="h-full bg-primary rounded-sm shadow-sm"
                                                                ></motion.div>
                                                            </div>
                                                        </div>
                                                    );
                                                }) : (
                                                    <p className="text-slate-500 text-center py-8 text-sm">No performance data available</p>
                                                )}
                                            </div>
                                        </div>

                                        <div className="bg-white border border-slate-200 rounded-sm p-6 shadow-sm relative overflow-hidden flex flex-col justify-between">
                                            <h3 className="text-sm font-semibold text-slate-900 mb-6">Engagement Trends</h3>
                                            <div className="h-32 relative flex items-end justify-between gap-2 mt-2">
                                                {[30, 45, 20, 60, 40, 80, 50, 90, 70, 100].map((h, i) => (
                                                    <motion.div
                                                        key={i}
                                                        initial={{ height: 0 }}
                                                        animate={{ height: `${h}%` }}
                                                        transition={{ delay: 0.5 + i * 0.05, duration: 0.8, ease: "easeOut" }}
                                                        className="flex-1 bg-blue-50/50 rounded-t-sm group relative overflow-hidden border border-blue-100 border-b-0"
                                                    >
                                                        <div className="absolute inset-0 bg-blue-100 scale-y-0 group-hover:scale-y-100 transition-transform origin-bottom duration-300"></div>
                                                    </motion.div>
                                                ))}
                                            </div>
                                            <div className="pt-4 mt-6 border-t border-slate-100 flex justify-between text-xs font-semibold text-slate-500">
                                                <span>Traffic History</span>
                                                <span className="text-emerald-600">Stable</span>
                                                <span>Real-time</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Right Side: Actions & Recent */}
                                <div className="lg:col-span-4 space-y-10">
                                    {/* Action Panel */}
                                    <section className="bg-white border border-slate-200 rounded-sm p-6 shadow-sm space-y-4">
                                        <h3 className="text-sm font-semibold text-slate-900 mb-2">Management Tools</h3>
                                        {[
                                            { label: 'Lead Center', sub: 'Pipeline overview', icon: AdjustmentsHorizontalIcon, href: '/lms/lead-center' },
                                            { label: 'Follow-ups', sub: 'Pending tasks', icon: CalendarIcon, href: '/lms/followups' },
                                            { label: 'Integrations', sub: 'Hub settings', icon: CursorArrowRaysIcon, href: '/lms/manager' },
                                        ].map((act) => (
                                            <button
                                                key={act.label}
                                                onClick={() => router.push(act.href)}
                                                className="w-full flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-sm hover:border-slate-300 transition-colors group shadow-sm"
                                            >
                                                <div className="flex items-center gap-3 text-left">
                                                    <div className="h-9 w-9 bg-white border border-slate-200 flex items-center justify-center rounded-sm text-primary shadow-sm">
                                                        <act.icon className="h-4 w-4" />
                                                    </div>
                                                    <div className="flex flex-col">
                                                        <span className="text-sm font-semibold text-slate-900">{act.label}</span>
                                                        <span className="text-xs font-medium text-slate-500 mt-0.5">{act.sub}</span>
                                                    </div>
                                                </div>
                                                <ChevronRightIcon className="h-4 w-4 text-slate-400 group-hover:text-primary transition-colors" />
                                            </button>
                                        ))}
                                    </section>

                                    {/* Activity Feed */}
                                    <section className="bg-white border border-slate-200 rounded-sm p-6 shadow-sm flex-1 overflow-hidden relative">
                                        <div className="flex justify-between items-center mb-5">
                                            <h3 className="text-sm font-semibold text-slate-900">Recent Activity</h3>
                                            <div className="flex items-center gap-1.5">
                                                <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></div>
                                                <span className="text-xs font-medium text-emerald-600">Live</span>
                                            </div>
                                        </div>
                                        <div className="space-y-3">
                                            {recentLeads.length > 0 ? recentLeads.map((lead) => (
                                                <div
                                                    key={lead._id || lead.id}
                                                    className="flex gap-3 group cursor-pointer relative items-center p-3 bg-slate-50 border border-slate-200 rounded-sm hover:border-slate-300 transition-colors shadow-sm"
                                                    onClick={() => router.push(`/lms/lead-center`)}
                                                >
                                                    <div className="h-9 w-9 bg-white border border-slate-200 flex items-center justify-center rounded-sm shrink-0 text-primary shadow-sm">
                                                        <span className="text-sm font-semibold">{lead.name.charAt(0)}</span>
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-sm font-semibold text-slate-900 truncate">{lead.name}</p>
                                                        <div className="flex items-center gap-1.5 mt-0.5">
                                                            <span className="text-xs font-medium text-slate-500">{formatDistanceToNow(new Date(lead.created_at), { addSuffix: true })}</span>
                                                            <div className="h-1 w-1 rounded-full bg-slate-300"></div>
                                                            <span className="text-xs font-semibold text-primary">{lead.source || 'Direct Entry'}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            )) : (
                                                <div className="py-12 text-center">
                                                    <p className="text-slate-500 text-sm">No recent activity detected</p>
                                                </div>
                                            )}
                                        </div>
                                    </section>
                                </div>
                            </div>

                        </div>
                    </main>
                </div>
            </div>
        </Layout>
    );
}

