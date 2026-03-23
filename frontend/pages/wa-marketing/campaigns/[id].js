import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Layout from '../../../components/Layout';
import { useAuth } from '../../../contexts/AuthContext';
import { campaignsAPI, templatesAPI } from '../../../utils/api';
import toast from 'react-hot-toast';
import {
    ArrowLeftIcon,
    PencilIcon,
    ChartBarIcon,
    PlayIcon,
    CheckCircleIcon,
    ClockIcon,
    XCircleIcon,
    UsersIcon,
    ChatBubbleLeftRightIcon,
    CalendarIcon,
    PaperAirplaneIcon,
    EnvelopeIcon
} from '@heroicons/react/24/outline';
import { Button } from '../../../components/ui/Button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../../../components/ui/Tabs';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/Card';

const StatCard = ({ title, value, icon: Icon, color }) => (
    <div className="bg-card border border-border/50 rounded-xl p-5 shadow-soft hover:border-primary/30 transition-colors">
        <div className="flex items-start justify-between">
            <div>
                <p className="text-sm font-medium text-gray-400 truncate">{title}</p>
                <div className="flex items-baseline mt-2">
                    <p className="text-2xl font-bold text-white font-display">{value}</p>
                </div>
            </div>
            <div className={`p-3 rounded-lg bg-${color}/10 text-${color}`}>
                <Icon className="h-6 w-6" />
            </div>
        </div>
    </div>
);

