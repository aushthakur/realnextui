import { useState, useEffect, useCallback } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Layout from '../../components/Layout';
import { leadsAPI } from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import { format } from 'date-fns';
import {
    MagnifyingGlassIcon,
    PlusCircleIcon,
    FunnelIcon,
    ArrowsUpDownIcon,
    ArrowPathIcon,
    AdjustmentsHorizontalIcon,
    ChevronDownIcon,
    PhoneIcon,
    EllipsisVerticalIcon,
    MapPinIcon,
    BuildingOfficeIcon,
    ArrowRightIcon,
    ClockIcon,
    AcademicCapIcon,
    CheckIcon,
    PlusIcon,
    ShieldCheckIcon,
    CurrencyRupeeIcon,
    TrashIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import { motion, AnimatePresence } from 'framer-motion';

const LeadCard = ({ lead, onClick, isSelected, onSelect, stages }) => {
    const stageColor = stages.find(s => s.name === lead.stage)?.color || '#1D7EF2';

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98 }}
            onClick={onClick}
            className={`relative group cursor-pointer p-4 rounded-sm border transition-colors ${isSelected
                ? 'bg-blue-50 border-primary shadow-sm'
                : 'bg-white border-slate-200 hover:border-slate-300 shadow-sm hover:shadow'
                }`}
        >
            <div className="relative z-10 flex items-center gap-6">
                <div
                    onClick={(e) => { e.stopPropagation(); onSelect(); }}
                    className={`h-5 w-5 rounded-sm border flex items-center justify-center transition-colors ${isSelected
                        ? 'bg-primary border-primary'
                        : 'border-slate-300 bg-white group-hover:border-primary/50'
                        }`}
                >
                    {isSelected && <CheckIcon className="h-3.5 w-3.5 text-white stroke-[3]" />}
                </div>

                <div className="relative shrink-0">
                    <div className="h-10 w-10 rounded-sm bg-slate-50 border border-slate-200 flex items-center justify-center shadow-sm">
                        <span className="text-base font-medium text-slate-700 uppercase">{lead.name.charAt(0)}</span>
                    </div>
                </div>

                <div className="flex-1 min-w-[200px] text-left">
                    <div className="flex items-center gap-2.5 mb-1">
                        <h3 className="text-base font-semibold text-foreground group-hover:text-primary transition-colors truncate">{lead.name}</h3>
                        {lead.ai_score > 80 && (
                            <div className="px-2 py-0.5 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center gap-1">
                                <ShieldCheckIcon className="h-3 w-3 text-emerald-600" />
                                <span className="text-[10px] font-semibold text-emerald-600">Top lead</span>
                            </div>
                        )}
                    </div>
                    <div className="flex items-center gap-4 text-[11px] font-medium text-muted-foreground">
                        <div className="flex items-center gap-1.5 hover:text-primary transition-colors">
                            <PhoneIcon className="h-3.5 w-3.5 opacity-70" />
                            {lead.phone}
                        </div>
                        <div className="flex items-center gap-1.5">
                            <ArrowPathIcon className="h-3.5 w-3.5 opacity-70" />
                            <span>{lead.source || 'Direct entry'}</span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-8 lg:gap-12 text-right shrink-0">
                    <div className="space-y-1 w-28 hidden md:block text-left">
                        <p className="text-xs font-medium text-slate-500">Added on</p>
                        <p className="text-sm font-medium text-slate-900">
                            {lead.created_at || lead.createdAt
                                ? format(new Date(lead.created_at || lead.createdAt), 'dd MMM yyyy')
                                : '--'}
                        </p>
                    </div>

                    <div className="space-y-1 hidden xl:block w-40 text-left">
                        <p className="text-xs font-medium text-slate-500">Campaign</p>
                        <p className="text-sm font-medium text-slate-900 truncate">
                            {lead.campaign_name || 'General stream'}
                        </p>
                    </div>

                    <div className="space-y-1 w-28 text-left">
                        <p className="text-xs font-medium text-slate-500">Stage</p>
                        <div className="flex items-center gap-2 pt-0.5">
                            <div className="h-2 w-2 rounded-full" style={{ backgroundColor: stageColor }}></div>
                            <span className="text-sm font-medium text-slate-900">{lead.stage}</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 ml-4">
                        <button className="h-8 w-8 rounded-sm bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-primary hover:border-slate-300 transition-colors shadow-sm">
                            <ClockIcon className="h-4 w-4" />
                        </button>
                        <button className="h-8 w-8 rounded-sm bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-primary hover:border-slate-300 transition-colors shadow-sm">
                            <ArrowRightIcon className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

