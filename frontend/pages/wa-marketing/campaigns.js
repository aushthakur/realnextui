import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Layout from '../../components/Layout';
import { useAuth } from '../../contexts/AuthContext';
import { campaignsAPI } from '../../utils/api';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PlusIcon,
  PlayIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  ChartBarIcon,
  CheckCircleIcon,
  ClockIcon,
  XCircleIcon,
  ChatBubbleLeftRightIcon,
  ArrowPathIcon,
  BoltIcon,
  FunnelIcon,
  DocumentArrowDownIcon,
  RocketLaunchIcon,
  PaperAirplaneIcon,
  ExclamationTriangleIcon,
  XMarkIcon,
  MagnifyingGlassIcon
} from '@heroicons/react/24/outline';
import { Button } from '../../components/ui/Button';
import { Card, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';

const STATUS_OPTIONS = ['all', 'draft', 'scheduled', 'running', 'completed', 'failed', 'paused', 'cancelled'];
const TYPE_OPTIONS = ['all', 'broadcast', 'triggered', 'scheduled'];

const getId = (campaign) => campaign?.local_id || campaign?._id || campaign?.id;
const canDeleteCampaign = (campaign) => {
  if (String(campaign?.status || '').toLowerCase() === 'running') return false;
  if (campaign?.is_external && !campaign?.local_id) return false;
  return true;
};
const toNum = (value) => Number(value) || 0;

const getStatusMeta = (statusRaw) => {
  const status = String(statusRaw || 'draft').toLowerCase();
  if (status === 'completed') return { label: 'Completed', tone: 'success', icon: CheckCircleIcon };
  if (status === 'running') return { label: 'Running', tone: 'secondary', icon: PlayIcon };
  if (status === 'failed') return { label: 'Failed', tone: 'destructive', icon: XCircleIcon };
  if (status === 'paused') return { label: 'Paused', tone: 'outline', icon: ClockIcon };
  if (status === 'scheduled') return { label: 'Scheduled', tone: 'outline', icon: ClockIcon };
  if (status === 'cancelled') return { label: 'Cancelled', tone: 'destructive', icon: XCircleIcon };
  return { label: 'Draft', tone: 'outline', icon: ClockIcon };
};

const formatDateTime = (input) => {
  if (!input) return '-';
  const dt = new Date(input);
  if (Number.isNaN(dt.getTime())) return '-';
  return dt.toLocaleString();
};

const downloadCsv = (filename, rows) => {
  if (!rows || rows.length === 0) {
    toast.error('No data available to export');
    return;
  }
  const escapeCell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = rows.map((row) => row.map(escapeCell).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

const Kpi = ({ title, value, sub, icon: Icon, tone = 'text-primary' }) => (
  <motion.div
    whileHover={{ y: -2 }}
    className="bg-card border border-border rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-300 group"
  >
    <div className="flex items-start justify-between">
      <div className="text-left">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">{title}</p>
        <p className="text-2xl font-semibold text-foreground tracking-tight">{value}</p>
        <p className="text-[10px] font-medium text-muted-foreground mt-2 flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-primary/20" />
          {sub}
        </p>
      </div>
      <div className={`rounded-xl bg-muted/50 p-3 border border-border group-hover:border-primary/20 group-hover:bg-primary/5 transition-all duration-300 ${tone}`}>
        <Icon className="h-5 w-5 stroke-[2]" />
      </div>
    </div>
  </motion.div>
);

const CampaignRow = ({ campaign, onOpen, onEdit, onLaunch, onDelete, onAnalytics, onRelaunch }) => {
  const statusMeta = getStatusMeta(campaign.status);
  const sent = toNum(campaign.stats?.sent || campaign.sent_count || campaign.messages_sent);
  const delivered = toNum(campaign.stats?.delivered);
  const read = toNum(campaign.stats?.read);
  const replied = toNum(campaign.stats?.replied);
  const contacts = toNum(campaign.total_contacts || campaign.contacts || campaign.recipient_count);
  const id = getId(campaign);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      className="bg-card border border-border rounded-2xl p-6 hover:shadow-md transition-all duration-300 group"
    >
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between text-left">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-4 mb-2">
            <h3 className="text-lg font-semibold text-foreground tracking-tight truncate">
              {campaign.name || campaign.template_name || 'Untitled campaign'}
            </h3>
            <div className={`px-3 py-1 rounded-full text-[10px] font-medium border flex items-center gap-1.5 ${statusMeta.tone === 'success' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
              statusMeta.tone === 'secondary' ? 'bg-primary/5 text-primary border-primary/20' :
                statusMeta.tone === 'destructive' ? 'bg-rose-50 text-rose-700 border-rose-100' :
                  'bg-muted text-muted-foreground border-border'
              }`}>
              <statusMeta.icon className="h-3.5 w-3.5" />
              {statusMeta.label}
            </div>
          </div>
          <div className="flex items-center gap-4 text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
            <span className="flex items-center gap-1.5"><DocumentArrowDownIcon className="h-3.5 w-3.5" /> {campaign.template_name || 'No template'}</span>
            <span className="h-1 w-1 rounded-full bg-border" />
            <span className="flex items-center gap-1.5"><ClockIcon className="h-3.5 w-3.5" /> {formatDateTime(campaign.created_at)}</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5 min-w-[320px]">
          {[
            { label: 'Contacts', val: contacts, color: 'text-foreground', bg: 'bg-muted/30' },
            { label: 'Sent', val: sent, color: 'text-primary', bg: 'bg-primary/5' },
            { label: 'Opened', val: `${delivered}/${read}`, color: 'text-emerald-700', bg: 'bg-emerald-50' },
            { label: 'Replies', val: replied, color: 'text-violet-700', bg: 'bg-violet-50' },
          ].map((stat, i) => (
            <div key={i} className={`flex-1 min-w-[70px] ${stat.bg} border border-border/50 rounded-xl px-4 py-3 text-center transition-all`}>
              <p className="text-[9px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">{stat.label}</p>
              <p className={`text-sm font-semibold ${stat.color} tracking-tight`}>{stat.val}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 pt-6 border-t border-border flex flex-wrap items-center gap-3">
        <button
          onClick={() => onOpen(campaign)}
          className="h-10 px-4 bg-muted border border-border text-foreground rounded-lg text-xs font-medium hover:bg-muted/80 transition-all flex items-center gap-2 shadow-sm"
        >
          <EyeIcon className="h-4 w-4" /> Telemetry
        </button>

        {String(campaign.status || '').toLowerCase() === 'draft' && (
          <>
            <button
              onClick={() => onEdit(campaign)}
              className="h-10 px-4 bg-muted border border-border text-foreground rounded-lg text-xs font-medium hover:bg-muted/80 transition-all flex items-center gap-2 shadow-sm"
            >
              <PencilIcon className="h-4 w-4" /> Edit
            </button>
            <Button
              onClick={() => onLaunch(campaign)}
              className="h-10 px-6 text-white text-xs font-medium flex items-center gap-2"
            >
              <PlayIcon className="h-4 w-4" /> Launch campaign
            </Button>
          </>
        )}

        {['completed', 'failed', 'cancelled'].includes(String(campaign.status || '').toLowerCase()) && (
          <button
            onClick={() => onRelaunch(campaign)}
            className="h-10 px-4 bg-muted border border-border text-foreground rounded-lg text-xs font-medium hover:bg-muted/80 transition-all flex items-center gap-2 shadow-sm"
          >
            <ArrowPathIcon className="h-4 w-4" /> Clone campaign
          </button>
        )}

        {canDeleteCampaign(campaign) && (
          <button
            onClick={() => onDelete(campaign)}
            className="h-10 px-4 bg-rose-50 border border-rose-100 text-rose-700 rounded-lg text-xs font-medium hover:bg-rose-100 transition-all flex items-center gap-2 shadow-sm ml-auto"
          >
            <TrashIcon className="h-4 w-4" /> Delete
          </button>
        )}
        <div className="px-3 py-1 bg-muted rounded text-[10px] font-medium text-muted-foreground uppercase tracking-widest border border-border/50">ID:{id}</div>
      </div>
    </motion.div>
  );
};

export default function Campaigns() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [campaigns, setCampaigns] = useState([]);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  const [selectedCampaign, setSelectedCampaign] = useState(null);
  const [insightOpen, setInsightOpen] = useState(false);
  const [insightLoading, setInsightLoading] = useState(false);
  const [campaignDetail, setCampaignDetail] = useState(null);
  const [campaignStats, setCampaignStats] = useState(null);
  const [campaignResponses, setCampaignResponses] = useState([]);
  const [campaignLogs, setCampaignLogs] = useState([]);

  useEffect(() => {
    if (!authLoading && !user) router.push('/');
    if (!authLoading && user) {
      void refreshPage();
    }
  }, [authLoading, user, router]);

  const refreshPage = async () => {
    try {
      setRefreshing(true);
      const response = await campaignsAPI.getCampaigns({ limit: 100 });
      const data = response?.data;
      const list = Array.isArray(data) ? data : (data?.data || []);
      list.sort((a, b) => new Date(b.created_at || b.createdAt || 0) - new Date(a.created_at || a.createdAt || 0));
      setCampaigns(list);
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to fetch campaigns');
      setCampaigns([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const filteredCampaigns = useMemo(() => {
    return campaigns.filter((c) => {
      const name = String(c.name || c.template_name || '').toLowerCase();
      const status = String(c.status || 'draft').toLowerCase();
      const type = String(c.type || 'broadcast').toLowerCase();
      const okSearch = !search || name.includes(search.toLowerCase());
      const okStatus = statusFilter === 'all' || status === statusFilter;
      const okType = typeFilter === 'all' || type === typeFilter;
      return okSearch && okStatus && okType;
    });
  }, [campaigns, search, statusFilter, typeFilter]);

  const overview = useMemo(() => {
    const total = filteredCampaigns.length;
    const running = filteredCampaigns.filter((c) => String(c.status).toLowerCase() === 'running').length;
    const completed = filteredCampaigns.filter((c) => String(c.status).toLowerCase() === 'completed').length;
    const failed = filteredCampaigns.filter((c) => String(c.status).toLowerCase() === 'failed').length;
    const sent = filteredCampaigns.reduce((a, c) => a + toNum(c.stats?.sent || c.sent_count || c.messages_sent), 0);
    const delivered = filteredCampaigns.reduce((a, c) => a + toNum(c.stats?.delivered), 0);
    const replied = filteredCampaigns.reduce((a, c) => a + toNum(c.stats?.replied), 0);
    const deliveryRate = sent > 0 ? ((delivered / sent) * 100).toFixed(1) : '0.0';
    const replyRate = delivered > 0 ? ((replied / delivered) * 100).toFixed(1) : '0.0';
    return { total, running, completed, failed, sent, delivered, replied, deliveryRate, replyRate };
  }, [filteredCampaigns]);

  const handleLaunch = async (campaign) => {
    if (!confirm(`Launch "${campaign.name || campaign.template_name}" now?`)) return;
    try {
      await campaignsAPI.updateStatus(getId(campaign), 'running');
      toast.success('Campaign launched successfully');
      await refreshPage();
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to launch campaign');
    }
  };

  const handleDelete = async (campaign) => {
    if (!canDeleteCampaign(campaign)) {
      toast.error('This campaign cannot be deleted');
      return;
    }
    if (!confirm(`Delete "${campaign.name || campaign.template_name}"?`)) return;
    try {
      await campaignsAPI.deleteCampaign(getId(campaign));
      toast.success('Campaign deleted');
      await refreshPage();
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to delete campaign');
    }
  };

  const handleRelaunch = async (campaign) => {
    const sourceCampaignId = getId(campaign);
    if (!sourceCampaignId) return toast.error('Campaign reference missing');
    if (!confirm(`Create and launch relaunch copy for "${campaign.name || campaign.template_name}"?`)) return;
    try {
      toast.loading('Creating relaunch copy...', { id: 'relaunch' });
      const detailRes = await campaignsAPI.getCampaign(sourceCampaignId);
      const fullCampaign = detailRes?.data?.data || {};
      const targetAudience = fullCampaign.target_audience || campaign.target_audience || {};
      const externalContactIds = [
        ...new Set(
          (fullCampaign.logs || [])
            .map((l) => l.contact_id || l.contactId || l.contact)
            .filter(Boolean)
            .map((v) => String(v))
        )
      ];
      const hasAudience =
        targetAudience?.type === 'all' ||
        (Array.isArray(targetAudience?.include) && targetAudience.include.length > 0) ||
        externalContactIds.length > 0;
      if (!hasAudience) throw new Error('Audience missing on source campaign');
      if (!fullCampaign.template_name) throw new Error('Template missing on source campaign');

      const createPayload = {
        name: `${fullCampaign.name || fullCampaign.template_name} (Relaunch)`,
        type: fullCampaign.type || 'broadcast',
        template_name: fullCampaign.template_name,
        template_data: fullCampaign.template_data || {},
        target_audience:
          targetAudience?.type === 'all' || (Array.isArray(targetAudience?.include) && targetAudience.include.length > 0)
            ? targetAudience
            : { include: [] },
        scheduled_at: null,
        metadata: {
          ...(fullCampaign.metadata || {}),
          relaunched_from: fullCampaign.local_id || fullCampaign._id || sourceCampaignId,
          relaunch_reason: 'manual'
        }
      };

      if (externalContactIds.length > 0) {
        createPayload.external_contact_ids = externalContactIds;
      }

      await campaignsAPI.createCampaign(createPayload);

      toast.success('Relaunch campaign created', { id: 'relaunch' });
      await refreshPage();
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message || 'Failed to relaunch', { id: 'relaunch' });
    }
  };

  const openInsights = async (campaign) => {
    const campaignId = getId(campaign);
    setSelectedCampaign(campaign);
    setInsightOpen(true);
    setInsightLoading(true);
    setCampaignDetail(null);
    setCampaignStats(null);
    setCampaignResponses([]);
    setCampaignLogs([]);

    try {
      const [detailRes, statsRes, responsesRes, logsRes] = await Promise.all([
        campaignsAPI.getCampaign(campaignId).catch(() => null),
        campaignsAPI.getCampaignStats(campaignId).catch(() => null),
        campaignsAPI.getResponses(campaignId).catch(() => null),
        campaignsAPI.getLogs(campaignId, { limit: 100 }).catch(() => null)
      ]);

      setCampaignDetail(detailRes?.data?.data || null);
      setCampaignStats(statsRes?.data?.data || null);
      setCampaignResponses(responsesRes?.data?.data || []);
      setCampaignLogs(logsRes?.data?.data || []);
    } finally {
      setInsightLoading(false);
    }
  };

  const exportCampaignReport = () => {
    const rows = [
      ['Name', 'Status', 'Type', 'Contacts', 'Sent', 'Delivered', 'Read', 'Replied', 'Created At']
    ];
    filteredCampaigns.forEach((c) => {
      rows.push([
        c.name || c.template_name || 'Untitled',
        c.status || 'draft',
        c.type || 'broadcast',
        toNum(c.total_contacts || c.contacts || c.recipient_count),
        toNum(c.stats?.sent || c.sent_count || c.messages_sent),
        toNum(c.stats?.delivered),
        toNum(c.stats?.read),
        toNum(c.stats?.replied),
        formatDateTime(c.created_at)
      ]);
    });
    downloadCsv(`campaign-report-${Date.now()}.csv`, rows);
  };

  const exportResponseReport = () => {
    const rows = [['Phone', 'Message', 'Timestamp', 'Direction', 'Status']];
    campaignResponses.forEach((r) => {
      rows.push([
        r.phone_number || r.phone || '-',
        r.content || r.message || '-',
        formatDateTime(r.timestamp || r.created_at),
        r.direction || 'incoming',
        r.status || '-'
      ]);
    });
    downloadCsv(`campaign-responses-${Date.now()}.csv`, rows);
  };

  const contactReplyCount = useMemo(() => {
    const numbers = new Set(
      campaignResponses.map((r) => (r.phone_number || r.phone || '').toString().replace(/\D/g, '')).filter(Boolean)
    );
    return numbers.size;
  }, [campaignResponses]);

  if (loading || authLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-[60vh]">
          <div className="h-10 w-10 animate-spin rounded-full border-b-2 border-primary" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <Head>
        <title>Marketing campaigns | Command hub</title>
      </Head>

      <div className="relative min-h-screen bg-background text-foreground selection:bg-primary/10 overflow-x-hidden font-sans">

        <div className="relative z-10 space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          {/* Header Section */}
          <div className="bg-card border border-border rounded-[2rem] p-8 md:p-10 shadow-sm">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
              <div className="text-left">
                <div className="flex items-center gap-3 mb-3">
                  <div className="h-9 w-9 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/20">
                    <RocketLaunchIcon className="h-5 w-5 stroke-[2]" />
                  </div>
                  <span className="text-[10px] font-semibold uppercase tracking-widest text-primary">Marketing center</span>
                </div>
                <h1 className="text-4xl font-semibold text-foreground tracking-tight">
                  Marketing campaigns
                </h1>
                <p className="text-sm font-medium text-muted-foreground mt-3 max-w-2xl leading-relaxed">
                  Monitor delivery metrics, optimize conversion rates, and manage automated outreach sequences.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 items-center">
                <button
                  onClick={exportCampaignReport}
                  className="px-6 py-3 bg-muted border border-border rounded-xl text-[10px] font-semibold uppercase tracking-wider text-muted-foreground hover:bg-muted/80 hover:text-foreground transition-all shadow-sm flex items-center gap-2"
                >
                  <DocumentArrowDownIcon className="h-4 w-4" />
                  Export telemetry
                </button>
                <button
                  onClick={refreshPage}
                  disabled={refreshing}
                  className="px-6 py-3 bg-muted border border-border rounded-xl text-[10px] font-semibold uppercase tracking-wider text-muted-foreground hover:bg-muted/80 hover:text-foreground transition-all shadow-sm flex items-center gap-2"
                >
                  <ArrowPathIcon className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
                  Sync data
                </button>
                <Button
                  onClick={() => router.push('/wa-marketing/campaigns/new')}
                  className="px-8 py-3 text-white rounded-xl text-[10px] font-semibold uppercase tracking-widest shadow-lg flex items-center gap-3"
                >
                  <PlusIcon className="h-4 w-4" />
                  Deploy campaign
                </Button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
            <Kpi title="Campaigns" value={overview.total} sub={`${overview.running} active now`} icon={ChatBubbleLeftRightIcon} />
            <Kpi title="Sent" value={overview.sent} sub={`${overview.deliveryRate}% delivered`} icon={PaperAirplaneIcon} />
            <Kpi title="Delivered" value={overview.delivered} sub={`${overview.replyRate}% reply rate`} icon={CheckCircleIcon} />
            <Kpi title="Completed" value={overview.completed} sub={`${overview.failed} failed`} icon={ChartBarIcon} />
            <Kpi title="Replies" value={overview.replied} sub="Responder activity" icon={BoltIcon} />
          </div>

          <div className="bg-card border border-border rounded-2xl p-4 shadow-sm">
            <div className="flex flex-col gap-4 lg:flex-row">
              <div className="relative flex-1 group">
                <MagnifyingGlassIcon className="h-5 w-5 text-muted-foreground absolute left-4 top-1/2 -translate-y-1/2 group-focus-within:text-primary transition-all" />
                <input
                  className="w-full bg-muted/30 border border-border rounded-xl pl-12 pr-4 py-3 text-xs font-semibold text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none placeholder:text-muted-foreground transition-all"
                  placeholder="Filter campaigns by name..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="flex flex-wrap gap-3">
                <div className="relative overflow-hidden rounded-xl border border-border bg-card shadow-sm">
                  <FunnelIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
                  <select
                    className="bg-transparent border-0 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground pl-10 pr-10 py-3 outline-none focus:bg-muted appearance-none cursor-pointer min-w-[160px]"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="relative overflow-hidden rounded-xl border border-border bg-card shadow-sm">
                  <BoltIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
                  <select
                    className="bg-transparent border-0 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground pl-10 pr-10 py-3 outline-none focus:bg-muted appearance-none cursor-pointer min-w-[160px]"
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                  >
                    {TYPE_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            {filteredCampaigns.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white ring-1 ring-slate-100 rounded-[3rem] py-24 text-center shadow-sm"
              >
                <div className="h-20 w-20 bg-slate-50 rounded-[2rem] flex items-center justify-center mx-auto mb-6 ring-1 ring-slate-100">
                  <ExclamationTriangleIcon className="h-10 w-10 text-slate-300 stroke-[1.5]" />
                </div>
                <h3 className="text-2xl font-black text-slate-900 italic tracking-tighter uppercase font-sans">Zero Signals Found</h3>
                <p className="text-sm font-medium text-slate-400 mt-3 uppercase tracking-widest">Adjust filters or initialize new campaign protocol</p>
              </motion.div>
            ) : (
              <div className="grid grid-cols-1 gap-6">
                {filteredCampaigns.map((campaign) => (
                  <CampaignRow
                    key={getId(campaign)}
                    campaign={campaign}
                    onOpen={openInsights}
                    onEdit={(c) => router.push(`/wa-marketing/campaigns/${getId(c)}/edit`)}
                    onLaunch={handleLaunch}
                    onDelete={handleDelete}
                    onAnalytics={(c) => router.push(`/wa-marketing/campaigns/${getId(c)}/analytics`)}
                    onRelaunch={handleRelaunch}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {insightOpen && (
        <div className="fixed inset-0 z-[90] bg-slate-900/20 backdrop-blur-sm">
          <div className="absolute right-0 top-0 h-full w-full max-w-2xl border-l border-border bg-card shadow-2xl transition-transform">
            <div className="flex items-center justify-between border-b border-border px-6 py-5">
              <div>
                <h3 className="text-lg font-semibold text-foreground tracking-tight">{selectedCampaign?.name || selectedCampaign?.template_name || 'Campaign insights'}</h3>
                <p className="text-xs text-muted-foreground mt-0.5">Performance metrics and delivery logs</p>
              </div>
              <button className="rounded-lg border border-border p-2 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors" onClick={() => setInsightOpen(false)}>
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>

            <div className="h-[calc(100%-64px)] overflow-y-auto p-5 space-y-4">
              {insightLoading ? (
                <div className="flex justify-center py-10">
                  <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-primary" />
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <Kpi title="Total replies" value={campaignResponses.length} sub="Incoming messages" icon={ChatBubbleLeftRightIcon} />
                    <Kpi title="Total responders" value={contactReplyCount} sub="Unique contacts" icon={CheckCircleIcon} />
                  </div>

                  <div className="bg-muted/10 border border-border rounded-xl p-6">
                    <div className="flex items-center justify-between mb-5">
                      <h4 className="text-sm font-semibold text-foreground">Performance snapshot</h4>
                      <button onClick={exportResponseReport} className="h-8 px-3 bg-muted border border-border rounded-lg text-xs font-medium text-foreground hover:bg-muted/80 flex items-center gap-1.5 shadow-sm">
                        <DocumentArrowDownIcon className="h-3.5 w-3.5" /> Export
                      </button>
                    </div>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center"><span className="text-xs text-muted-foreground">Sent messages</span><span className="text-sm font-semibold text-foreground">{toNum(campaignStats?.sent || campaignDetail?.stats?.sent || selectedCampaign?.stats?.sent)}</span></div>
                      <div className="flex justify-between items-center"><span className="text-xs text-muted-foreground">Delivered</span><span className="text-sm font-semibold text-foreground">{toNum(campaignStats?.delivered || campaignDetail?.stats?.delivered || selectedCampaign?.stats?.delivered)}</span></div>
                      <div className="flex justify-between items-center"><span className="text-xs text-muted-foreground">Read by contacts</span><span className="text-sm font-semibold text-foreground">{toNum(campaignStats?.read || campaignDetail?.stats?.read || selectedCampaign?.stats?.read)}</span></div>
                      <div className="flex justify-between items-center"><span className="text-xs text-muted-foreground">Failed delivery</span><span className="text-sm font-semibold text-rose-600">{toNum(campaignStats?.failed || campaignDetail?.stats?.failed || selectedCampaign?.stats?.failed)}</span></div>
                      <div className="flex justify-between items-center pt-2 border-t border-border/50"><span className="text-xs font-medium text-foreground">Conversion replies</span><span className="text-sm font-semibold text-primary">{toNum(campaignStats?.replied || campaignDetail?.stats?.replied || selectedCampaign?.stats?.replied)}</span></div>
                    </div>
                  </div>

                  <div className="bg-card border border-border rounded-xl p-5">
                    <h4 className="text-sm font-semibold text-foreground mb-4">Recent replies</h4>
                    {campaignResponses.length === 0 ? (
                      <p className="text-xs text-muted-foreground italic">No replies recorded for this campaign.</p>
                    ) : (
                      <div className="space-y-2 max-h-64 overflow-y-auto pr-1 scrollbar-thin">
                        {campaignResponses.slice(0, 60).map((r, i) => (
                          <div key={`${r._id || i}`} className="rounded-xl border border-border/60 bg-muted/20 p-3.5">
                            <div className="flex items-center justify-between gap-2 mb-1.5">
                              <p className="text-xs font-semibold text-foreground">{r.phone_number || r.phone || 'Unknown number'}</p>
                              <p className="text-[10px] font-medium text-muted-foreground">{formatDateTime(r.timestamp || r.created_at)}</p>
                            </div>
                            <p className="text-xs text-muted-foreground leading-relaxed break-words">{r.content || r.message || '-'}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="bg-card border border-border rounded-xl p-5">
                    <h4 className="text-sm font-semibold text-foreground mb-4">Activity logs</h4>
                    {campaignLogs.length === 0 ? (
                      <p className="text-xs text-muted-foreground italic">No logs available for this campaign.</p>
                    ) : (
                      <div className="space-y-2 max-h-64 overflow-y-auto pr-1 scrollbar-thin">
                        {campaignLogs.slice(0, 80).map((l, idx) => (
                          <div key={`${l._id || idx}`} className="flex items-start justify-between gap-4 rounded-xl border border-border/60 bg-muted/20 p-3.5 transition-colors hover:bg-muted/30">
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-foreground truncate">{l.contact_number || l.phone || l.contact_id || 'Contact'}</p>
                              <p className="text-[11px] text-muted-foreground mt-0.5 leading-snug">{l.detail || l.message || l.status || 'Log entry'}</p>
                            </div>
                            <p className="text-[10px] font-medium text-muted-foreground flex-shrink-0">{formatDateTime(l.created_at || l.timestamp)}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