export default function CampaignDetail() {
    const router = useRouter();
    const { id } = router.query;
    const { user, loading: authLoading } = useAuth();
    const [campaign, setCampaign] = useState(null);
    const [template, setTemplate] = useState(null);
    const [responses, setResponses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [activeTab, setActiveTab] = useState('content');

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/');
        } else if (user && id) {
            fetchCampaign();
            fetchResponses();
        }
    }, [user, authLoading, id]);

    const fetchCampaign = async () => {
        try {
            const response = await campaignsAPI.getCampaign(id);
            const campaignData = response.data.data;
            setCampaign(campaignData);

            // Fetch template if exists
            if (campaignData.templateId || campaignData.template_id) {
                const templateId = campaignData.templateId || campaignData.template_id;
                try {
                    const templatesRes = await templatesAPI.getTemplates();
                    const templateList = Array.isArray(templatesRes.data) ? templatesRes.data : (templatesRes.data?.data || []);
                    const foundTemplate = templateList.find(t => (t._id || t.id) === templateId || t.name === campaignData.template_name);
                    setTemplate(foundTemplate);
                } catch (err) {
                    console.error('Failed to fetch template:', err);
                }
            }
        } catch (error) {
            console.error('Failed to fetch campaign:', error);
            toast.error('Failed to load campaign');
        } finally {
            setLoading(false);
        }
    };

    const fetchResponses = async () => {
        if (!id) return;
        try {
            const res = await campaignsAPI.getResponses(id);
            if (res.data.success) {
                setResponses(res.data.data || []);
            }
        } catch (err) {
            console.error('Failed to fetch responses:', err);
        }
    };

    const handleSend = async () => {
        if (!confirm(`Are you sure you want to send the campaign "${campaign?.name || 'this campaign'}"?`)) {
            return;
        }

        setSending(true);
        try {
            await campaignsAPI.sendCampaign(id);
            toast.success('Campaign sent successfully!');
            fetchCampaign();
        } catch (error) {
            console.error('Failed to send campaign:', error);
            toast.error(error.response?.data?.message || 'Failed to send campaign');
        } finally {
            setSending(false);
        }
    };

    if (authLoading || loading) {
        return (
            <Layout>
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                </div>
            </Layout>
        );
    }

    if (!campaign) {
        return (
            <Layout>
                <div className="text-center py-12">
                    <h2 className="text-2xl font-bold text-gray-900">Campaign Not Found</h2>
                    <p className="mt-2 text-gray-600">The campaign you are looking for does not exist or has been deleted.</p>
                    <Link href="/wa-marketing/campaigns" className="mt-6 inline-flex items-center text-blue-600 hover:text-blue-500">
                        <ArrowLeftIcon className="h-4 w-4 mr-2" />
                        Back to Campaigns
                    </Link>
                </div>
            </Layout>
        );
    }

    const getStatusColor = (status) => {
        const s = (status || '').toLowerCase();
        switch (s) {
            case 'completed': return 'bg-green-500/10 text-green-400 border-green-500/20';
            case 'running': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
            case 'failed': return 'bg-red-500/10 text-red-400 border-red-500/20';
            case 'scheduled': return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
            default: return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
        }
    };

    const getStatusIcon = (status) => {
        const s = (status || '').toLowerCase();
        switch (s) {
            case 'completed': return CheckCircleIcon;
            case 'running': return PlayIcon;
            case 'failed': return XCircleIcon;
            case 'scheduled': return CalendarIcon;
            default: return ClockIcon;
        }
    };

    const StatusIcon = getStatusIcon(campaign.status);

    const responseSearch = typeof router.query?.flt_response_search === 'string' ? router.query.flt_response_search.toLowerCase() : '';
    const responseFrom = typeof router.query?.flt_response_from === 'string' ? new Date(router.query.flt_response_from) : null;
    const responseTo = typeof router.query?.flt_response_to === 'string' ? new Date(`${router.query.flt_response_to}T23:59:59`) : null;

    const filteredResponses = responses.filter((r) => {
        const ts = r.timestamp ? new Date(r.timestamp) : null;
        const withinFrom = !responseFrom || (ts && ts >= responseFrom);
        const withinTo = !responseTo || (ts && ts <= responseTo);
        const matchesSearch = !responseSearch ||
            (r.phone_number || '').toLowerCase().includes(responseSearch) ||
            (r.body || '').toLowerCase().includes(responseSearch);
        return withinFrom && withinTo && matchesSearch;
    });

    const uniqueResponders = [...new Set(filteredResponses.map(r => r.phone_number))].length;
    const totalRecipients = campaign.total_contacts || campaign.total_recipients || 1;
    const responseRate = totalRecipients > 0 ? ((uniqueResponders / totalRecipients) * 100).toFixed(1) : '0';

    return (
        <Layout>
            <div className="space-y-8 animate-fade-in content-container">
                {/* Navigation */}
                <div className="flex items-center justify-between">
                    <button
                        onClick={() => router.back()}
                        className="inline-flex items-center text-sm text-gray-400 hover:text-white font-medium transition-colors"
                    >
                        <ArrowLeftIcon className="h-4 w-4 mr-2" />
                        Back
                    </button>
                    <div className="flex space-x-3">
                        {(campaign.status === 'draft' || campaign.status === 'scheduled') && (
                            <Button
                                onClick={handleSend}
                                disabled={sending}
                                variant="primary"
                                className="h-9 shadow-glow-sm"
                            >
                                <PlayIcon className="h-4 w-4 mr-2" />
                                {sending ? 'Sending...' : 'Send Campaign'}
                            </Button>
                        )}
                        <Button
                            onClick={() => router.push(`/wa-marketing/campaigns/${id}/edit`)}
                            variant="outline"
                            className="h-9"
                        >
                            <PencilIcon className="h-4 w-4 mr-2" />
                            Edit
                        </Button>
                        <Button
                            onClick={() => router.push(`/wa-marketing/campaigns/${id}/analytics`)}
                            variant="outline"
                            className="h-9"
                        >
                            <ChartBarIcon className="h-4 w-4 mr-2" />
                            Analytics
                        </Button>
                    </div>
                </div>

                {/* Main Content */}
                <div className="bg-card border border-border/50 rounded-xl overflow-hidden shadow-soft">
                    <div className="px-6 py-10">
                        <div className="flex items-center justify-between mb-10">
                            <div>
                                <h1 className="text-3xl font-bold text-white tracking-tight font-display">{campaign.name || 'Untitled Campaign'}</h1>
                                <p className="mt-2 text-gray-400">{campaign.description || 'No description provided'}</p>
                            </div>
                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border transition-colors ${getStatusColor(campaign.status)}`}>
                                <StatusIcon className="h-3 w-3 mr-1.5" />
                                {(campaign.status || 'draft').toUpperCase()}
                            </span>
                        </div>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                            <StatCard
                                title="Recipients"
                                value={totalRecipients}
                                icon={UsersIcon}
                                color="blue-500"
                            />
                            <StatCard
                                title="Sent"
                                value={campaign.stats?.sent || campaign.sentCount || campaign.sent_count || 0}
                                icon={ChatBubbleLeftRightIcon}
                                color="green-500"
                            />
                            <StatCard
                                title="Scheduled At"
                                value={campaign.scheduledAt || campaign.scheduled_at
                                    ? new Date(campaign.scheduledAt || campaign.scheduled_at).toLocaleDateString()
                                    : 'Not Scheduled'}
                                icon={CalendarIcon}
                                color="purple-500"
                            />
                            <StatCard
                                title="Response Rate"
                                value={`${responseRate}%`}
                                icon={ChartBarIcon}
                                color="orange-500"
                            />
                        </div>

                        {/* Tabs for Message Content and Responses */}
                        <div className="mt-12 border-t border-border/50 pt-10">
                            <Tabs value={activeTab} onValueChange={setActiveTab}>
                                <TabsList className="mb-8">
                                    <TabsTrigger value="content">Message Content</TabsTrigger>
                                    <TabsTrigger value="responses" className="relative">
                                        User Responses
                                        {filteredResponses.length > 0 && (
                                            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white">
                                                {filteredResponses.length}
                                            </span>
                                        )}
                                    </TabsTrigger>
                                </TabsList>

                                <TabsContent value="content">
                                    {template ? (
                                        <div className="bg-[#0E1117] rounded-xl p-8 border border-border/50 shadow-inner">
                                            <div className="flex justify-between items-start mb-6">
                                                <div>
                                                    <h4 className="text-sm font-bold text-white mb-1">{template.name}</h4>
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary/10 text-primary uppercase border border-primary/20">
                                                        {template.type}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="prose prose-invert prose-sm max-w-none text-gray-300 whitespace-pre-wrap leading-relaxed font-sans">
                                                {template.content?.body || (typeof template.content === 'string' ? template.content : JSON.stringify(template.content, null, 2))}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="bg-[#0E1117]/50 rounded-xl p-16 flex flex-col items-center justify-center border-2 border-dashed border-white/5 group transition-all hover:border-primary/20">
                                            <div className="h-20 w-20 bg-white/5 rounded-full flex items-center justify-center mb-6 group-hover:bg-primary/10 transition-all duration-300">
                                                <PaperAirplaneIcon className="h-10 w-10 text-gray-500 group-hover:text-primary group-hover:scale-110 transition-all duration-300" />
                                            </div>
                                            <p className="text-gray-400 mb-6 font-medium text-center max-w-xs">No template selected for this campaign. Select one to see content preview.</p>
                                            <Button
                                                onClick={() => router.push(`/wa-marketing/campaigns/${id}/edit`)}
                                                variant="outline"
                                                className="shadow-soft hover:border-primary/50"
                                            >
                                                Select Template
                                            </Button>
                                        </div>
                                    )}
                                </TabsContent>

                                <TabsContent value="responses">
                                    {filteredResponses.length > 0 ? (
                                        <div className="grid grid-cols-1 gap-4">
                                            {filteredResponses.map((msg, index) => (
                                                <Card key={msg._id || index} className="p-4 flex items-center justify-between">
                                                    <div className="flex items-center space-x-4">
                                                        <div className="h-10 w-10 rounded-full bg-indigo-500/10 flex items-center justify-center">
                                                            <EnvelopeIcon className="h-5 w-5 text-indigo-400" />
                                                        </div>
                                                        <div>
                                                            <p className="text-sm font-bold text-white">{msg.phone_number}</p>
                                                            <p className="text-xs text-gray-400 line-clamp-1">{msg.body}</p>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center space-x-4">
                                                        <span className="text-[10px] text-gray-500">
                                                            {new Date(msg.timestamp).toLocaleString()}
                                                        </span>
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() => router.push(`/wa-marketing/live-chat?number=${msg.phone_number}`)}
                                                            className="h-8 text-[10px]"
                                                        >
                                                            Chat
                                                        </Button>
                                                    </div>
                                                </Card>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="text-center py-20 bg-[#0E1117]/30 rounded-xl border border-dashed border-border/50">
                                            <ChatBubbleLeftRightIcon className="h-10 w-10 text-gray-600 mx-auto mb-4" />
                                            <p className="text-gray-500">No responses yet for this campaign.</p>
                                        </div>
                                    )}
                                </TabsContent>
                            </Tabs>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
}