export default function LeadCenter() {
    const router = useRouter();
    const [leads, setLeads] = useState([]);
    const [confirmDialog, setConfirmDialog] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedLeads, setSelectedLeads] = useState([]);
    const [stages, setStages] = useState([]);
    const { user } = useAuth();
    const [mountTime, setMountTime] = useState(null);

    useEffect(() => {
        setMountTime(new Date());
    }, []);

    const [searchQuery, setSearchQuery] = useState('');
    const [activeStage, setActiveStage] = useState('all');
    const [selectedStatus, setSelectedStatus] = useState('All');
    const [showManageGroups, setShowManageGroups] = useState(true);
    const [showMoveDropdown, setShowMoveDropdown] = useState(false);
    const [totalCount, setTotalCount] = useState(0); // overall leads count returned by API

    const [showCreateGroup, setShowCreateGroup] = useState(false);
    const [newGroupName, setNewGroupName] = useState('');
    const [newGroupColor, setNewGroupColor] = useState('#f49d25');
    const [deletingGroupStatus, setDeletingGroupStatus] = useState(null);

    const fetchStages = useCallback(async () => {
        try {
            const response = await leadsAPI.getStageMetadata({ only_lms_sources: '1' });
            setStages(response.data?.data || []);
        } catch (err) {
            console.error('Error fetching stages:', err);
        }
    }, []);

    const fetchLeads = useCallback(async () => {
        try {
            setLoading(true);
            const params = {
                search: searchQuery,
                stage: activeStage === 'all' ? '' : activeStage,
                status: selectedStatus === 'All' ? '' : selectedStatus,
                only_lms_sources: '1',
                limit: 100
            };

            const response = await leadsAPI.getLeads(params);
            setLeads(response.data?.data || []);
            setTotalCount(response.data?.pagination?.total || 0);
            setError(null);
            fetchStages();
        } catch (err) {
            console.error('Error fetching leads:', err);
            setError('Failed to load leads data. Please check your connection.');
        } finally {
            setLoading(false);
        }
    }, [searchQuery, activeStage, selectedStatus, fetchStages]);

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchLeads();
        }, 500);

        const pollInterval = setInterval(() => {
            fetchLeads();
        }, 8000); // 8s polling for Lead Center

        return () => {
            clearTimeout(timer);
            clearInterval(pollInterval);
        };
    }, [fetchLeads]);

    // Listen for Voice Command Intent: CREATE_GROUP
    useEffect(() => {
        if (router.query.action === 'createGroup') {
            setShowManageGroups(true); // Open sidebar if closed
            setShowCreateGroup(true); // Reveal the creation input
            if (router.query.prefillName) {
                setNewGroupName(router.query.prefillName);
            }
        }
    }, [router.query]);

    const handleBulkMove = async (targetStage) => {
        if (selectedLeads.length === 0) return;
        try {
            setLoading(true);
            await leadsAPI.bulkMove(selectedLeads, targetStage);
            setSelectedLeads([]);
            fetchLeads();
        } catch (err) {
            console.error('Error moving leads:', err);
            setConfirmDialog({
                title: 'Failed to Move Leads',
                message: 'There was a problem moving the selected leads. Please try again.',
                confirmLabel: 'OK',
                cancelLabel: 'Close',
                variant: 'warning'
            });
        } finally {
            setLoading(false);
        }
    };

    const toggleLeadSelection = (id) => {
        setSelectedLeads(prev =>
            prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
        );
    };

    const handleDeleteStage = async (stageName) => {
        setConfirmDialog(null);
        setDeletingGroupStatus({ name: stageName, status: 'deleting' });
        try {
            await leadsAPI.deleteStage(stageName);
            setDeletingGroupStatus({ name: stageName, status: 'success' });
            fetchStages();
            fetchLeads();

            setTimeout(() => {
                setDeletingGroupStatus(null);
            }, 2500);
        } catch (err) {
            setDeletingGroupStatus(null);
            toast.error(err.response?.data?.message || 'Deletion Failed');
        }
    };

    const handleCreateStage = async (e) => {
        e.preventDefault();
        const trimmed = newGroupName.trim();
        if (!trimmed) return;

        // client-side duplicate check (case-insensitive)
        if (stages.some(s => s.name.toLowerCase() === trimmed.toLowerCase())) {
            setConfirmDialog({
                title: 'Duplicate Stage',
                message: 'Stage already exists',
                confirmLabel: 'OK',
                cancelLabel: 'Close',
                variant: 'warning'
            });
            return;
        }

        try {
            setLoading(true);
            await leadsAPI.createStage({ name: trimmed, color: newGroupColor });
            setNewGroupName('');
            setShowCreateGroup(false);
            fetchStages();
            fetchLeads();
        } catch (err) {
            console.error('Error creating stage:', err);
            const serverMsg = err?.response?.data?.message || err.message;
            setConfirmDialog({
                title: 'Stage Creation Failed',
                message: serverMsg || 'Failed to create stage.',
                confirmLabel: 'OK',
                cancelLabel: 'Close',
                variant: 'warning'
            });
        } finally {
            setLoading(false);
        }
    };

    const stageStatusMapping = {
        'Screening': ['Uncontacted', 'Not Interested', 'Not Responding', 'Dead', 'Qualified'],
        'Sourcing': ['Hot', 'Warm', 'Cold', 'Lost', 'Visit expected', 'Schedule', 'Done'],
        'Walk-in': ['Hot', 'Warm', 'Cold', 'Lost', 'Token expected', 'Re-Walkin'],
        'Closure': ['Hot', 'Warm', 'Cold', 'Lost']
    };

    return (
        <Layout>
            {/* confirmation dialog for warnings */}
            <ConfirmDialog config={confirmDialog} onClose={() => setConfirmDialog(null)} />

            {/* Deletion Full Screen Overlay */}
            <AnimatePresence>
                {deletingGroupStatus && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[1000] flex items-center justify-center bg-[#0d0d0f]/90 backdrop-blur-md"
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 10 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 10 }}
                            className="bg-white border border-slate-200 rounded-sm p-8 flex flex-col items-center max-w-sm text-center shadow-lg"
                        >
                            {deletingGroupStatus.status === 'deleting' ? (
                                <>
                                    <div className="h-12 w-12 mb-6 rounded-full border-2 border-red-500/20 border-t-red-500 animate-spin" />
                                    <h3 className="text-lg font-semibold text-slate-900 mb-2">Deleting Group</h3>
                                    <p className="text-xs font-medium text-slate-500 leading-relaxed">
                                        Deleting '<span className="text-red-600">{deletingGroupStatus.name}</span>'<br />Migrating leads to Screening...
                                    </p>
                                </>
                            ) : (
                                <>
                                    <div className="h-12 w-12 mb-6 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shadow-sm">
                                        <CheckIcon className="h-6 w-6 stroke-[3]" />
                                    </div>
                                    <h3 className="text-lg font-semibold text-emerald-600 mb-2">Operation Complete</h3>
                                    <p className="text-xs font-medium text-slate-500 leading-relaxed">
                                        Group deleted successfully.<br />Leads securely migrated.
                                    </p>
                                </>
                            )}
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            <Head>
                <title>Lead center | RealNext</title>
            </Head>

            <div className="relative min-h-screen bg-slate-50 text-slate-900 overflow-x-hidden">
                <div className="relative z-10 flex flex-col h-screen overflow-hidden">
                    <header className="border-b border-slate-200 bg-white px-6 md:px-8 h-16 flex items-center justify-between shrink-0 z-50 sticky top-0">
                        <div className="flex items-center gap-4 text-left">
                            <h1 className="text-xl font-semibold text-slate-900">
                                Lead Center
                            </h1>
                            <div className="flex items-center gap-2">
                                <div className="h-2 w-2 rounded-full bg-emerald-500" />
                                <span className="text-xs font-medium text-slate-500">Live</span>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="flex items-center bg-slate-50 border border-slate-200 rounded-sm p-0.5 shadow-sm mr-2 hidden sm:flex">
                                <button className="px-3 py-1.5 text-xs font-medium text-slate-900 bg-white shadow-sm border border-slate-200 rounded-sm">Pipeline</button>
                                <button className="px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors">Analytics</button>
                            </div>

                            <button
                                onClick={() => { setShowManageGroups(true); setShowCreateGroup(true); }}
                                className="flex items-center gap-2 px-3 py-1.5 rounded-sm bg-white border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors shadow-sm"
                            >
                                <PlusCircleIcon className="h-4 w-4" />
                                <span>Add Stage</span>
                            </button>

                            <button
                                onClick={() => window.location.reload()}
                                className="h-8 w-8 flex items-center justify-center rounded-sm bg-white border border-slate-200 text-slate-500 hover:text-slate-900 transition-colors shadow-sm"
                            >
                                <ArrowPathIcon className="h-4 w-4" />
                            </button>
                        </div>
                    </header>

                    <div className="bg-slate-50 border-b border-slate-200 px-6 md:px-8 py-3 flex items-center justify-between sticky top-16 z-40 shrink-0 overflow-hidden">
                        <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide flex-1 py-1 pr-8">
                            <button
                                onClick={() => { setActiveStage('all'); setSelectedStatus('All'); }}
                                className={`px-4 py-2 rounded-sm text-sm font-medium transition-colors whitespace-nowrap border shrink-0 ${activeStage === 'all'
                                    ? 'bg-blue-50 text-primary border-primary shadow-sm'
                                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:text-slate-900 shadow-sm'}`}
                            >
                                All Leads <span className="ml-1.5 opacity-60">({totalCount})</span>
                            </button>

                            <div className="h-5 w-px bg-slate-200 mx-2 shrink-0"></div>

                            {stages.map((stage) => (
                                <button
                                    key={stage.name}
                                    onClick={() => { setActiveStage(stage.name); setSelectedStatus('All'); }}
                                    className={`px-4 py-2 rounded-sm text-sm font-medium transition-colors flex items-center gap-2 whitespace-nowrap border group shrink-0 ${activeStage === stage.name
                                        ? 'bg-slate-800 text-white border-slate-800 shadow-sm'
                                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:text-slate-900 shadow-sm'}`}
                                >
                                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: stage.color || '#0078D4' }}></div>
                                    {stage.name} <span className="opacity-60 ml-1">{stage.count}</span>
                                </button>
                            ))}
                        </div>

                        <button
                            onClick={() => setShowManageGroups(!showManageGroups)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-sm border text-sm font-medium transition-colors ml-4 shrink-0 shadow-sm ${showManageGroups
                                ? 'bg-blue-50 text-primary border-primary'
                                : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'}`}
                        >
                            <AdjustmentsHorizontalIcon className="h-4 w-4" />
                            Stages
                        </button>
                    </div>

                    <div className="px-6 md:px-8 py-3 bg-white flex flex-col lg:flex-row items-start lg:items-center gap-4 border-b border-slate-200 shrink-0">
                        <div className="w-full lg:flex-1 relative group">
                            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4 transition-colors" />
                            <input
                                className="w-full bg-white border border-slate-300 rounded-sm pl-9 pr-4 py-2 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors shadow-sm"
                                placeholder="Search leads..."
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <div className="w-full lg:w-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                            <div className="relative w-full sm:w-auto">
                                <FunnelIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                                <select
                                    value={selectedStatus}
                                    onChange={(e) => setSelectedStatus(e.target.value)}
                                    className="w-full sm:w-[180px] bg-white border border-slate-300 text-sm font-medium text-slate-700 pl-9 pr-8 py-2 rounded-sm outline-none focus:border-primary transition-colors appearance-none cursor-pointer shadow-sm hover:bg-slate-50"
                                >
                                    <option value="All">All Statuses</option>
                                    {(activeStage === 'all'
                                        ? Array.from(new Set(Object.values(stageStatusMapping).flat()))
                                        : stageStatusMapping[activeStage] || []
                                    ).map(s => <option key={s} value={s}>{s}</option>)}
                                </select>
                                <ChevronDownIcon className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                            </div>
                            <div className="relative w-full sm:w-auto">
                                <ArrowsUpDownIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                                <select className="w-full sm:w-auto bg-white border border-slate-300 text-sm font-medium text-slate-700 pl-9 pr-8 py-2 rounded-sm outline-none focus:border-primary transition-colors appearance-none cursor-pointer shadow-sm hover:bg-slate-50">
                                    <option>Newest first</option>
                                    <option>Oldest first</option>
                                    <option>Top score</option>
                                </select>
                                <ChevronDownIcon className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                            </div>
                        </div>
                    </div>

                    <main className="flex-1 overflow-hidden flex relative">
                        <div className="flex-1 overflow-y-auto p-6 md:p-8 scrollbar-hide bg-background">
                            <div className="w-full flex flex-col gap-4 pb-24">
                                {loading && leads.length === 0 ? (
                                    <div className="flex items-center justify-center py-24">
                                        <div className="h-10 w-10 border-4 border-primary/10 border-t-primary rounded-full animate-spin" />
                                    </div>
                                ) : error ? (
                                    <div className="p-12 text-center text-rose-600 font-medium">{error}</div>
                                ) : leads.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center py-24 text-slate-400 bg-white border border-slate-200 border-dashed rounded-sm shadow-sm">
                                        <p className="text-sm font-medium">No leads found in this view</p>
                                    </div>
                                ) : (
                                    leads.map((lead) => (
                                        <LeadCard
                                            key={lead._id || lead.id}
                                            lead={lead}
                                            onClick={() => router.push(`/lms/leads/${lead._id || lead.id}`)}
                                            isSelected={selectedLeads.includes(lead._id || lead.id)}
                                            onSelect={() => toggleLeadSelection(lead._id || lead.id)}
                                            stages={stages}
                                        />
                                    ))
                                )}
                            </div>
                        </div>

                        <AnimatePresence>
                            {showManageGroups && (
                                <>
                                    <motion.div
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        onClick={() => setShowManageGroups(false)}
                                        className="absolute inset-0 z-40 bg-black/20 backdrop-blur-sm lg:hidden"
                                    />
                                    <motion.div
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: 20 }}
                                        transition={{ type: "spring", damping: 30, stiffness: 300 }}
                                        className="absolute lg:relative right-0 top-0 bottom-0 z-50 lg:z-10 w-full sm:w-[400px] border-l border-slate-200 bg-white shadow-2xl lg:shadow-none flex flex-col h-full shrink-0"
                                    >
                                        <header className="px-6 py-5 flex items-center justify-between border-b border-slate-200">
                                            <div className="flex flex-col text-left">
                                                <h3 className="text-lg font-semibold text-slate-900">Pipeline Stages</h3>
                                            </div>
                                            <button
                                                onClick={() => setShowManageGroups(false)}
                                                className="h-8 w-8 flex items-center justify-center rounded-sm border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-500 transition-colors shadow-sm"
                                            >
                                                <ArrowPathIcon className="h-4 w-4" />
                                            </button>
                                        </header>
                                        <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide bg-slate-50">
                                            <div className="space-y-4">
                                                <div className="flex items-center justify-between">
                                                    <p className="text-sm font-semibold text-slate-900">Manage Stages</p>
                                                    <button
                                                        onClick={() => setShowCreateGroup(!showCreateGroup)}
                                                        className="text-xs font-medium text-primary hover:text-blue-700 transition-colors bg-blue-50 px-3 py-1.5 rounded-sm border border-blue-100"
                                                    >
                                                        {showCreateGroup ? 'Cancel' : 'Add Stage'}
                                                    </button>
                                                </div>

                                                <AnimatePresence>
                                                    {showCreateGroup && (
                                                        <motion.form
                                                            initial={{ opacity: 0, y: -10 }}
                                                            animate={{ opacity: 1, y: 0 }}
                                                            exit={{ opacity: 0, y: -10 }}
                                                            onSubmit={handleCreateStage}
                                                            className="p-5 bg-white rounded-sm border border-slate-200 space-y-4 shadow-sm"
                                                        >
                                                            <div className="space-y-2 text-left">
                                                                <label className="text-xs font-semibold text-slate-700">Stage Name</label>
                                                                <input
                                                                    autoFocus
                                                                    type="text"
                                                                    value={newGroupName}
                                                                    onChange={(e) => setNewGroupName(e.target.value)}
                                                                    placeholder="Enter stage name..."
                                                                    className="w-full bg-white border border-slate-300 rounded-sm px-3 py-2 text-sm font-medium text-slate-900 outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors shadow-sm"
                                                                />
                                                            </div>
                                                            <button
                                                                type="submit"
                                                                disabled={!newGroupName || loading}
                                                                className="w-full py-2 bg-primary text-white rounded-sm text-sm font-medium shadow-sm hover:bg-blue-600 disabled:opacity-50 transition-colors"
                                                            >
                                                                Create Stage
                                                            </button>
                                                        </motion.form>
                                                    )}
                                                </AnimatePresence>

                                                <div className="space-y-2">
                                                    {stages.map((stage) => (
                                                        <div key={stage.name} className="group/item flex items-center justify-between p-3 bg-white border border-slate-200 rounded-sm hover:border-slate-300 transition-colors shadow-sm">
                                                            <div className="flex items-center gap-3 text-left">
                                                                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: stage.color || '#0078D4' }}></div>
                                                                <div className="flex flex-col">
                                                                    <span className="text-sm font-medium text-slate-900">{stage.name}</span>
                                                                    <span className="text-xs text-slate-500 mt-0.5">{stage.count} leads</span>
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center gap-2">
                                                                {stage.is_custom && (
                                                                    <button
                                                                        onClick={(e) => {
                                                                            e.stopPropagation();
                                                                            setConfirmDialog({
                                                                                title: 'Delete stage',
                                                                                message: `Are you sure you want to delete '${stage.name}'? Existing leads will be moved to Screening.`,
                                                                                confirmLabel: 'Delete',
                                                                                cancelLabel: 'Cancel',
                                                                                variant: 'danger',
                                                                                onConfirm: () => handleDeleteStage(stage.name)
                                                                            });
                                                                        }}
                                                                        className="h-8 w-8 flex items-center justify-center rounded-sm hover:bg-red-50 text-slate-400 hover:text-red-600 transition-colors"
                                                                    >
                                                                        <TrashIcon className="h-4 w-4" />
                                                                    </button>
                                                                )}
                                                                <button onClick={() => { setActiveStage(stage.name); setShowManageGroups(false); }} className="h-8 w-8 flex items-center justify-center rounded-sm border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 hover:text-slate-900 transition-colors">
                                                                    <ArrowRightIcon className="h-4 w-4" />
                                                                </button>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                </>
                            )}
                        </AnimatePresence>

                        <AnimatePresence>
                            {selectedLeads.length > 0 && (
                                <motion.div
                                    initial={{ y: 50, x: '-50%', opacity: 0 }}
                                    animate={{ y: 0, x: '-50%', opacity: 1 }}
                                    exit={{ y: 50, x: '-50%', opacity: 0 }}
                                    className="fixed bottom-10 left-1/2 z-50 min-w-[500px]"
                                >
                                    <div className="bg-white border border-slate-200 rounded-sm px-6 py-4 flex items-center justify-between gap-6 shadow-xl">
                                        <div className="flex items-center gap-4 text-left shrink-0">
                                            <div className="h-10 w-10 rounded-sm bg-primary text-white flex items-center justify-center shadow-sm">
                                                <span className="text-lg font-semibold">{selectedLeads.length}</span>
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="text-sm font-medium text-slate-900">Update {selectedLeads.length} leads</span>
                                                <span className="text-xs text-slate-500">Selection active</span>
                                            </div>
                                        </div>

                                        <div className="h-8 w-px bg-slate-200 shrink-0"></div>

                                        <div className="flex items-center gap-4 flex-1">
                                            <div
                                                className="relative flex-1"
                                                onMouseEnter={() => setShowMoveDropdown(true)}
                                                onMouseLeave={() => setShowMoveDropdown(false)}
                                            >
                                                <button className="w-full flex items-center justify-between gap-3 px-4 py-2 bg-slate-50 border border-slate-200 text-slate-900 rounded-sm text-sm font-medium hover:bg-slate-100 transition-colors shadow-sm">
                                                    <div className="flex items-center gap-2">
                                                        <ArrowPathIcon className="h-4 w-4 text-primary" />
                                                        <span>Move to stage</span>
                                                    </div>
                                                    <ChevronDownIcon className={`h-4 w-4 text-slate-500 transition-transform duration-300 ${showMoveDropdown ? 'rotate-180' : ''}`} />
                                                </button>
                                                <AnimatePresence>
                                                    {showMoveDropdown && (
                                                        <motion.div
                                                            initial={{ opacity: 0, y: 10 }}
                                                            animate={{ opacity: 1, y: 0 }}
                                                            exit={{ opacity: 0, y: 10 }}
                                                            className="absolute bottom-full left-0 w-full z-50 mb-2"
                                                        >
                                                            <div className="bg-white border border-slate-200 rounded-sm shadow-xl overflow-hidden p-1">
                                                                <p className="text-xs font-semibold text-slate-500 px-3 py-2">Destinations</p>
                                                                {stages.filter(s => s.name !== activeStage).map(s => (
                                                                    <button
                                                                        key={s.name}
                                                                        onClick={() => {
                                                                            handleBulkMove(s.name);
                                                                            setShowMoveDropdown(false);
                                                                        }}
                                                                        className="w-full text-left px-3 py-2 text-sm font-medium text-slate-700 hover:bg-primary hover:text-white rounded-sm transition-colors flex items-center justify-between group/dest"
                                                                    >
                                                                        <span>{s.name}</span>
                                                                        <ArrowRightIcon className="h-3 w-3 opacity-0 group-hover/dest:opacity-100 transition-all" />
                                                                    </button>
                                                                ))}
                                                            </div>
                                                        </motion.div>
                                                    )}
                                                </AnimatePresence>
                                            </div>
                                        </div>

                                        <button
                                            onClick={() => setSelectedLeads([])}
                                            className="h-10 w-10 flex items-center justify-center rounded-sm bg-white border border-slate-200 text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors shadow-sm shrink-0"
                                        >
                                            <ArrowPathIcon className="h-5 w-5 rotate-45" />
                                        </button>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <motion.div
                            className={`fixed bottom-10 z-40 transition-all duration-500 ease-out ${showManageGroups ? 'right-6 lg:right-[430px]' : 'right-6 lg:right-12'}`}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                        >
                            <button
                                onClick={() => router.push('/lms/leads/new')}
                                className="flex items-center gap-2 bg-primary px-6 py-3 rounded-sm text-white shadow-sm hover:bg-blue-600 transition-colors"
                            >
                                <PlusIcon className="h-4 w-4" />
                                <span className="text-sm font-medium">New Lead</span>
                            </button>
                        </motion.div>
                    </main>
                </div>
            </div>
        </Layout>
    );
}


