import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import {
    PlusIcon,
    MagnifyingGlassIcon,
    TrashIcon,
    PencilIcon,
    BoltIcon,
    ChatBubbleBottomCenterTextIcon,
    CommandLineIcon,
    CpuChipIcon,
    BeakerIcon,
    XMarkIcon,
    ChevronRightIcon,
    SparklesIcon,
    SignalIcon,
    GlobeAltIcon,
    AdjustmentsHorizontalIcon,
    ArrowPathIcon
} from '@heroicons/react/24/outline';
import Layout from '../../../components/Layout';
import { botsAPI, knowledgeBasesAPI } from '../../../utils/api';
import { useAuth } from '../../../contexts/AuthContext';
import { toast } from 'react-hot-toast';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import { motion, AnimatePresence } from 'framer-motion';

export default function AIAppsList() {
    const router = useRouter();
    const [bots, setBots] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [modelFilter, setModelFilter] = useState('');
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showTestModal, setShowTestModal] = useState(false);
    const [selectedBot, setSelectedBot] = useState(null);
    const [kbs, setKbs] = useState([]);

    // Test Bot State
    const [testMessage, setTestMessage] = useState('');
    const [testResponse, setTestResponse] = useState(null);
    const [testing, setTesting] = useState(false);

    const [newBotData, setNewBotData] = useState({
        name: '',
        system_prompt: '',
        model: 'gpt-4o-mini',
        knowledge_base_ids: [],
        context_window: 10,
        temperature: 0.7
    });
    const [creating, setCreating] = useState(false);
    const [confirmDialog, setConfirmDialog] = useState(null);

    const { user } = useAuth();

    useEffect(() => {
        if (user) {
            fetchBots();
            fetchKBs();
        }
    }, [user]);

    useEffect(() => {
        const querySearch = typeof router.query?.flt_search === 'string' ? router.query.flt_search : '';
        const queryStatus = typeof router.query?.flt_status === 'string' ? router.query.flt_status : 'all';
        const queryModel = typeof router.query?.flt_model === 'string' ? router.query.flt_model : '';
        setSearchTerm(querySearch);
        setStatusFilter(queryStatus || 'all');
        setModelFilter(queryModel);
    }, [router.query?.flt_search, router.query?.flt_status, router.query?.flt_model]);

    const fetchBots = async () => {
        setLoading(true);
        try {
            const response = await botsAPI.getBots();
            // Handle both raw array and wrapped response formats
            const rawData = response.data?.data;
            let botsArray = [];

            if (Array.isArray(rawData)) {
                botsArray = rawData;
            } else if (rawData && Array.isArray(rawData.bots)) {
                botsArray = rawData.bots;
            } else if (Array.isArray(response.data)) {
                botsArray = response.data;
            }

            setBots(botsArray);
        } catch (error) {
            console.error('Failed to fetch bots', error);
            toast.error('Failed to load AI bots');
        } finally {
            setLoading(false);
        }
    };

    const fetchKBs = async () => {
        try {
            const response = await knowledgeBasesAPI.getKBs();
            const rawData = response.data?.data;
            let kbsArray = [];

            if (Array.isArray(rawData)) {
                kbsArray = rawData;
            } else if (rawData && Array.isArray(rawData.knowledge_bases)) {
                kbsArray = rawData.knowledge_bases;
            } else if (Array.isArray(response.data)) {
                kbsArray = response.data;
            }

            setKbs(kbsArray);
        } catch (error) {
            console.error('Failed to fetch knowledge bases', error);
        }
    };

    const handleCreateBot = async (e) => {
        e.preventDefault();
        setCreating(true);
        try {
            await botsAPI.createBot(newBotData);
            toast.success('AI Bot created successfully');
            setShowCreateModal(false);
            setNewBotData({
                name: '',
                system_prompt: '',
                model: 'gpt-4o-mini',
                knowledge_base_ids: [],
                context_window: 10,
                temperature: 0.7
            });
            fetchBots();
        } catch (error) {
            console.error('Failed to create bot:', error);
            toast.error(error.response?.data?.message || 'Failed to create AI bot');
        } finally {
            setCreating(false);
        }
    };

    const handleDeleteBot = (id) => {
        setConfirmDialog({
            title: 'Delete AI Bot',
            message: 'Are you sure you want to delete this AI bot? This cannot be undone.',
            confirmLabel: 'Delete Bot',
            variant: 'danger',
            onConfirm: async () => {
                try {
                    await botsAPI.deleteBot(id);
                    toast.success('Bot deleted');
                    setBots(prev => prev.filter(b => (b._id || b.id) !== id));
                } catch (error) {
                    toast.error('Failed to delete bot');
                }
            }
        });
    };

    const handleTestBot = async (e) => {
        e.preventDefault();
        if (!testMessage.trim()) return;
        setTesting(true);
        setTestResponse(null);
        try {
            const response = await botsAPI.testBot(selectedBot._id || selectedBot.id, {
                message: testMessage,
                user_phone: "919999999999" // Required by WFB API for testing
            });
            setTestResponse(response.data?.data || response.data);
        } catch (error) {
            toast.error('Test failed');
        } finally {
            setTesting(false);
        }
    };

    const filteredBots = (Array.isArray(bots) ? bots : []).filter(bot =>
        (
            bot.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            bot.system_prompt?.toLowerCase().includes(searchTerm.toLowerCase())
        ) &&
        (
            statusFilter === 'all' ||
            (statusFilter === 'active' && !!bot.is_active) ||
            (statusFilter === 'inactive' && !bot.is_active)
        ) &&
        (
            !modelFilter ||
            (bot.model || '').toLowerCase().includes(modelFilter.toLowerCase())
        )
    );

    return (
        <Layout>
            <Head>
                <title>AI Intelligence Hub | SYNASPE Premium</title>
            </Head>

            <div className="relative min-h-screen bg-white">
                {/* Ambient Background Effects */}
                <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
                    <div className="absolute top-[10%] -left-[5%] w-[40%] h-[40%] bg-primary/5 blur-[120px] rounded-full opacity-50" />
                    <div className="absolute top-[40%] -right-[5%] w-[35%] h-[35%] bg-indigo-50/40 blur-[100px] rounded-full opacity-40" />
                    <div className="absolute -bottom-[10%] left-[20%] w-[50%] h-[50%] bg-blue-50/30 blur-[140px] rounded-full opacity-30" />
                </div>

                <div className="relative z-10 max-w-[1400px] mx-auto px-6 lg:px-12 py-12 space-y-12">
                    {/* ─── Header Section ────────────────────────────────────────── */}
                    <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-8">
                        <div className="space-y-4">
                            <div className="flex items-center gap-3">
                                <div className="h-2 w-12 bg-primary rounded-full" />
                                <span className="text-[10px] font-black uppercase tracking-[0.4em] text-primary">Intelligence Nodes</span>
                            </div>
                            <h1 className="text-6xl font-black text-slate-900 tracking-tighter italic uppercaseLeading">
                                AI <span className="text-primary not-italic">Cluster</span>
                            </h1>
                            <p className="text-sm font-medium text-slate-400 max-w-xl leading-relaxed">
                                Deploy and manage autonomous neural agents trained on proprietary knowledge clusters to automate business interactions.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-4">
                            <button
                                onClick={fetchBots}
                                className="h-14 w-14 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 hover:text-primary transition-all active:scale-95 shadow-sm"
                            >
                                <ArrowPathIcon className={`w-6 h-6 ${loading ? 'animate-spin' : ''}`} />
                            </button>
                            <button
                                onClick={() => setShowCreateModal(true)}
                                className="h-16 px-8 bg-primary text-white rounded-[1.5rem] flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-blue-200 hover:-translate-y-1 active:translate-y-0 transition-all group"
                            >
                                <PlusIcon className="w-5 h-5 stroke-[3] group-hover:rotate-90 transition-transform duration-300" />
                                Initialize New Logic Unit
                            </button>
                        </div>
                    </div>

                    {/* ─── Filter Bar ────────────────────────────────────────────── */}
                    <div className="flex flex-col md:flex-row items-center gap-6">
                        <div className="relative flex-1 group">
                            <MagnifyingGlassIcon className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-300 group-focus-within:text-primary transition-colors" />
                            <input
                                type="text"
                                placeholder="Search neural registry (Name / Index)..."
                                className="w-full pl-16 pr-6 h-16 bg-white border border-slate-100 rounded-[1.5rem] text-sm font-medium text-slate-900 placeholder-slate-300 focus:ring-4 focus:ring-primary/5 focus:border-primary/40 focus:bg-white transition-all outline-none shadow-sm"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <div className="flex items-center bg-slate-50 p-2 rounded-[1.25rem] ring-1 ring-slate-100 shadow-inner">
                            {['all', 'active', 'inactive'].map((status) => (
                                <button
                                    key={status}
                                    onClick={() => setStatusFilter(status)}
                                    className={`px-6 h-12 rounded-[1rem] text-[10px] font-black uppercase tracking-widest transition-all ${statusFilter === status
                                            ? 'bg-white text-primary shadow-sm ring-1 ring-primary/10'
                                            : 'text-slate-400 hover:text-slate-600'
                                        }`}
                                >
                                    {status}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* ─── Bots Grid ────────────────────────────────────────────── */}
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-32 gap-6">
                            <div className="h-16 w-16 border-4 border-slate-100 border-t-primary rounded-[2rem] animate-spin shadow-inner" />
                            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-300 animate-pulse">Syncing Neural Nodes...</p>
                        </div>
                    ) : filteredBots.length === 0 ? (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-white/40 backdrop-blur-xl border border-dashed border-slate-200 rounded-[3rem] py-32 text-center"
                        >
                            <div className="h-24 w-24 bg-slate-50 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 ring-1 ring-slate-100 shadow-inner">
                                <CpuChipIcon className="h-12 w-12 text-slate-200" />
                            </div>
                            <h3 className="text-3xl font-black text-slate-900 tracking-tighter italic uppercaseLeading">Unit <span className="text-slate-300 not-italic">Not Detected</span></h3>
                            <p className="text-slate-400 text-sm mt-4 max-w-sm mx-auto font-medium leading-relaxed">
                                No active intelligence nodes found matching your current parameters.
                            </p>
                            <button
                                onClick={() => setShowCreateModal(true)}
                                className="mt-10 px-8 py-4 text-[10px] font-black uppercase tracking-widest text-primary hover:bg-primary/5 rounded-2xl transition-all"
                            >
                                <PlusIcon className="w-5 h-5 inline-block mr-2 stroke-[3]" />
                                Initialize Cluster
                            </button>
                        </motion.div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 xl:gap-10">
                            <AnimatePresence mode="popLayout">
                                {filteredBots.map((bot, index) => (
                                    <motion.div
                                        layout
                                        initial={{ opacity: 0, y: 20, scale: 0.95 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        transition={{ duration: 0.4, delay: index * 0.05 }}
                                        key={bot.id || bot._id}
                                        className="group relative bg-white rounded-[2.5rem] p-8 ring-1 ring-slate-100 hover:ring-primary/20 hover:shadow-2xl hover:shadow-blue-900/5 transition-all duration-500 flex flex-col h-full overflow-hidden"
                                    >
                                        {/* Premium Backdrop Glow */}
                                        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/2 hover:bg-primary/10 blur-[40px] rounded-full -mr-10 -mt-10 transition-all duration-500" />

                                        <div className="relative z-10 flex flex-1 flex-col">
                                            <div className="flex justify-between items-start mb-10">
                                                <div className="p-4 bg-primary/5 rounded-2xl text-primary ring-1 ring-primary/10 shadow-inner">
                                                    <CpuChipIcon className="h-7 w-7 stroke-[2]" />
                                                </div>
                                                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0">
                                                    <button
                                                        onClick={() => {
                                                            setSelectedBot(bot);
                                                            setShowTestModal(true);
                                                            setTestResponse(null);
                                                            setTestMessage('');
                                                        }}
                                                        className="h-10 w-10 flex items-center justify-center rounded-xl bg-slate-50 text-slate-400 hover:text-primary hover:bg-white ring-1 ring-slate-100 hover:shadow-lg transition-all active:scale-95"
                                                        title="Launch Simulator"
                                                    >
                                                        <BeakerIcon className="h-5 w-5 stroke-[2]" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteBot(bot._id || bot.id)}
                                                        className="h-10 w-10 flex items-center justify-center rounded-xl bg-slate-50 text-slate-400 hover:text-red-500 hover:bg-white ring-1 ring-slate-100 hover:shadow-lg transition-all active:scale-95"
                                                        title="Decommission Node"
                                                    >
                                                        <TrashIcon className="h-5 w-5 stroke-[2]" />
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="mb-8">
                                                <h3 className="text-2xl font-black text-slate-900 tracking-tighter italic uppercaseLeading group-hover:text-primary transition-colors">
                                                    {bot.name}
                                                </h3>
                                                <div className="flex items-center gap-3 mt-4">
                                                    <div className="px-3 py-1 bg-slate-50 text-[9px] font-black uppercase tracking-widest text-slate-500 rounded-lg ring-1 ring-slate-100">
                                                        {bot.model}
                                                    </div>
                                                    {bot.is_active && (
                                                        <div className="flex items-center gap-2">
                                                            <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                                            <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">Active Link</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            <p className="text-sm font-medium text-slate-400 leading-relaxed mb-8 line-clamp-3 italic">
                                                &ldquo;{bot.system_prompt || 'No system directives defined.'}&rdquo;
                                            </p>

                                            <div className="mt-auto pt-8 border-t border-slate-50 flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-8 w-8 bg-indigo-50 rounded-lg flex items-center justify-center text-indigo-400 ring-1 ring-indigo-100">
                                                        <CommandLineIcon className="h-4 w-4 stroke-[2]" />
                                                    </div>
                                                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                                                        {bot.knowledge_base_count || bot.knowledge_base_ids?.length || 0} Cluster Bonds
                                                    </span>
                                                </div>
                                                <div className="px-2 py-1 bg-slate-50 rounded-md text-[8px] font-black text-slate-300 font-mono tracking-tighter">
                                                    T: {bot.temperature}
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>
                    )}
                </div>

                {/* ─── Create/Edit Modal ────────────────────────────────────────── */}
                <AnimatePresence>
                    {showCreateModal && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 sm:p-12 overflow-y-auto bg-slate-900/40 backdrop-blur-sm">
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="bg-white w-full max-w-4xl rounded-[3rem] ring-1 ring-slate-100 shadow-2xl relative overflow-hidden"
                            >
                                {/* Ambient Internal Blur */}
                                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 blur-[80px] rounded-full -mr-20 -mt-20 pointer-events-none" />

                                <div className="p-10 sm:p-14 space-y-12">
                                    <div className="flex justify-between items-start">
                                        <div className="space-y-4">
                                            <div className="flex items-center gap-3">
                                                <div className="h-10 w-10 bg-primary/5 rounded-xl flex items-center justify-center text-primary ring-1 ring-primary/20">
                                                    <SparklesIcon className="w-5 h-5 stroke-[2.5]" />
                                                </div>
                                                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Neural Forge</span>
                                            </div>
                                            <h2 className="text-4xl font-black text-slate-900 tracking-tighter italic uppercaseLeading">Logic <span className="text-slate-300 not-italic">Genesis</span></h2>
                                        </div>
                                        <button
                                            onClick={() => setShowCreateModal(false)}
                                            className="h-12 w-12 rounded-2xl bg-slate-50 text-slate-400 flex items-center justify-center hover:bg-white hover:text-slate-900 ring-1 ring-slate-100 transition-all active:scale-95"
                                        >
                                            <XMarkIcon className="w-6 h-6" />
                                        </button>
                                    </div>

                                    <form onSubmit={handleCreateBot} className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                                        <div className="space-y-8">
                                            <div className="space-y-3">
                                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Assigned Name</label>
                                                <input
                                                    type="text"
                                                    required
                                                    className="w-full bg-slate-50 border border-slate-100 rounded-[1.25rem] h-16 px-8 text-sm font-medium text-slate-900 placeholder-slate-300 focus:bg-white focus:border-primary/40 focus:ring-4 focus:ring-primary/5 outline-none transition-all"
                                                    value={newBotData.name}
                                                    onChange={(e) => setNewBotData({ ...newBotData, name: e.target.value })}
                                                    placeholder="e.g. MISSION_CONCIERGE_01"
                                                />
                                            </div>

                                            <div className="space-y-3">
                                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400 ml-1">Linguistic Core (Model)</label>
                                                <select
                                                    className="w-full bg-slate-50 border border-slate-100 rounded-[1.25rem] h-16 px-8 text-sm font-black uppercase tracking-widest text-slate-900 appearance-none focus:bg-white focus:border-indigo-400/40 outline-none transition-all"
                                                    value={newBotData.model}
                                                    onChange={(e) => setNewBotData({ ...newBotData, model: e.target.value })}
                                                >
                                                    <option value="gpt-4o-mini">GPT-4O MINI (Efficient)</option>
                                                    <option value="gpt-4o">GPT-4O (Superior)</option>
                                                </select>
                                            </div>

                                            <div className="space-y-3">
                                                <div className="flex justify-between items-center mb-4">
                                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Logic Variance (Temp): {newBotData.temperature}</label>
                                                </div>
                                                <input
                                                    type="range"
                                                    min="0"
                                                    max="1"
                                                    step="0.1"
                                                    className="w-full accent-primary h-2 bg-slate-100 rounded-full appearance-none cursor-pointer"
                                                    value={newBotData.temperature}
                                                    onChange={(e) => setNewBotData({ ...newBotData, temperature: parseFloat(e.target.value) })}
                                                />
                                                <div className="flex justify-between text-[8px] font-black uppercase tracking-widest text-slate-300 mt-2 px-1">
                                                    <span>Determinative</span>
                                                    <span>Creative</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-8">
                                            <div className="space-y-3">
                                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Neural Directives (System Prompt)</label>
                                                <textarea
                                                    required
                                                    className="w-full bg-slate-50 border border-slate-100 rounded-[1.5rem] p-8 text-sm font-medium text-slate-900 placeholder-slate-300 focus:bg-white focus:border-primary/40 focus:ring-4 focus:ring-primary/5 outline-none transition-all h-[210px] resize-none leading-relaxed italic"
                                                    value={newBotData.system_prompt}
                                                    onChange={(e) => setNewBotData({ ...newBotData, system_prompt: e.target.value })}
                                                    placeholder="Define the core logic, tone, and behavioral constraints..."
                                                />
                                            </div>

                                            <div className="p-8 bg-indigo-50/50 rounded-[1.5rem] border border-indigo-100">
                                                <div className="flex items-center gap-3 mb-6">
                                                    <GlobeAltIcon className="w-4 h-4 text-indigo-400 stroke-[2.5]" />
                                                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400">Knowledge Clusters</span>
                                                </div>
                                                <div className="max-h-32 overflow-y-auto space-y-3 custom-scrollbar pr-4">
                                                    {kbs.length === 0 ? (
                                                        <div className="py-4 text-center italic text-[10px] text-slate-400">Neural Network Isolated (No KB)</div>
                                                    ) : kbs.map(kb => (
                                                        <label key={kb._id || kb.id} className="flex items-center group cursor-pointer">
                                                            <div className="relative">
                                                                <input
                                                                    type="checkbox"
                                                                    className="peer sr-only"
                                                                    checked={newBotData.knowledge_base_ids.includes(kb.kb_id || kb._id || kb.id)}
                                                                    onChange={(e) => {
                                                                        const kbIdToUse = kb.kb_id || kb._id || kb.id;
                                                                        const ids = e.target.checked
                                                                            ? [...newBotData.knowledge_base_ids, kbIdToUse]
                                                                            : newBotData.knowledge_base_ids.filter(id => id !== kbIdToUse);
                                                                        setNewBotData({ ...newBotData, knowledge_base_ids: ids });
                                                                    }}
                                                                />
                                                                <div className="h-6 w-11 bg-slate-200 peer-checked:bg-primary rounded-full transition-all duration-300" />
                                                                <div className="absolute left-1 top-1 h-4 w-4 bg-white rounded-full transition-all duration-300 peer-checked:left-6" />
                                                            </div>
                                                            <span className="ml-4 text-xs font-black text-slate-600 uppercase tracking-widest group-hover:text-slate-900 transition-colors">{kb.name}</span>
                                                        </label>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="lg:col-span-2 pt-8 flex justify-end gap-6">
                                            <button
                                                type="button"
                                                onClick={() => setShowCreateModal(false)}
                                                className="px-8 text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 hover:text-slate-900 transition-all"
                                            >
                                                Cancel Procedure
                                            </button>
                                            <button
                                                type="submit"
                                                disabled={creating}
                                                className="px-10 h-16 bg-primary text-white rounded-[1.25rem] text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-blue-200 hover:-translate-y-1 active:translate-y-0 transition-all disabled:opacity-50"
                                            >
                                                {creating ? (
                                                    <div className="flex items-center gap-3">
                                                        <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                        Generating Unit...
                                                    </div>
                                                ) : 'Finalize Neural Unit'}
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>

                {/* ─── Simulation Modal (Test) ──────────────────────────────────── */}
                <AnimatePresence>
                    {showTestModal && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-md">
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9, y: 30 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="bg-white w-full max-w-2xl rounded-[3rem] ring-1 ring-slate-100 shadow-2xl relative overflow-hidden"
                            >
                                <div className="p-10 border-b border-slate-50 bg-slate-50/50 flex justify-between items-center">
                                    <div className="flex items-center gap-5">
                                        <div className="h-14 w-14 rounded-2xl bg-white ring-1 ring-indigo-100 flex items-center justify-center text-indigo-500 shadow-sm">
                                            <BeakerIcon className="w-8 h-8 stroke-[2]" />
                                        </div>
                                        <div>
                                            <h2 className="text-xl font-black text-slate-900 italic tracking-tight uppercase leading-none">{selectedBot.name}</h2>
                                            <p className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em] mt-2">Simulation Sandbox v2.0</p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => setShowTestModal(false)}
                                        className="h-10 w-10 text-slate-300 hover:text-slate-900 transition-colors"
                                    >
                                        <XMarkIcon className="w-6 h-6" />
                                    </button>
                                </div>

                                <div className="p-10 space-y-8">
                                    <div className="bg-slate-50/50 rounded-[2rem] border border-slate-100 h-[400px] flex flex-col relative overflow-hidden">
                                        {/* Noise overlay */}
                                        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] pointer-events-none" />

                                        <div className="flex-1 overflow-y-auto p-10 custom-scrollbar space-y-8 relative z-10">
                                            {testResponse ? (
                                                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
                                                    <div className="flex justify-end">
                                                        <div className="max-w-[85%] bg-primary text-white rounded-[1.5rem] rounded-tr-[0.25rem] px-6 py-4 text-sm font-medium shadow-xl shadow-blue-500/10 italic">
                                                            {testMessage}
                                                        </div>
                                                    </div>
                                                    <div className="flex justify-start">
                                                        <div className="max-w-[85%] bg-white ring-1 ring-slate-100 rounded-[1.5rem] rounded-tl-[0.25rem] px-6 py-4 shadow-xl shadow-indigo-900/5">
                                                            <p className="text-sm font-medium text-slate-700 leading-relaxed italic">&ldquo;{testResponse.bot_response || testResponse.response}&rdquo;</p>
                                                            <div className="mt-4 pt-4 border-t border-slate-50 flex gap-6 text-[8px] font-black uppercase tracking-[0.2em] text-slate-300">
                                                                <span className="flex items-center gap-1.5"><HashtagIcon className="h-3 w-3" /> Payload: {testResponse.tokens_used} Units</span>
                                                                <span className="flex items-center gap-1.5"><GlobeAltIcon className="h-3 w-3" /> Core: {testResponse.model_used}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ) : testing ? (
                                                <div className="flex-1 flex flex-col items-center justify-center h-full gap-4">
                                                    <div className="flex gap-2">
                                                        {[0, 1, 2].map(i => (
                                                            <motion.div
                                                                key={i}
                                                                animate={{ scale: [1, 1.5, 1], opacity: [0.3, 1, 0.3] }}
                                                                transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                                                                className="h-2 w-2 rounded-full bg-indigo-400"
                                                            />
                                                        ))}
                                                    </div>
                                                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-400/60">Neural Processing...</span>
                                                </div>
                                            ) : (
                                                <div className="flex-1 flex flex-col items-center justify-center h-full opacity-20">
                                                    <SignalIcon className="h-20 w-20 text-slate-400 mb-4 stroke-[1]" />
                                                    <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Sandbox Idle</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <form onSubmit={handleTestBot} className="flex gap-4">
                                        <div className="flex-1 relative group">
                                            <input
                                                type="text"
                                                className="w-full bg-slate-50 border border-slate-100 rounded-[1.5rem] h-16 px-8 text-sm font-medium text-slate-900 placeholder-slate-300 focus:bg-white focus:border-indigo-400/40 outline-none transition-all"
                                                placeholder="Transmit test payload..."
                                                value={testMessage}
                                                onChange={(e) => setTestMessage(e.target.value)}
                                                disabled={testing}
                                            />
                                            <div className="absolute right-6 top-1/2 -translate-y-1/2">
                                                <AdjustmentsHorizontalIcon className="h-5 w-5 text-slate-200 group-focus-within:text-indigo-400 transition-colors" />
                                            </div>
                                        </div>
                                        <button
                                            type="submit"
                                            disabled={testing || !testMessage.trim()}
                                            className="h-16 w-16 bg-indigo-500 text-white rounded-2xl flex items-center justify-center shadow-xl shadow-indigo-200 hover:-translate-y-1 active:translate-y-0 active:scale-95 transition-all disabled:opacity-50"
                                        >
                                            <BoltIcon className="h-6 w-6 stroke-[2]" />
                                        </button>
                                    </form>
                                </div>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>

                <ConfirmDialog config={confirmDialog} onClose={() => setConfirmDialog(null)} />
            </div>

            <style jsx>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 6px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: #f1f5f9;
                    border-radius: 10px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: #e2e8f0;
                }
                .uppercaseLeading {
                    line-height: 0.9;
                }
            `}</style>
        </Layout>
    );
}

function HashtagIcon({ className }) {
    return <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 8.25h13.5M5.25 15.75h13.5m-2.25-12 3 3m-3 3 3-3m-13.5 12-3-3m3-3-3 3" />
    </svg>;
}

