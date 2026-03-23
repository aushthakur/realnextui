import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Layout from '../../../components/Layout';
import { Button } from '../../../components/ui/Button';
import axios, { botsAPI } from '../../../utils/api';
import { toast } from 'react-hot-toast';
import {
    Cog6ToothIcon,
    PhoneIcon,
    PlusIcon,
    ShieldCheckIcon,
    ServerStackIcon,
    GlobeAltIcon,
    KeyIcon,
    ChevronRightIcon,
    ArrowPathIcon,
    CommandLineIcon,
    ShieldExclamationIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../../../contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

export default function WAMarketingSettings() {
    const router = useRouter();
    const { user } = useAuth();
    const isSuperAdmin = user?.role === 'super_admin' || user?.is_super_admin;

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const isCredentialSetupMode = router.query?.setup === 'wa';

    const [waSettings, setWaSettings] = useState({
        wa_email: '',
        wa_password: '',
        meta_app_id: '',
        waba_id: '',
        system_user_token: '',
        webhook_verify_token: '',
        credentials_source: 'client',
        credentials_configured: false
    });

    const [phoneNumbers, setPhoneNumbers] = useState([]);
    const [showPhoneModal, setShowPhoneModal] = useState(false);
    const [addingPhone, setAddingPhone] = useState(false);
    const [phoneForm, setPhoneForm] = useState({
        phone_number_id: '',
        display_name: '',
        bot_id: ''
    });
    const [bots, setBots] = useState([]);
    const sectionFilter = typeof router.query?.flt_section === 'string' ? router.query.flt_section : 'all';

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [waRes, phonesRes] = await Promise.all([
                axios.get('/api/wfb-settings/whatsapp').catch(() => ({ data: { data: {} } })),
                axios.get('/api/wfb-settings/phone-numbers').catch(() => ({ data: { data: [] } }))
            ]);

            if (waRes.data?.data) {
                setWaSettings({
                    wa_email: waRes.data.data.wa_email || '',
                    wa_password: waRes.data.data.wa_password || '',
                    meta_app_id: waRes.data.data.meta_app_id || '',
                    waba_id: waRes.data.data.waba_id || '',
                    system_user_token: waRes.data.data.system_user_token || '',
                    webhook_verify_token: waRes.data.data.webhook_verify_token || '',
                    credentials_source: waRes.data.data.credentials_source || 'client',
                    credentials_configured: !!waRes.data.data.credentials_configured
                });
            }
            if (phonesRes.data?.data) {
                setPhoneNumbers(phonesRes.data.data);
            }

            // Fetch bots for selection (from WFB directly via botsAPI)
            try {
                const botsRes = await botsAPI.getBots();
                const rawBots = botsRes.data?.data;
                const botsArray = Array.isArray(rawBots) ? rawBots
                    : Array.isArray(rawBots?.bots) ? rawBots.bots
                        : Array.isArray(botsRes.data) ? botsRes.data
                            : [];
                setBots(botsArray);
            } catch (botError) {
                console.error('Failed to fetch bots for settings:', botError);
            }
        } catch (error) {
            console.error('Failed to fetch settings:', error);
            toast.error('Failed to load settings data');
        } finally {
            setLoading(false);
        }
    };

    const handleSaveWaSettings = async (e) => {
        e.preventDefault();
        const payload = { ...waSettings };
        if (isSuperAdmin && waSettings.credentials_source === 'env') {
            delete payload.wa_email;
            delete payload.wa_password;
        }

        setSaving(true);
        try {
            await axios.post('/api/wfb-settings/whatsapp', payload);
            toast.success('WhatsApp API Integration saved successfully');
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || 'Failed to save settings');
        } finally {
            setSaving(false);
        }
    };


    const handleAddPhoneSubmit = async (e) => {
        e.preventDefault();
        setAddingPhone(true);
        try {
            await axios.post('/api/wfb-settings/phone-numbers', phoneForm);
            toast.success('Phone Number registered successfully');
            setShowPhoneModal(false);
            setPhoneForm({ phone_number_id: '', display_name: '', bot_id: '' });

            // Refresh phone numbers
            const res = await axios.get('/api/wfb-settings/phone-numbers');
            setPhoneNumbers(res.data?.data || []);
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || 'Failed to add phone number');
        } finally {
            setAddingPhone(false);
        }
    };

    if (loading) {
        return (
            <Layout>
                <div className="flex flex-col items-center justify-center min-h-[70vh] gap-6">
                    <div className="relative">
                        <div className="h-20 w-20 border-[3px] border-slate-100 rounded-2xl animate-spin"></div>
                        <div className="absolute inset-0 h-20 w-20 border-t-[3px] border-primary rounded-2xl animate-spin"></div>
                        <Cog6ToothIcon className="absolute inset-0 m-auto h-8 w-8 text-primary animate-pulse" />
                    </div>
                    <div className="text-center">
                        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary mb-2">System Initializing</p>
                        <p className="text-sm font-medium text-slate-400">Syncing Integration Protocols...</p>
                    </div>
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            <Head>
                <title>Marketing Settings | SYNASPE Premium</title>
            </Head>

            <div className="relative min-h-screen bg-white text-slate-900 selection:bg-blue-100 overflow-x-hidden font-sans pb-20">
                {/* Ambient Effects */}
                <div className="fixed inset-0 pointer-events-none z-0">
                    <div className="absolute top-0 right-0 w-[1000px] h-[1000px] bg-blue-50/20 blur-[130px] rounded-full -translate-y-1/2 translate-x-1/2 opacity-70" />
                    <div className="absolute bottom-0 left-0 w-[800px] h-[800px] bg-indigo-50/20 blur-[120px] rounded-full translate-y-1/2 -translate-x-1/2 opacity-50" />
                </div>

                <div className="relative z-10 max-w-[1400px] mx-auto px-6 lg:px-12 py-12 space-y-12">
                    {/* ─── Header ─────────────────────────────────────────────── */}
                    <div className="bg-white/40 backdrop-blur-2xl ring-1 ring-slate-100 rounded-[3rem] p-10 md:p-14 shadow-2xl shadow-blue-900/5 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 blur-[100px] rounded-full translate-x-1/2 -translate-y-1/2 transition-all group-hover:bg-primary/10" />

                        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-10 relative z-10">
                            <div>
                                <div className="flex items-center gap-4 mb-6">
                                    <div className="h-12 w-12 bg-primary/10 rounded-[1.25rem] flex items-center justify-center text-primary ring-1 ring-primary/20 shadow-inner">
                                        <Cog6ToothIcon className="h-7 w-7 stroke-[2.5]" />
                                    </div>
                                    <span className="text-[11px] font-black uppercase tracking-[0.4em] text-primary">System Registry</span>
                                </div>
                                <h1 className="text-5xl lg:text-6xl font-black text-slate-900 tracking-tighter italic uppercase leading-[0.9]">
                                    Marketing <span className="text-primary not-italic">Infrastructure</span>
                                </h1>
                                <p className="text-sm font-medium text-slate-400 mt-6 max-w-2xl leading-relaxed">
                                    Configure core API nodes, manage multi-tenant integration protocols, and deploy secure communication channels across the global ecosystem.
                                </p>
                            </div>

                            <div className="flex items-center gap-3">
                                <div className="p-1.5 bg-slate-50 rounded-2xl ring-1 ring-slate-100 flex items-center gap-1 shadow-sm">
                                    <div className="px-5 py-2 bg-white rounded-xl shadow-sm ring-1 ring-slate-100 text-[10px] font-black uppercase tracking-widest text-primary">Current Node: US-EAST-1</div>
                                    <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse ml-2 mr-3" />
                                </div>
                            </div>
                        </div>
                    </div>

                    {isSuperAdmin && (sectionFilter === 'all' || sectionFilter === 'security') && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-indigo-50/80 backdrop-blur-md ring-1 ring-indigo-100 rounded-[2.5rem] p-8 flex items-start gap-6 shadow-xl shadow-indigo-900/5 group"
                        >
                            <div className="h-14 w-14 bg-white rounded-2xl flex items-center justify-center shadow-sm ring-1 ring-indigo-200 text-indigo-600 shrink-0 group-hover:scale-110 transition-transform">
                                <ShieldCheckIcon className="w-8 h-8 stroke-[2.5]" />
                            </div>
                            <div>
                                <h3 className="text-lg font-black text-indigo-900 italic tracking-tight uppercase">Elevated Privilege Detected</h3>
                                <p className="text-xs font-medium text-indigo-600/70 mt-2 uppercase tracking-widest leading-relaxed">
                                    Hyper-Admin context operational. System-level credentials retrieved via ENV_VAR nodes. Security protocols enforced.
                                </p>
                            </div>
                        </motion.div>
                    )}

                    {!isSuperAdmin && isCredentialSetupMode && !(waSettings.wa_email && waSettings.wa_password) && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-amber-50/80 backdrop-blur-md ring-1 ring-amber-100 rounded-[2.5rem] p-8 flex items-center gap-6 shadow-xl shadow-amber-900/5"
                        >
                            <div className="h-12 w-12 bg-white rounded-xl flex items-center justify-center text-amber-600 shadow-sm ring-1 ring-amber-200 shrink-0">
                                <ShieldExclamationIcon className="w-7 h-7 stroke-[2.5]" />
                            </div>
                            <div>
                                <h3 className="text-sm font-black text-amber-900 uppercase tracking-widest">Action Required: Protocol Initialization</h3>
                                <p className="text-[10px] font-bold text-amber-700/60 mt-1 uppercase tracking-widest">WhatsApp credentials must be indexed before module engagement can proceed.</p>
                            </div>
                        </motion.div>
                    )}

                    <div className="grid grid-cols-1 xl:grid-cols-5 gap-10">
                        {/* Left Column: Core Credentials */}
                        {(sectionFilter === 'all' || sectionFilter === 'api' || sectionFilter === 'whatsapp') && (
                            <div className="xl:col-span-3 space-y-8">
                                <div className="bg-white/60 backdrop-blur-xl ring-1 ring-slate-100 shadow-2xl shadow-blue-900/5 rounded-[3rem] overflow-hidden transition-all duration-500 hover:shadow-primary/10">
                                    <div className="px-10 py-8 border-b border-slate-50 bg-slate-50/30 flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <div className="h-10 w-10 bg-white rounded-xl flex items-center justify-center text-primary shadow-sm ring-1 ring-slate-100">
                                                <ServerStackIcon className="w-6 h-6 stroke-[2.5]" />
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-black text-slate-900 italic tracking-tight uppercaseLeading">API Integration Hub</h3>
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">FlowZapp Synchronization Matrix</p>
                                            </div>
                                        </div>
                                        <div className="px-4 py-1.5 bg-blue-50 text-primary text-[9px] font-black uppercase tracking-[0.2em] rounded-full ring-1 ring-blue-100 shadow-sm">Secure Node</div>
                                    </div>

                                    <form onSubmit={handleSaveWaSettings} className="p-10">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
                                            <div className="space-y-3">
                                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Integration Endpoint</label>
                                                <div className="relative group">
                                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                                        <GlobeAltIcon className="h-5 w-5 text-slate-300 group-focus-within:text-primary transition-colors" />
                                                    </div>
                                                    <input
                                                        type="email"
                                                        required
                                                        className="block w-full pl-12 pr-4 bg-slate-50/50 border border-slate-100 rounded-2xl py-4 text-sm font-medium text-slate-900 placeholder-slate-300 focus:ring-2 focus:ring-primary/20 focus:border-primary/50 focus:bg-white transition-all outline-none"
                                                        value={waSettings.wa_email}
                                                        onChange={(e) => setWaSettings({ ...waSettings, wa_email: e.target.value })}
                                                        placeholder="account@synapse.io"
                                                        disabled={isSuperAdmin && waSettings.credentials_source === 'env'}
                                                    />
                                                </div>
                                            </div>
                                            <div className="space-y-3">
                                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">
                                                    Registry Key <span className="opacity-40 italic">({(isSuperAdmin && waSettings.credentials_source === 'env') ? 'System Protected' : 'Secure Vault'})</span>
                                                </label>
                                                <div className="relative group">
                                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                                        <KeyIcon className="h-5 w-5 text-slate-300 group-focus-within:text-primary transition-colors" />
                                                    </div>
                                                    <input
                                                        type="password"
                                                        required
                                                        className="block w-full pl-12 pr-4 bg-slate-50/50 border border-slate-100 rounded-2xl py-4 text-sm font-medium text-slate-900 placeholder-slate-300 focus:ring-2 focus:ring-primary/20 focus:border-primary/50 focus:bg-white transition-all outline-none"
                                                        value={waSettings.wa_password}
                                                        onChange={(e) => setWaSettings({ ...waSettings, wa_password: e.target.value })}
                                                        placeholder="••••••••••••"
                                                        disabled={isSuperAdmin && waSettings.credentials_source === 'env'}
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-8 pt-10 border-t border-slate-50">
                                            <div className="flex items-center gap-3">
                                                <CommandLineIcon className="h-5 w-5 text-primary stroke-[2.5]" />
                                                <h4 className="text-xs font-black text-primary uppercase tracking-[0.3em]">Meta Platform Metadata</h4>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                                <div className="space-y-3">
                                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Business Identity (WABA)</label>
                                                    <input
                                                        type="text"
                                                        className="block w-full bg-slate-50/50 border border-slate-100 rounded-2xl py-4 px-6 text-sm font-medium text-slate-900 focus:ring-2 focus:ring-primary/20 focus:border-primary/50 focus:bg-white outline-none transition-all"
                                                        value={waSettings.waba_id}
                                                        onChange={(e) => setWaSettings({ ...waSettings, waba_id: e.target.value })}
                                                        placeholder="ID_META_..."
                                                    />
                                                </div>
                                                <div className="space-y-3">
                                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Meta application ID</label>
                                                    <input
                                                        type="text"
                                                        className="block w-full bg-slate-50/50 border border-slate-100 rounded-2xl py-4 px-6 text-sm font-medium text-slate-900 focus:ring-2 focus:ring-primary/20 focus:border-primary/50 focus:bg-white outline-none transition-all"
                                                        value={waSettings.meta_app_id}
                                                        onChange={(e) => setWaSettings({ ...waSettings, meta_app_id: e.target.value })}
                                                        placeholder="APP_..._KEY"
                                                    />
                                                </div>
                                            </div>

                                            <div className="space-y-3">
                                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Universal Access Token (LTI)</label>
                                                <textarea
                                                    rows={3}
                                                    className="block w-full bg-slate-50/50 border border-slate-100 rounded-[1.5rem] py-4 px-6 text-slate-600 font-mono text-[11px] focus:ring-2 focus:ring-primary/20 focus:border-primary/50 focus:bg-white outline-none transition-all resize-none shadow-inner"
                                                    value={waSettings.system_user_token}
                                                    onChange={(e) => setWaSettings({ ...waSettings, system_user_token: e.target.value })}
                                                    placeholder="EAABs_REST_TOKEN_V1_..."
                                                />
                                            </div>

                                            <div className="space-y-3">
                                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Webhook Secret (Verification)</label>
                                                <input
                                                    type="text"
                                                    className="block w-full bg-slate-50/50 border border-slate-100 rounded-2xl py-4 px-6 text-sm font-medium text-slate-900 focus:ring-2 focus:ring-primary/20 focus:border-primary/50 focus:bg-white outline-none transition-all"
                                                    value={waSettings.webhook_verify_token}
                                                    onChange={(e) => setWaSettings({ ...waSettings, webhook_verify_token: e.target.value })}
                                                    placeholder="SYNASPE_WH_SYNC_..."
                                                />
                                            </div>
                                        </div>

                                        <div className="pt-12 flex justify-end">
                                            <Button
                                                type="submit"
                                                isLoading={saving}
                                                className="px-12 py-5 bg-primary text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-2xl shadow-xl shadow-blue-200 hover:bg-blue-600 hover:-translate-y-1 transition-all active:scale-95"
                                            >
                                                Commit Configuration
                                            </Button>
                                        </div>
                                    </form>
                                </div>

                            </div>
                        )}

                        {/* Right Column: Phone Management */}
                        {(sectionFilter === 'all' || sectionFilter === 'notifications' || sectionFilter === 'whatsapp') && (
                            <div className="xl:col-span-2 space-y-8">
                                <div className="bg-white/60 backdrop-blur-xl ring-1 ring-slate-100 shadow-2xl shadow-blue-900/5 rounded-[3rem] overflow-hidden flex flex-col transition-all duration-500 hover:shadow-emerald-500/10">
                                    <div className="px-10 py-8 border-b border-slate-50 bg-slate-50/30 flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <div className="h-10 w-10 bg-white rounded-xl flex items-center justify-center text-emerald-600 shadow-sm ring-1 ring-slate-100">
                                                <PhoneIcon className="w-6 h-6 stroke-[2.5]" />
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-black text-slate-900 italic tracking-tight uppercase">Active Lines</h3>
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Carrier Protocol Registry</p>
                                            </div>
                                        </div>
                                        <motion.button
                                            whileHover={{ scale: 1.1, rotate: 90 }}
                                            whileTap={{ scale: 0.9 }}
                                            onClick={() => setShowPhoneModal(true)}
                                            className="h-10 w-10 bg-primary text-white rounded-xl shadow-lg shadow-blue-200 flex items-center justify-center transition-all hover:bg-blue-600"
                                        >
                                            <PlusIcon className="w-6 h-6 stroke-[2.5]" />
                                        </motion.button>
                                    </div>

                                    <div className="p-10 flex-grow">
                                        {phoneNumbers.length === 0 ? (
                                            <div className="h-full flex flex-col items-center justify-center text-center py-20 bg-slate-50/50 rounded-[2rem] border-2 border-dashed border-slate-100">
                                                <div className="p-6 rounded-full bg-white shadow-xl ring-1 ring-slate-100 mb-6 group hover:scale-110 transition-transform">
                                                    <PhoneIcon className="w-12 h-12 text-slate-200 group-hover:text-primary transition-colors" />
                                                </div>
                                                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-300">Null_State Detected</p>
                                                <p className="text-xs font-medium text-slate-400 mt-2 max-w-[200px] leading-relaxed">No registered carrier protocols found in this cluster.</p>
                                            </div>
                                        ) : (
                                            <div className="space-y-4">
                                                {phoneNumbers.map((phone) => (
                                                    <motion.div
                                                        key={phone._id || phone.phone_number_id}
                                                        initial={{ opacity: 0, x: -20 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        className="p-6 bg-white/50 ring-1 ring-slate-100 rounded-[2rem] flex items-center justify-between hover:bg-white hover:shadow-2xl hover:shadow-blue-900/5 transition-all group"
                                                    >
                                                        <div className="flex items-center gap-5">
                                                            <div className="h-12 w-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-emerald-50 group-hover:text-emerald-600 transition-all">
                                                                <PhoneIcon className="h-6 w-6 stroke-[2]" />
                                                            </div>
                                                            <div>
                                                                <p className="text-sm font-black text-slate-900 uppercase tracking-tight italic group-hover:text-primary transition-colors">{phone.display_name}</p>
                                                                <div className="flex items-center gap-2 mt-1.5 px-2 py-0.5 bg-slate-100/50 rounded-lg w-fit">
                                                                    <CommandLineIcon className="h-3 w-3 text-slate-400" />
                                                                    <p className="text-[9px] text-slate-400 font-black tracking-widest">{phone.phone_number_id}</p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-3 pr-2">
                                                            <div className="relative h-2 w-2">
                                                                <div className="absolute inset-0 bg-emerald-500 rounded-full animate-ping opacity-75" />
                                                                <div className="relative h-2 w-2 rounded-full bg-emerald-500" />
                                                            </div>
                                                            <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">Active</span>
                                                        </div>
                                                    </motion.div>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    <div className="mx-10 mb-10 p-6 bg-indigo-50/50 rounded-[2rem] ring-1 ring-indigo-100 shadow-sm">
                                        <div className="flex items-start gap-4">
                                            <div className="p-2.5 bg-white rounded-xl shadow-sm ring-1 ring-indigo-200 shrink-0">
                                                <GlobeAltIcon className="w-5 h-5 text-indigo-600 stroke-[2.5]" />
                                            </div>
                                            <p className="text-[10px] font-medium text-indigo-900/60 leading-relaxed uppercase tracking-widest">
                                                <span className="text-indigo-600 font-black block mb-2">Protocol Requirement</span>
                                                Meta Webhook nodes must be pointed to SYNASPE API Cluster to facilitate real-time logic execution and flow updates.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Premium Glass Modal */}
            <AnimatePresence>
                {showPhoneModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
                            onClick={() => setShowPhoneModal(false)}
                        />

                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="relative bg-white/90 backdrop-blur-2xl ring-1 ring-slate-100 w-full max-w-xl rounded-[3rem] shadow-2xl overflow-hidden"
                        >
                            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-primary/10 via-primary to-primary/10" />

                            <form onSubmit={handleAddPhoneSubmit}>
                                <div className="p-12 space-y-10">
                                    <div className="text-center">
                                        <div className="mx-auto w-20 h-20 bg-primary/5 rounded-[2rem] ring-1 ring-primary/20 flex items-center justify-center mb-8 shadow-inner">
                                            <PlusIcon className="w-10 h-10 text-primary stroke-[2.5]" />
                                        </div>
                                        <h3 className="text-3xl font-black text-slate-900 tracking-tighter italic uppercaseLeading">Network Registration</h3>
                                        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mt-4">Connect New Carrier Node to Cluster</p>
                                    </div>

                                    <div className="space-y-8">
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Friendly Cluster Name</label>
                                            <input
                                                type="text"
                                                required
                                                placeholder="e.g. MISSION_CONTROL_MAIN"
                                                className="block w-full bg-slate-50 border border-slate-100 focus:border-primary/50 focus:bg-white rounded-[1.5rem] py-5 px-8 text-sm font-medium text-slate-900 outline-none transition-all placeholder:text-slate-300"
                                                value={phoneForm.display_name}
                                                onChange={(e) => setPhoneForm({ ...phoneForm, display_name: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/60 ml-1">Hardware ID (Phone ID)</label>
                                            <input
                                                type="text"
                                                required
                                                placeholder="SYNASPE_HWM_001..."
                                                className="block w-full bg-slate-50 border border-slate-100 focus:border-primary/50 focus:bg-white rounded-[1.5rem] py-5 px-8 text-sm font-black tracking-widest text-slate-900 outline-none transition-all placeholder:text-slate-300"
                                                value={phoneForm.phone_number_id}
                                                onChange={(e) => setPhoneForm({ ...phoneForm, phone_number_id: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400/60 ml-1">Logic Core Attachment (Optional AI)</label>
                                            <select
                                                className="block w-full bg-slate-50 border border-slate-100 focus:border-primary/50 focus:bg-white rounded-[1.5rem] py-5 px-8 text-sm font-medium text-slate-900 outline-none transition-all appearance-none shadow-sm"
                                                value={phoneForm.bot_id}
                                                onChange={(e) => setPhoneForm({ ...phoneForm, bot_id: e.target.value })}
                                            >
                                                <option value="">Manual Override / No AI Logic</option>
                                                {bots.map(bot => (
                                                    <option key={bot._id || bot.id} value={bot._id || bot.id}>
                                                        {bot.name} [{bot.model?.toUpperCase()}]
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-10 bg-slate-50/50 border-t border-slate-50 flex flex-col sm:flex-row gap-6">
                                    <button
                                        type="button"
                                        className="sm:order-1 flex-1 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-slate-900 transition-all"
                                        onClick={() => setShowPhoneModal(false)}
                                    >
                                        Abort Connection
                                    </button>
                                    <Button
                                        type="submit"
                                        isLoading={addingPhone}
                                        className="sm:order-2 flex-[2] py-5 rounded-2xl bg-primary text-white text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-blue-200"
                                    >
                                        Initialize Protocol
                                    </Button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </Layout>
    );
}
