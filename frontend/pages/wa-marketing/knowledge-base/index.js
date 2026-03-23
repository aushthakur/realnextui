import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Layout from '../../../components/Layout';
import { knowledgeBasesAPI } from '../../../utils/api';
import { toast } from 'react-hot-toast';
import {
    AcademicCapIcon,
    PlusIcon,
    ArrowPathIcon,
    DocumentIcon,
    ArrowUpTrayIcon,
    TrashIcon,
    InformationCircleIcon,
    BookOpenIcon,
    XMarkIcon,
    ChevronRightIcon,
    CloudArrowUpIcon,
    HashtagIcon,
    MagnifyingGlassIcon,
    ChartBarIcon,
    BoltIcon,
    GlobeAltIcon
} from '@heroicons/react/24/outline';
import { motion, AnimatePresence } from 'framer-motion';

const KnowledgeBasePage = () => {
    const router = useRouter();
    const [kbs, setKbs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [selectedKb, setSelectedKb] = useState(null);
    const [documents, setDocuments] = useState([]);
    const [docsLoading, setDocsLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [isApiModalOpen, setIsApiModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [hasDocsFilter, setHasDocsFilter] = useState('all');

    const [newKb, setNewKb] = useState({ name: '', description: '' });

    useEffect(() => {
        fetchKbs();
    }, []);

    useEffect(() => {
        const querySearch = typeof router.query?.flt_search === 'string' ? router.query.flt_search : '';
        const queryStatus = typeof router.query?.flt_status === 'string' ? router.query.flt_status : 'all';
        const queryHasDocs = typeof router.query?.flt_has_docs === 'string' ? router.query.flt_has_docs : 'all';
        setSearchTerm(querySearch);
        setStatusFilter(queryStatus || 'all');
        setHasDocsFilter(queryHasDocs || 'all');
    }, [router.query?.flt_search, router.query?.flt_status, router.query?.flt_has_docs]);

    const filteredKbs = kbs.filter((kb) => {
        const name = (kb.name || '').toLowerCase();
        const desc = (kb.description || '').toLowerCase();
        const status = (kb.status || (kb.is_active ? 'active' : 'inactive')).toLowerCase();
        const docsCount = Number(kb.document_count || 0);
        const matchesSearch = !searchTerm || name.includes(searchTerm.toLowerCase()) || desc.includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'all' || status === statusFilter.toLowerCase();
        const matchesHasDocs =
            hasDocsFilter === 'all' ||
            (hasDocsFilter === 'yes' && docsCount > 0) ||
            (hasDocsFilter === 'no' && docsCount === 0);
        return matchesSearch && matchesStatus && matchesHasDocs;
    });

    const fetchKbs = async () => {
        setLoading(true);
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
            console.error(error);
            toast.error('Failed to load Knowledge Bases');
        } finally {
            setLoading(false);
        }
    };

    const handleCreateKb = async (e) => {
        e.preventDefault();
        try {
            await knowledgeBasesAPI.createKB(newKb);
            toast.success('Knowledge Base created successfully');
            setIsCreateModalOpen(false);
            setNewKb({ name: '', description: '' });
            fetchKbs();
        } catch (error) {
            console.error(error);
            toast.error('Failed to create Knowledge Base');
        }
    };

    const fetchDocuments = async (kb) => {
        setSelectedKb(kb);
        setDocsLoading(true);
        try {
            const response = await knowledgeBasesAPI.getDocuments(kb.id);
            const rawData = response.data?.data;
            let docsArray = [];

            if (Array.isArray(rawData)) {
                docsArray = rawData;
            } else if (rawData && Array.isArray(rawData.documents)) {
                docsArray = rawData.documents;
            } else if (Array.isArray(response.data)) {
                docsArray = response.data;
            }

            setDocuments(docsArray);
        } catch (error) {
            console.error(error);
            toast.error('Failed to load documents');
        } finally {
            setDocsLoading(false);
        }
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file || !selectedKb) return;

        const formData = new FormData();
        formData.append('file', file);

        setUploading(true);
        try {
            await knowledgeBasesAPI.uploadDocument(selectedKb.id, formData);
            toast.success('Document uploaded and processed');
            fetchDocuments(selectedKb);
            fetchKbs(); // Update document count
        } catch (error) {
            console.error(error);
            toast.error('Failed to upload document');
        } finally {
            setUploading(false);
        }
    };

    return (
        <Layout>
            <div className="relative min-h-screen bg-white">
                <Head>
                    <title>Knowledge Core | SYNASPE Premium</title>
                </Head>

                {/* Ambient Background Effects */}
                <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
                    <div className="absolute top-[10%] -left-[5%] w-[40%] h-[40%] bg-primary/5 blur-[120px] rounded-full opacity-50" />
                    <div className="absolute top-[40%] -right-[5%] w-[35%] h-[35%] bg-indigo-50/40 blur-[100px] rounded-full opacity-40" />
                </div>

                <div className="relative z-10 max-w-[1400px] mx-auto px-6 lg:px-12 py-12 space-y-12">
                    {/* ─── Header Section ────────────────────────────────────────── */}
                    <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-8">
                        <div className="space-y-4">
                            <div className="flex items-center gap-3">
                                <div className="h-2 w-12 bg-primary rounded-full" />
                                <span className="text-[10px] font-black uppercase tracking-[0.4em] text-primary">Data Intelligence</span>
                            </div>
                            <h1 className="text-6xl font-black text-slate-900 tracking-tighter italic uppercaseLeading">
                                Knowledge <span className="text-primary not-italic">Core</span>
                            </h1>
                            <p className="text-sm font-medium text-slate-400 max-w-xl leading-relaxed">
                                Curate and manage high-dimensional knowledge clusters to provide deep context for your autonomous AI agents.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-4">
                            <button
                                onClick={() => setIsApiModalOpen(true)}
                                className="h-14 px-6 rounded-2xl bg-slate-50 border border-slate-100 flex items-center gap-3 text-slate-400 hover:text-slate-900 transition-all font-bold text-[10px] uppercase tracking-widest shadow-sm"
                            >
                                <BookOpenIcon className="w-5 h-5" />
                                API Protocol
                            </button>
                            <button
                                onClick={fetchKbs}
                                className="h-14 w-14 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 hover:text-primary transition-all active:scale-95 shadow-sm"
                            >
                                <ArrowPathIcon className={`w-6 h-6 ${loading ? 'animate-spin' : ''}`} />
                            </button>
                            <button
                                onClick={() => setIsCreateModalOpen(true)}
                                className="h-16 px-8 bg-primary text-white rounded-[1.5rem] flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-blue-200 hover:-translate-y-1 active:translate-y-0 transition-all group"
                            >
                                <PlusIcon className="w-5 h-5 stroke-[3] group-hover:rotate-90 transition-transform duration-300" />
                                Initialize Collection
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                        {/* ─── Sidebar: Collections ──────────────────────────────────── */}
                        <div className="lg:col-span-4 space-y-6">
                            <div className="flex items-center justify-between px-2">
                                <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Memory Registries</h2>
                                <span className="px-2 py-0.5 bg-slate-100 text-[8px] font-black text-slate-400 rounded uppercase">{kbs.length} Total</span>
                            </div>

                            <div className="space-y-4 max-h-[700px] overflow-y-auto pr-2 custom-scrollbar">
                                {loading ? (
                                    Array(4).fill(0).map((_, i) => (
                                        <div key={i} className="h-28 rounded-[2rem] bg-slate-50 animate-pulse" />
                                    ))
                                ) : filteredKbs.length === 0 ? (
                                    <div className="bg-white/40 border border-dashed border-slate-200 rounded-[2.5rem] p-10 text-center">
                                        <InformationCircleIcon className="h-10 w-10 text-slate-200 mx-auto mb-4" />
                                        <p className="text-xs font-bold text-slate-300 uppercase tracking-widest leading-loose">No active registries detected</p>
                                    </div>
                                ) : (
                                    <AnimatePresence mode="popLayout">
                                        {filteredKbs.map((kb) => (
                                            <motion.div
                                                key={kb.id}
                                                layoutId={kb.id}
                                                onClick={() => fetchDocuments(kb)}
                                                initial={{ opacity: 0, x: -10 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                className={`p-6 rounded-[2rem] border transition-all cursor-pointer group relative overflow-hidden ${selectedKb?.id === kb.id
                                                        ? 'bg-primary/5 border-primary/20 shadow-sm'
                                                        : 'bg-white border-slate-100 hover:border-primary/20 hover:shadow-xl hover:shadow-blue-900/5'
                                                    }`}
                                            >
                                                {selectedKb?.id === kb.id && (
                                                    <motion.div
                                                        layoutId="active-indicator"
                                                        className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-12 bg-primary rounded-r-full"
                                                    />
                                                )}

                                                <div className="flex items-center justify-between mb-4">
                                                    <h3 className={`font-black text-lg tracking-tight italic uppercaseLeading ${selectedKb?.id === kb.id ? 'text-primary' : 'text-slate-900 group-hover:text-primary transition-colors'}`}>
                                                        {kb.name}
                                                    </h3>
                                                    {kb.is_active && (
                                                        <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                                    )}
                                                </div>

                                                <p className="text-xs font-medium text-slate-400 line-clamp-1 italic mb-6">
                                                    &ldquo;{kb.description || 'No registry parameters defined.'}&rdquo;
                                                </p>

                                                <div className="flex items-center gap-4">
                                                    <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-xl text-[8px] font-black uppercase tracking-widest text-slate-400 ring-1 ring-slate-100 group-hover:ring-primary/10 transition-all">
                                                        <DocumentIcon className="h-3 w-3" />
                                                        {kb.document_count || 0} Nodes
                                                    </div>
                                                    <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-xl text-[8px] font-black uppercase tracking-widest text-slate-400 ring-1 ring-slate-100 group-hover:ring-primary/10 transition-all">
                                                        <ChartBarIcon className="h-3 w-3" />
                                                        {kb.total_chunks || 0} Vectors
                                                    </div>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </AnimatePresence>
                                )}
                            </div>
                        </div>

                        {/* ─── Main Content: Document Management ──────────────────────── */}
                        <div className="lg:col-span-8">
                            <AnimatePresence mode="wait">
                                {selectedKb ? (
                                    <motion.div
                                        key={selectedKb.id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -20 }}
                                        className="bg-white rounded-[3rem] ring-1 ring-slate-100 shadow-2xl relative overflow-hidden h-full flex flex-col min-h-[600px]"
                                    >
                                        {/* Ambient Internal Blur */}
                                        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 blur-[80px] rounded-full -mr-20 -mt-20 pointer-events-none" />

                                        <div className="p-10 border-b border-slate-50 bg-slate-50/50 flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
                                            <div>
                                                <div className="flex items-center gap-3">
                                                    <h2 className="text-3xl font-black text-slate-900 tracking-tighter italic uppercaseLeading">{selectedKb.name}</h2>
                                                    <span className="px-3 py-1 bg-primary/5 text-primary text-[8px] font-black uppercase tracking-widest rounded-lg ring-1 ring-primary/10">Active Link</span>
                                                </div>
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mt-2">Node Registry Management</p>
                                            </div>

                                            <div className="flex items-center gap-4">
                                                <label className={`h-14 px-8 bg-indigo-500 text-white rounded-[1.25rem] flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-indigo-200 hover:-translate-y-1 active:translate-y-0 transition-all cursor-pointer ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}>
                                                    {uploading ? <ArrowPathIcon className="h-5 w-5 animate-spin" /> : <CloudArrowUpIcon className="h-5 w-5 stroke-[2.5]" />}
                                                    <span>{uploading ? 'Injection in progress...' : 'Inject New Data'}</span>
                                                    <input
                                                        type="file"
                                                        className="hidden"
                                                        onChange={handleFileUpload}
                                                        disabled={uploading}
                                                        accept=".pdf,.docx,.txt"
                                                    />
                                                </label>
                                            </div>
                                        </div>

                                        <div className="p-10 flex-1 relative z-10 custom-scrollbar overflow-y-auto">
                                            {docsLoading ? (
                                                <div className="flex flex-col items-center justify-center h-full space-y-4">
                                                    <div className="h-12 w-12 border-4 border-slate-100 border-t-primary rounded-2xl animate-spin" />
                                                    <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em]">Syncing Core Data...</p>
                                                </div>
                                            ) : documents.length === 0 ? (
                                                <div className="flex flex-col items-center justify-center h-full bg-slate-50/50 rounded-[2.5rem] border border-dashed border-slate-200 p-20 text-center">
                                                    <DocumentIcon className="h-20 w-20 text-slate-200 mb-6 stroke-[1]" />
                                                    <h3 className="text-xl font-black text-slate-400 tracking-tight italic uppercaseLeading mb-4">Registry <span className="text-slate-200 not-italic">Empty</span></h3>
                                                    <p className="text-sm font-medium text-slate-300 max-w-xs mx-auto mb-10 leading-relaxed italic">
                                                        No intelligence nodes detected. Upload documents to provide context for your neural networks.
                                                    </p>
                                                </div>
                                            ) : (
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                    {documents.map((doc, idx) => (
                                                        <motion.div
                                                            key={idx}
                                                            initial={{ opacity: 0, scale: 0.95 }}
                                                            animate={{ opacity: 1, scale: 1 }}
                                                            transition={{ delay: idx * 0.05 }}
                                                            className="group p-6 rounded-[2rem] bg-white ring-1 ring-slate-100 hover:ring-indigo-100 hover:shadow-2xl hover:shadow-indigo-900/5 transition-all duration-300 flex flex-col"
                                                        >
                                                            <div className="flex items-start gap-4 mb-6">
                                                                <div className="h-12 w-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-400 group-hover:bg-indigo-500 group-hover:text-white transition-all duration-500 ring-1 ring-indigo-100">
                                                                    <DocumentIcon className="h-6 w-6 stroke-[2]" />
                                                                </div>
                                                                <div className="flex-1 min-w-0">
                                                                    <h4 className="text-sm font-black text-slate-900 truncate uppercase tracking-tight">{doc.filename}</h4>
                                                                    <div className="flex items-center gap-2 mt-2">
                                                                        <span className="px-2 py-0.5 bg-indigo-50 text-[8px] font-black text-indigo-400 rounded uppercase tracking-widest ring-1 ring-indigo-100">
                                                                            {doc.file_type || '.pdf'}
                                                                        </span>
                                                                        <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Linked</span>
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            <div className="mt-auto grid grid-cols-2 gap-4 pt-6 border-t border-slate-50">
                                                                <div className="space-y-1">
                                                                    <p className="text-[8px] font-black text-slate-300 uppercase tracking-widest">Scale</p>
                                                                    <p className="text-[10px] font-black text-slate-600">{(doc.file_size / 1024).toFixed(1)} KB</p>
                                                                </div>
                                                                <div className="space-y-1">
                                                                    <p className="text-[8px] font-black text-slate-300 uppercase tracking-widest">Vectors</p>
                                                                    <p className="text-[10px] font-black text-indigo-400">{doc.chunk_count || 0} CHUNKS</p>
                                                                </div>
                                                                {doc.created_at && (
                                                                    <div className="col-span-2 mt-2">
                                                                        <p className="text-[8px] font-black text-slate-300 uppercase tracking-widest">Synchronized</p>
                                                                        <p className="text-[10px] font-black text-slate-600 mt-1">{new Date(doc.created_at).toLocaleDateString()}</p>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </motion.div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </motion.div>
                                ) : (
                                    <div className="h-full flex flex-col items-center justify-center py-32 bg-white rounded-[3rem] ring-1 ring-slate-100 shadow-sm relative overflow-hidden group">
                                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-slate-50/50 rounded-full blur-[60px] pointer-events-none group-hover:scale-110 transition-transform duration-700" />
                                        <div className="relative z-10 text-center">
                                            <div className="h-24 w-24 bg-slate-50 rounded-[2.5rem] flex items-center justify-center mx-auto mb-10 ring-1 ring-slate-100 shadow-inner group-hover:rotate-12 transition-transform duration-500">
                                                <AcademicCapIcon className="h-12 w-12 text-slate-200 stroke-[1.5]" />
                                            </div>
                                            <h2 className="text-4xl font-black text-slate-300 tracking-tighter italic uppercaseLeading">Cluster <span className="text-slate-100 not-italic">Awaiting</span></h2>
                                            <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.4em] mt-6 leading-relaxed">Select a Memory Registry to Begin Management</p>
                                        </div>
                                    </div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </div>

                {/* ─── Create Collection Modal ───────────────────────────────────── */}
                <AnimatePresence>
                    {isCreateModalOpen && (
                        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-sm">
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="bg-white w-full max-w-xl rounded-[3rem] ring-1 ring-slate-100 shadow-2xl relative overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 w-48 h-48 bg-primary/5 blur-[60px] rounded-full -mr-16 -mt-16 pointer-events-none" />

                                <div className="p-14 space-y-12">
                                    <div className="flex justify-between items-start">
                                        <div className="space-y-4">
                                            <div className="flex items-center gap-3">
                                                <div className="h-10 w-10 bg-primary/5 rounded-xl flex items-center justify-center text-primary ring-1 ring-primary/20">
                                                    <PlusIcon className="w-5 h-5 stroke-[3]" />
                                                </div>
                                                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Core Genesis</span>
                                            </div>
                                            <h2 className="text-4xl font-black text-slate-900 tracking-tighter italic uppercaseLeading">Namespace <span className="text-slate-300 not-italic">Creation</span></h2>
                                        </div>
                                        <button
                                            onClick={() => setIsCreateModalOpen(false)}
                                            className="h-12 w-12 rounded-2xl bg-slate-50 text-slate-400 flex items-center justify-center hover:bg-white hover:text-slate-900 ring-1 ring-slate-100 transition-all active:scale-95"
                                        >
                                            <XMarkIcon className="w-6 h-6" />
                                        </button>
                                    </div>

                                    <form onSubmit={handleCreateKb} className="space-y-8">
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Registry Namespace</label>
                                            <input
                                                type="text"
                                                required
                                                className="w-full bg-slate-50 border border-slate-100 rounded-[1.25rem] h-16 px-8 text-sm font-medium text-slate-900 placeholder-slate-300 focus:bg-white focus:border-primary/40 focus:ring-4 focus:ring-primary/5 outline-none transition-all"
                                                value={newKb.name}
                                                onChange={(e) => setNewKb({ ...newKb, name: e.target.value })}
                                                placeholder="e.g. MISSION_RECORDS_ALPHA"
                                            />
                                        </div>
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Contextual Description</label>
                                            <textarea
                                                className="w-full bg-slate-50 border border-slate-100 rounded-[1.5rem] p-8 text-sm font-medium text-slate-900 placeholder-slate-300 focus:bg-white focus:border-primary/40 focus:ring-4 focus:ring-primary/5 outline-none transition-all h-40 resize-none leading-relaxed italic"
                                                value={newKb.description}
                                                onChange={(e) => setNewKb({ ...newKb, description: e.target.value })}
                                                placeholder="Define the domain expertise this collection offers..."
                                            />
                                        </div>
                                        <div className="flex gap-6 pt-4">
                                            <button
                                                type="button"
                                                onClick={() => setIsCreateModalOpen(false)}
                                                className="flex-1 h-16 text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 hover:text-slate-900 transition-all"
                                            >
                                                Cancel Init
                                            </button>
                                            <button
                                                type="submit"
                                                className="flex-1 h-16 bg-primary text-white rounded-[1.25rem] text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-blue-200 hover:-translate-y-1 active:translate-y-0 transition-all"
                                            >
                                                Instantiate Now
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>

                {/* API Documentation Modal ────────────────────────────────────────── */}
                <AnimatePresence>
                    {isApiModalOpen && (
                        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-md">
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="bg-white w-full max-w-4xl rounded-[3rem] ring-1 ring-slate-100 shadow-2xl relative overflow-hidden max-h-[90vh] flex flex-col"
                            >
                                <div className="p-10 border-b border-slate-50 bg-slate-50/50 flex justify-between items-center relative z-10">
                                    <div className="flex items-center gap-5">
                                        <div className="h-14 w-14 rounded-2xl bg-white ring-1 ring-indigo-100 flex items-center justify-center text-indigo-500 shadow-sm">
                                            <BookOpenIcon className="w-8 h-8 stroke-[2]" />
                                        </div>
                                        <div>
                                            <h2 className="text-xl font-black text-slate-900 italic tracking-tight uppercase leading-none">API Protocol Reference</h2>
                                            <p className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em] mt-2">Neural Link v4.0.0</p>
                                        </div>
                                    </div>
                                    <button onClick={() => setIsApiModalOpen(false)} className="h-10 w-10 text-slate-300 hover:text-slate-900 transition-all">
                                        <XMarkIcon className="w-8 h-8" />
                                    </button>
                                </div>

                                <div className="p-14 overflow-y-auto space-y-12 custom-scrollbar relative z-10 pb-20">
                                    <div className="space-y-6">
                                        <div className="flex items-center gap-4">
                                            <span className="px-3 py-1 bg-indigo-50 text-[10px] font-black text-indigo-500 rounded-lg ring-1 ring-indigo-100 uppercase tracking-widest">GET</span>
                                            <h3 className="text-lg font-black text-slate-900 italic tracking-tight uppercase">/knowledge-base</h3>
                                        </div>
                                        <p className="text-sm font-medium text-slate-400 max-w-2xl leading-relaxed italic">Retrieve all data clusters associated with the current synchronization context.</p>
                                        <div className="relative group">
                                            <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-[1.5rem] blur opacity-10 group-hover:opacity-20 transition-all duration-1000" />
                                            <pre className="relative p-8 bg-slate-900 rounded-[1.5rem] text-xs font-mono text-indigo-200 overflow-x-auto shadow-2xl">
                                                {`[
  {
    "id": "node_64abc...",
    "name": "PRODUCT_CORE",
    "vector_count": 234,
    "status": "SYNCED"
  }
]`}
                                            </pre>
                                        </div>
                                    </div>

                                    <div className="space-y-6">
                                        <div className="flex items-center gap-4">
                                            <span className="px-3 py-1 bg-primary/5 text-[10px] font-black text-primary rounded-lg ring-1 ring-primary/10 uppercase tracking-widest">POST</span>
                                            <h3 className="text-lg font-black text-slate-900 italic tracking-tight uppercase">/knowledge-base</h3>
                                        </div>
                                        <pre className="p-8 bg-slate-900 rounded-[1.5rem] text-xs font-mono text-indigo-200 overflow-x-auto shadow-2xl">
                                            {`// Payload
{ "name": "GLOBAL_CORE", "type": "CONTEXT" }`}
                                        </pre>
                                    </div>

                                    <div className="space-y-6">
                                        <div className="flex items-center gap-4">
                                            <span className="px-3 py-1 bg-emerald-50 text-[10px] font-black text-emerald-500 rounded-lg ring-1 ring-emerald-100 uppercase tracking-widest">UPLOAD</span>
                                            <h3 className="text-lg font-black text-slate-900 italic tracking-tight uppercase">/{'{id}'}/upload</h3>
                                        </div>
                                        <div className="p-8 bg-slate-50 rounded-[1.5rem] border border-slate-100 flex items-start gap-4 italic font-medium text-slate-400 text-sm leading-relaxed">
                                            <BoltIcon className="w-5 h-5 text-emerald-500 stroke-[2] flex-shrink-0" />
                                            Multipart form-data transfer required for binary data injection. Maximum payload: 50MB.
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>

                <style jsx global>{`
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
            </div>
        </Layout>
    );
};

export default KnowledgeBasePage;
