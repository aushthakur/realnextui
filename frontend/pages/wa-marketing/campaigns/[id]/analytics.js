import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../../../components/Layout';
import { useAuth } from '../../../../contexts/AuthContext';
import { campaignsAPI } from '../../../../utils/api';
import toast from 'react-hot-toast';
import {
    ArrowLeftIcon,
    ChartBarIcon,
    CursorArrowRaysIcon,
    EnvelopeIcon,
    EnvelopeOpenIcon,
    NoSymbolIcon,
    ArrowPathIcon,
    ChatBubbleLeftRightIcon,
    ExclamationTriangleIcon,
    ClockIcon,
    InformationCircleIcon
} from '@heroicons/react/24/outline';
import { Card, CardHeader, CardTitle, CardContent } from '../../../../components/ui/Card';

const StatCard = ({ title, value, icon: Icon, color, subtitle }) => (
    <div className="bg-card border border-border/50 rounded-xl p-5 shadow-soft hover:border-primary/30 transition-colors">
        <div className="flex items-start justify-between">
            <div>
                <p className="text-sm font-medium text-gray-400 truncate">{title}</p>
                <div className="flex items-baseline mt-2">
                    <p className="text-2xl font-bold text-white font-display">{value}</p>
                </div>
                {subtitle && <p className="text-[11px] text-gray-500 mt-1">{subtitle}</p>}
            </div>
            <div className={`p-3 rounded-lg bg-${color}/10 text-${color}`}>
                <Icon className="h-6 w-6" />
            </div>
        </div>
    </div>
);

const parseFailureReason = (rawError) => {
    if (!rawError) return 'Unknown error';

    // Some logs store nested JSON as string. Try to parse progressively.
    let parsed = rawError;
    try {
        parsed = typeof rawError === 'string' ? JSON.parse(rawError) : rawError;
    } catch {
        return String(rawError);
    }

    const details = parsed?.error?.error_data?.details;
    const message = parsed?.error?.message;
    return details || message || String(rawError);
};

export default function CampaignAnalytics() {
    const router = useRouter();
    const { id } = router.query;
    const { user, loading: authLoading } = useAuth();

    const [campaign, setCampaign] = useState(null);
    const [responses, setResponses] = useState([]);
    const [statsSummary, setStatsSummary] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [responseQuery, setResponseQuery] = useState('');
    const [activityStatusFilter, setActivityStatusFilter] = useState('all');
    const [failedOnlyFilter, setFailedOnlyFilter] = useState('all');
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');
    const [lastRefreshedAt, setLastRefreshedAt] = useState(null);

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/');
        } else if (user && id) {
            fetchData();
        }
    }, [user, authLoading, id]);

    useEffect(() => {
        setResponseQuery(typeof router.query?.flt_reply_search === 'string' ? router.query.flt_reply_search : '');
        setActivityStatusFilter(typeof router.query?.flt_activity_status === 'string' ? router.query.flt_activity_status : 'all');
        setFailedOnlyFilter(typeof router.query?.flt_failed_only === 'string' ? router.query.flt_failed_only : 'all');
        setFromDate(typeof router.query?.flt_from === 'string' ? router.query.flt_from : '');
        setToDate(typeof router.query?.flt_to === 'string' ? router.query.flt_to : '');
    }, [router.query?.flt_reply_search, router.query?.flt_activity_status, router.query?.flt_failed_only, router.query?.flt_from, router.query?.flt_to]);

    const fetchData = async () => {
        const isFirstLoad = !campaign;
        if (!isFirstLoad) setRefreshing(true);

        try {
            const [campaignRes, responsesRes, statsRes] = await Promise.all([
                campaignsAPI.getCampaign(id),
                campaignsAPI.getResponses(id).catch(() => ({ data: { success: true, data: [] } })),
                campaignsAPI.getCampaignStats(id).catch(() => null)
            ]);

            const campaignData = campaignRes?.data?.data || null;
            const responsesData = responsesRes?.data?.data || [];
            const statsEndpointData = statsRes?.data?.data || null;

            setCampaign(campaignData);
            setResponses(Array.isArray(responsesData) ? responsesData : []);
            setStatsSummary(statsEndpointData);
            setLastRefreshedAt(new Date());
        } catch (error) {
            console.error('Failed to fetch analytics:', error);
            toast.error('Failed to load analytics data');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const logs = useMemo(() => {
        return Array.isArray(campaign?.logs) ? campaign.logs : [];
    }, [campaign]);

    const computedStats = useMemo(() => {
        const campaignStats = campaign?.stats || {};
        const summary = statsSummary || {};

        const sent = Number(campaignStats.sent || summary.sent || campaign?.sent_count || 0);
        const delivered = Number(campaignStats.delivered || summary.delivered || campaign?.delivered_count || 0);
        const read = Number(campaignStats.read || summary.read || campaign?.read_count || 0);
        const failed = Number(campaignStats.failed || summary.failed || campaign?.failed_count || 0);

        const totalMessages = Math.max(sent, delivered + failed, read, 0);
        const base = totalMessages > 0 ? totalMessages : 1;

        return {
            sent,
            delivered,
            read,
            failed,
            deliveryRate: summary.delivery_rate || ((delivered / base) * 100).toFixed(1),
            readRate: summary.read_rate || ((read / base) * 100).toFixed(1),
            failureRate: summary.failure_rate || ((failed / base) * 100).toFixed(1)
        };
    }, [campaign, statsSummary]);

    const filteredResponses = useMemo(() => {
        return responses.filter((msg) => {
            const msgTs = msg.timestamp ? new Date(msg.timestamp) : null;
            const afterFrom = !fromDate || (msgTs && msgTs >= new Date(fromDate));
            const beforeTo = !toDate || (msgTs && msgTs <= new Date(`${toDate}T23:59:59`));
            if (!afterFrom || !beforeTo) return false;

            if (failedOnlyFilter === 'yes') return false;
            const query = responseQuery.toLowerCase();
            const matchesSearch = !responseQuery || (msg.phone_number || '').toLowerCase().includes(query) || (msg.body || '').toLowerCase().includes(query);
            const matchesStatus = activityStatusFilter === 'all' || activityStatusFilter === 'incoming';
            return matchesSearch && matchesStatus;
        });
    }, [responses, responseQuery, activityStatusFilter, failedOnlyFilter, fromDate, toDate]);

    const failureInsights = useMemo(() => {
        const failedLogs = logs.filter((log) => (log.status || '').toLowerCase() === 'failed');
        const grouped = {};

        failedLogs.forEach((log) => {
            const reason = parseFailureReason(log.error);
            grouped[reason] = (grouped[reason] || 0) + 1;
        });

        const topReasons = Object.entries(grouped)
            .map(([reason, count]) => ({ reason, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 5);

        return {
            failedLogs,
            topReasons
        };
    }, [logs]);
    const recentActivity = useMemo(() => {
        return logs
            .map((log) => ({
                id: log._id || `${log.contact_id || 'contact'}-${log.timestamp}` ,
                status: (log.status || 'unknown').toLowerCase(),
                contact: log.contact_number || log.phone || log.number || log.contact_id || 'Unknown contact',
                timestamp: log.timestamp,
                detail: log.error ? parseFailureReason(log.error) : null
            }))
            .sort((a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0))
            .slice(0, 10);
    }, [logs]);

    const filteredActivity = useMemo(() => {
        const fromBoundary = fromDate ? new Date(fromDate) : null;
        const toBoundary = toDate ? new Date(`${toDate}T23:59:59`) : null;
        const q = responseQuery.toLowerCase();
        return recentActivity.filter((item) =>
            (!fromBoundary || (item.timestamp && new Date(item.timestamp) >= fromBoundary)) &&
            (!toBoundary || (item.timestamp && new Date(item.timestamp) <= toBoundary)) &&
            (activityStatusFilter === 'all' || item.status === activityStatusFilter) &&
            (failedOnlyFilter === 'all' ||
                (failedOnlyFilter === 'yes' && item.status === 'failed') ||
                (failedOnlyFilter === 'no' && item.status !== 'failed')) &&
            (
                !responseQuery ||
                (item.contact || '').toLowerCase().includes(q) ||
                (item.status || '').toLowerCase().includes(q) ||
                (item.detail || '').toLowerCase().includes(q)
            )
        );
    }, [recentActivity, responseQuery, activityStatusFilter, failedOnlyFilter, fromDate, toDate]);

    if (authLoading || loading) {
        return (
            <Layout>
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                </div>
            </Layout>
        );
    }

    if (!campaign) {
        return (
            <Layout>
                <div className="text-center py-12">
                    <h2 className="text-2xl font-bold text-white">Campaign Not Found</h2>
                    <button onClick={() => router.back()} className="mt-4 text-primary hover:text-primary/80">
                        Go Back
                    </button>
                </div>
            </Layout>
        );
    }

    const uniqueResponders = [...new Set(responses.map(r => r.phone_number))].length;
    const totalRecipients = Number(campaign.total_contacts || campaign.total_recipients || campaign.recipient_count || 0);
    const responseRate = totalRecipients > 0 ? ((uniqueResponders / totalRecipients) * 100).toFixed(1) : '0.0';


    const hasStatsMismatch = statsSummary && Number(statsSummary.failed || 0) !== Number(campaign?.stats?.failed || 0);

    const stats = [
        { name: 'Sent', value: computedStats.sent, icon: EnvelopeIcon, color: 'blue-500', subtitle: `${computedStats.deliveryRate}% delivery` },
        { name: 'Delivered', value: computedStats.delivered, icon: EnvelopeOpenIcon, color: 'green-500', subtitle: `${computedStats.readRate}% read` },
        { name: 'Read', value: computedStats.read, icon: CursorArrowRaysIcon, color: 'purple-500', subtitle: `${responseRate}% replied` },
        { name: 'Failed', value: computedStats.failed, icon: NoSymbolIcon, color: 'red-500', subtitle: `${computedStats.failureRate}% failure` },
    ];

    return (
        <Layout>
            <div className="space-y-8 animate-fade-in content-container">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <button onClick={() => router.back()} className="p-2 hover:bg-white/5 rounded-full transition-colors">
                            <ArrowLeftIcon className="h-6 w-6 text-gray-400" />
                        </button>
                        <div>
                            <h1 className="text-3xl font-bold text-white tracking-tight font-display">{campaign.name} Analytics</h1>
                            <p className="text-sm text-gray-400">Detailed performance metrics, failures, and engagement</p>
                            <p className="text-[11px] text-gray-500 mt-1 inline-flex items-center gap-1">
                                <ClockIcon className="h-3 w-3" />
                                {lastRefreshedAt ? `Last refreshed ${lastRefreshedAt.toLocaleString()}` : 'Not refreshed yet'}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={fetchData}
                        disabled={refreshing}
                        className="inline-flex items-center px-4 py-2 border border-border/50 rounded-lg shadow-sm text-sm font-medium text-gray-300 bg-card hover:bg-white/5 transition-colors disabled:opacity-50"
                    >
                        <ArrowPathIcon className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                        {refreshing ? 'Refreshing...' : 'Refresh'}
                    </button>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {stats.map((item) => (
                        <StatCard
                            key={item.name}
                            title={item.name}
                            value={item.value}
                            icon={item.icon}
                            color={item.color}
                            subtitle={item.subtitle}
                        />
                    ))}
                </div>

                {hasStatsMismatch && (
                    <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-xs text-amber-100 flex items-start gap-2">
                        <InformationCircleIcon className="h-4 w-4 mt-0.5 flex-shrink-0" />
                        Campaign detail stats and stats endpoint differ. Values shown prioritize campaign/log data for better accuracy.
                    </div>
                )}

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    <Card className="lg:col-span-1">
                        <CardHeader>
                            <CardTitle className="text-white flex items-center">
                                <CursorArrowRaysIcon className="h-5 w-5 mr-2 text-orange-500" />
                                Engagement
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col items-center justify-center py-8">
                            <div className="relative h-32 w-32 flex items-center justify-center">
                                <svg className="h-full w-full rotate-[-90deg]">
                                    <circle cx="64" cy="64" r="58" stroke="rgba(255,255,255,0.05)" strokeWidth="8" fill="none" />
                                    <circle
                                        cx="64"
                                        cy="64"
                                        r="58"
                                        stroke="currentColor"
                                        strokeWidth="8"
                                        strokeDasharray={364.4}
                                        strokeDashoffset={364.4 * (1 - Number(responseRate) / 100)}
                                        strokeLinecap="round"
                                        className="text-orange-500"
                                        fill="none"
                                    />
                                </svg>
                                <div className="absolute inset-0 flex flex-col items-center justify-center">
                                    <span className="text-2xl font-bold text-white">{responseRate}%</span>
                                    <span className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">Reply Rate</span>
                                </div>
                            </div>
                            <div className="mt-8 grid grid-cols-2 gap-8 w-full">
                                <div className="text-center">
                                    <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider mb-1">Responders</p>
                                    <p className="text-lg font-bold text-white">{uniqueResponders}</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider mb-1">Total Replies</p>
                                    <p className="text-lg font-bold text-white">{responses.length}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="lg:col-span-2">
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle className="text-white flex items-center">
                                <ChatBubbleLeftRightIcon className="h-5 w-5 mr-2 text-indigo-500" />
                                Recent Replies & Activity
                            </CardTitle>
                        </CardHeader>
                        <div className="px-6">
                            <input
                                type="text"
                                value={responseQuery}
                                onChange={(e) => setResponseQuery(e.target.value)}
                                placeholder="Search replies by phone or message (activity shown when no replies)"
                                className="w-full bg-[#0E1117] border border-border/50 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-primary/50"
                            />
                        </div>
                        <CardContent>
                            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                                {filteredResponses.length > 0 ? (
                                    filteredResponses.slice(0, 10).map((msg, idx) => (
                                        <button
                                            key={msg._id || idx}
                                            type="button"
                                            onClick={() => {
                                                const number = (msg.phone_number || '').toString().trim();
                                                if (number) {
                                                    const returnTo = encodeURIComponent(router.asPath || `/wa-marketing/campaigns/${id}/analytics`);
                                                    router.push(`/wa-marketing/live-chat?number=${encodeURIComponent(number)}&returnTo=${returnTo}`);
                                                }
                                            }}
                                            className="w-full text-left flex items-start space-x-3 p-3 rounded-lg bg-white/5 border border-white/5 hover:border-indigo-500/30 transition-colors"
                                        >
                                            <div className="h-8 w-8 rounded-full bg-indigo-500/10 flex items-center justify-center flex-shrink-0">
                                                <span className="text-[10px] font-bold text-indigo-400">WA</span>
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex justify-between gap-4">
                                                    <p className="text-xs font-bold text-white truncate">{msg.phone_number || 'Unknown number'}</p>
                                                    <span className="text-[10px] text-gray-500 whitespace-nowrap">{msg.timestamp ? new Date(msg.timestamp).toLocaleString() : 'No time'}</span>
                                                </div>
                                                <p className="text-xs text-gray-400 line-clamp-2 mt-1">{msg.body || '[No message body]'}</p>
                                            </div>
                                        </button>
                                    ))
                                ) : filteredActivity.length > 0 ? (
                                    filteredActivity.map((item) => (
                                        <button
                                            key={item.id}
                                            type="button"
                                            onClick={() => {
                                                const number = (item.contact || '').toString().trim();
                                                if (number) {
                                                    const returnTo = encodeURIComponent(router.asPath || `/wa-marketing/campaigns/${id}/analytics`);
                                                    router.push(`/wa-marketing/live-chat?number=${encodeURIComponent(number)}&returnTo=${returnTo}`);
                                                }
                                            }}
                                            className="w-full text-left flex items-start space-x-3 p-3 rounded-lg bg-white/5 border border-white/5 hover:border-sky-400/30 transition-colors"
                                        >
                                            <div className="h-8 w-8 rounded-full bg-sky-500/10 flex items-center justify-center flex-shrink-0">
                                                <span className="text-[10px] font-bold text-sky-300 uppercase">{item.status.slice(0, 1) || '?'}</span>
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex justify-between gap-4">
                                                    <p className="text-xs font-bold text-white truncate">{item.contact}</p>
                                                    <span className="text-[10px] text-gray-500 whitespace-nowrap">
                                                        {item.timestamp ? new Date(item.timestamp).toLocaleString() : 'No time'}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-gray-300 mt-1 capitalize">Status: {item.status}</p>
                                                {item.detail && <p className="text-xs text-gray-400 line-clamp-2 mt-1">{item.detail}</p>}
                                            </div>
                                        </button>
                                    ))
                                ) : (
                                    <div className="flex flex-col items-center justify-center py-20 text-gray-500">
                                        <ChatBubbleLeftRightIcon className="h-8 w-8 mb-2 opacity-20" />
                                        <p className="text-sm">No replies or recent activity detected yet</p>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-white flex items-center">
                            <ExclamationTriangleIcon className="h-5 w-5 mr-2 text-amber-400" />
                            Failure Insights
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {failureInsights.failedLogs.length > 0 ? (
                            <div className="space-y-4">
                                <p className="text-sm text-gray-300">
                                    {failureInsights.failedLogs.length} message{failureInsights.failedLogs.length > 1 ? 's' : ''} failed. Top reasons are below.
                                </p>
                                <div className="space-y-3">
                                    {failureInsights.topReasons.map((item, idx) => (
                                        <div key={`${item.reason}-${idx}`} className="p-3 rounded-lg bg-red-500/5 border border-red-500/20">
                                            <div className="flex items-start justify-between gap-4">
                                                <p className="text-sm text-red-100 leading-relaxed">{item.reason}</p>
                                                <span className="text-xs font-bold text-red-300 bg-red-500/10 px-2 py-1 rounded">{item.count}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2 text-sm text-gray-400">
                                <InformationCircleIcon className="h-5 w-5" />
                                No failure reasons available for this campaign.
                            </div>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-white flex items-center">
                            <ChartBarIcon className="h-5 w-5 mr-2 text-blue-500" />
                            Status Distribution
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="py-10">
                        <div className="flex items-end space-x-4 h-48 justify-around px-4 sm:px-10">
                            {stats.map((s) => {
                                const denominator = Math.max(totalRecipients, 1);
                                const height = s.value > 0 ? Math.max((s.value / denominator) * 100, 5) : 5;

                                return (
                                    <div key={s.name} className="flex-1 flex flex-col items-center group max-w-[90px]">
                                        <div className="relative w-full mb-4 flex items-end justify-center">
                                            <div
                                                className="w-full rounded-t-lg transition-all duration-500"
                                                style={{
                                                    height: `${Math.min(height, 100)}%`,
                                                    backgroundColor: `var(--${s.color.split('-')[0]})`,
                                                    opacity: 0.8
                                                }}
                                            />
                                            <div className="absolute -top-8 opacity-0 group-hover:opacity-100 transition-opacity bg-black/80 px-2 py-1 rounded text-[10px] font-bold text-white whitespace-nowrap z-10">
                                                {s.value} messages
                                            </div>
                                        </div>
                                        <span className="text-[10px] text-gray-500 uppercase font-bold tracking-tighter text-center">{s.name}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </Layout>
    );
}







