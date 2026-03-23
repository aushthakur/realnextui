'use client';

import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '../../components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { metaAdsAPI } from '../../utils/api';
import {
    CircleStackIcon,
    ArrowPathIcon,
    ExclamationCircleIcon,
    DocumentTextIcon,
    TrashIcon,
    UsersIcon,
    ArrowDownTrayIcon,
    PowerIcon,
    CheckCircleIcon,
    ArrowRightIcon,
    BoltIcon,
    ChevronDownIcon,
} from '@heroicons/react/24/outline';
import { FacebookIcon } from '../../components/icons/FacebookIcon';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';
import { Switch } from '../ui/Switch';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter
} from '../ui/Dialog';

export default function FacebookConnectionManager() {
    const [userToken, setUserToken] = useState('');
    const [expandedPages, setExpandedPages] = useState({});
    const [fbConfig, setFbConfig] = useState(null);
    const [isFbSDKReady, setIsFbSDKReady] = useState(false);
    const [cachedPages, setCachedPages] = useState([]);
    const queryClient = useQueryClient();
    const CACHE_KEY = 'facebook_pages_snapshot_v1';
    const extractApiErrorMessage = (error, fallback) => {
        return error?.response?.data?.message ||
            error?.response?.data?.error ||
            error?.message ||
            fallback;
    };

    // Fetch Meta Config & Initialize SDK
    useEffect(() => {
        const initFB = async () => {
            try {
                const configRes = await metaAdsAPI.getConfig();
                if (configRes.data?.success && configRes.data?.facebook_app_id) {
                    setFbConfig(configRes.data);

                    // Load SDK
                    if (!window.FB) {
                        window.fbAsyncInit = function () {
                            window.FB.init({
                                appId: configRes.data.facebook_app_id,
                                cookie: true,
                                xfbml: true,
                                version: 'v21.0'
                            });
                            setIsFbSDKReady(true);
                        };

                        (function (d, s, id) {
                            var js, fjs = d.getElementsByTagName(s)[0];
                            if (d.getElementById(id)) return;
                            js = d.createElement(s); js.id = id;
                            js.src = "https://connect.facebook.net/en_US/sdk.js";
                            fjs.parentNode.insertBefore(js, fjs);
                        }(document, 'script', 'facebook-jssdk'));
                    } else {
                        setIsFbSDKReady(true);
                    }
                }
            } catch (err) {
                console.error('Failed to load Meta config:', err);
            }
        };
        initFB();
    }, []);

    // Fetch Connected Pages
    const { data: pages = [], isLoading, error, refetch } = useQuery({
        queryKey: ['facebook-pages'],
        queryFn: async () => {
            const res = await metaAdsAPI.getPages();
            const extractedData = res.data?.data || res.data || [];
            if (!Array.isArray(extractedData)) {
                throw new Error('Invalid server response while fetching Facebook pages');
            }
            return extractedData;
        },
        retry: 1
    });

    useEffect(() => {
        try {
            const snapshot = localStorage.getItem(CACHE_KEY);
            if (!snapshot) return;
            const parsed = JSON.parse(snapshot);
            if (Array.isArray(parsed)) {
                setCachedPages(parsed);
            }
        } catch (e) {
            console.warn('Failed to parse cached facebook pages snapshot', e);
        }
    }, []);

    useEffect(() => {
        if (!Array.isArray(pages) || pages.length === 0) return;
        try {
            localStorage.setItem(CACHE_KEY, JSON.stringify(pages));
            setCachedPages(pages);
        } catch (e) {
            console.warn('Failed to store facebook pages snapshot', e);
        }
    }, [pages]);

    const getErrorMessage = (err) => {
        if (!err) return '';
        return err?.response?.data?.message ||
            err?.response?.data?.error ||
            err?.message ||
            'Unable to load Facebook connections';
    };

    const resolvedPages = Array.isArray(pages) && pages.length > 0 ? pages : (error ? cachedPages : pages);
    const isUsingCachedPages = !!error && (!pages || pages.length === 0) && cachedPages.length > 0;

    // Connect Account Mutation
    const connectAccountMutation = useMutation({
        mutationFn: async ({ user_token }) => {
            const res = await metaAdsAPI.connectAccount({ user_token });
            return res.data;
        },
        onSuccess: async (data) => {
            await queryClient.invalidateQueries(['facebook-pages']);
            toast.success(data.message || 'Pages connected successfully');
            setUserToken('');
        },
        onError: (error) => {
            const msg = extractApiErrorMessage(error, 'Connection failed');
            toast.error(`Connection Failed: ${msg}`);
        }
    });

    // Sync Forms Mutation
    const syncFormsMutation = useMutation({
        mutationFn: async () => {
            const res = await metaAdsAPI.syncForms();
            return res.data;
        },
        onSuccess: async (data) => {
            await queryClient.invalidateQueries(['facebook-pages']);
            toast.success(data.new_forms > 0 ? `Found ${data.new_forms} new form(s)` : 'All forms are up to date');
        },
        onError: (error) => {
            toast.error(`Sync failed: ${extractApiErrorMessage(error, 'Unable to sync forms')}`);
        }
    });

    // Fetch Leads Mutation
    const fetchLeadsMutation = useMutation({
        mutationFn: async () => {
            const res = await metaAdsAPI.fetchLeads();
            return res.data;
        },
        onSuccess: async (data) => {
            await queryClient.invalidateQueries(['leads']);
            toast.success(`${data.newLeadsCreated} new lead(s) imported. (${data.duplicatesSkipped} duplicates skipped)`);
        },
        onError: (error) => {
            toast.error(`Fetch leads failed: ${extractApiErrorMessage(error, 'Unable to fetch leads')}`);
        }
    });

    // Toggle Page Sync Mutation
    const toggleSyncMutation = useMutation({
        mutationFn: async ({ pageId, is_enabled }) => {
            const res = await metaAdsAPI.togglePageSync(pageId, { is_enabled });
            return res.data;
        },
        onSuccess: async (data) => {
            await queryClient.invalidateQueries(['facebook-pages']);
            toast.success(data.message || 'Sync settings updated');
        },
        onError: (error) => {
            toast.error(`Failed to update sync: ${extractApiErrorMessage(error, 'Unable to update sync status')}`);
        }
    });

    // Update Existing Forms Mutation
    const updateExistingFormsMutation = useMutation({
        mutationFn: async () => {
            const res = await metaAdsAPI.updateExistingForms();
            return res.data;
        },
        onSuccess: async (data) => {
            await queryClient.invalidateQueries(['leads']);
            toast.success(`✅ Updated ${data.updated} existing leads with form names`);
        },
        onError: (error) => {
            toast.error(`Update failed: ${extractApiErrorMessage(error, 'Unable to update existing leads')}`);
        }
    });

    // Register Webhooks Mutation
    const registerWebhooksMutation = useMutation({
        mutationFn: async () => {
            const res = await metaAdsAPI.registerWebhooks();
            return res.data;
        },
        onSuccess: async (data) => {
            toast.success(`✅ Webhooks registered for ${data.results?.length || 0} pages`);
            console.log('Webhook registration results:', data.results);
        },
        onError: (error) => {
            toast.error(`Webhook registration failed: ${extractApiErrorMessage(error, 'Unable to register webhooks')}`);
        }
    });

    // Automated Setup Workflow
    const runAutomatedSetup = async (token) => {
        try {
            // 1. Connect Account
            toast.loading('1/3: Connecting Facebook Account...', { id: 'fb-setup' });
            await connectAccountMutation.mutateAsync({ user_token: token });

            // 2. Sync Forms
            toast.loading('2/3: Syncing Lead Forms...', { id: 'fb-setup' });
            await syncFormsMutation.mutateAsync();

            // 3. Register Webhooks
            toast.loading('3/3: Activating Real-time Webhooks...', { id: 'fb-setup' });
            await registerWebhooksMutation.mutateAsync();

            toast.success('🎉 Facebook Lead Sync is now fully active!', { id: 'fb-setup', duration: 5000 });
        } catch (err) {
            console.error('Setup Workflow Failed:', err);
            toast.error('Setup incomplete. Some steps may need manual retry.', { id: 'fb-setup' });
        }
    };

    const handleConnectAccount = () => {
        if (!userToken) {
            toast.error('Please enter User Access Token');
            return;
        }
        runAutomatedSetup(userToken);
    };

    const handleFBLogin = () => {
        if (!window.FB) {
            toast.error('Facebook SDK not loaded yet. Please refresh.');
            return;
        }

        window.FB.login((response) => {
            if (response.authResponse) {
                const token = response.authResponse.accessToken;
                runAutomatedSetup(token);
            } else {
                toast.error('Facebook Login cancelled or failed');
            }
        }, {
            scope: 'pages_show_list,leads_retrieval,pages_read_engagement,pages_manage_ads,pages_manage_metadata',
            return_scopes: true
        });
    };

    const [showAdvanced, setShowAdvanced] = useState(false);
    const [helpModalOpen, setHelpModalOpen] = useState(false);
    const [helpStep, setHelpStep] = useState(1);

    const setupSteps = [
        {
            title: "Phase A: Meta App Creation",
            content: (
                <ul className="space-y-4 text-sm text-slate-600 font-medium">
                    <li className="flex gap-3 items-start"><span className="text-slate-900 font-semibold shrink-0">1.</span> <span>Go to <a href="https://developers.facebook.com/apps/" target="_blank" className="text-primary hover:underline font-semibold">Meta Developers</a> and click <b>Create App</b>.</span></li>
                    <li className="flex gap-3 items-start"><span className="text-slate-900 font-semibold shrink-0">2.</span> <span>Select <b>Other</b> → <b>Business</b> as the app type.</span></li>
                    <li className="flex gap-3 items-start"><span className="text-slate-900 font-semibold shrink-0">3.</span> <span>Follow the prompts to name your app and link it to your Business Portfolio.</span></li>
                </ul>
            )
        },
        {
            title: "Phase B: Facebook Login",
            content: (
                <ul className="space-y-4 text-sm text-slate-600 font-medium">
                    <li className="flex gap-3 items-start"><span className="text-slate-900 font-semibold shrink-0">1.</span> <span>Add <b>Facebook Login</b> product in the sidebar.</span></li>
                    <li className="flex gap-3 items-start"><span className="text-slate-900 font-semibold shrink-0">2.</span> <span>Under <b>Settings</b>, set <b>Login with JS SDK</b> to <b>Yes</b>.</span></li>
                    <li className="flex gap-3 items-start"><span className="text-slate-900 font-semibold shrink-0">3.</span> <span>Add <code className="text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-100">https://realnext.in</code> to <b>Allowed Domains</b>.</span></li>
                </ul>
            )
        },
        {
            title: "Phase C: Real-time Webhooks",
            content: (
                <div className="space-y-4">
                    <ul className="space-y-4 text-sm text-slate-600 font-medium">
                        <li className="flex gap-3 items-start"><span className="text-slate-900 font-semibold shrink-0">1.</span> <span>Add <b>Webhooks</b> product → Select <b>Page</b> from dropdown.</span></li>
                        <li className="flex gap-3 items-start"><span className="text-slate-900 font-semibold shrink-0">2.</span> <span>Click <b>Configure this object</b> and use these credentials:</span></li>
                    </ul>
                    <div className="bg-slate-50 p-4 rounded-sm border border-slate-200 space-y-4">
                        <div>
                            <p className="text-xs text-slate-500 font-semibold mb-1 cursor-default">Callback URL</p>
                            <code className="text-xs text-blue-600 break-all bg-white px-3 py-2 rounded-sm block border border-slate-200 font-mono select-all">https://api.realnext.in/api/meta-ads/webhook</code>
                        </div>
                        <div>
                            <p className="text-xs text-slate-500 font-semibold mb-1 cursor-default">Verify Token</p>
                            <code className="text-xs text-emerald-600 bg-white px-3 py-2 rounded-sm block border border-slate-200 font-mono select-all">synditech_realnext_secret_2024</code>
                        </div>
                    </div>
                </div>
            )
        }
    ];

    return (
        <div className="space-y-6">
            <Card className="bg-white border border-slate-200 text-slate-900 shadow-sm rounded-sm overflow-hidden relative">
                <CardHeader className="pb-6 border-b border-slate-200 bg-white px-6 pt-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="flex items-center gap-4 text-left">
                            <div className="w-12 h-12 bg-primary rounded-sm flex items-center justify-center text-white shadow-sm shrink-0">
                                <FacebookIcon className="w-6 h-6 fill-white" />
                            </div>
                            <div>
                                <CardTitle className="text-xl font-semibold text-slate-900">Facebook Integration</CardTitle>
                                <CardDescription className="text-slate-500 mt-1 flex items-center gap-2 font-medium text-xs">
                                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                                    Meta Graph Engine v21.0
                                </CardDescription>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            <Button
                                variant="outline"
                                size="sm"
                                className="h-9 gap-2 border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition-colors rounded-sm px-4 text-sm font-medium shadow-sm"
                                onClick={() => syncFormsMutation.mutate()}
                                disabled={syncFormsMutation.isPending || pages.length === 0}
                            >
                                <ArrowPathIcon className={`w-4 h-4 ${syncFormsMutation.isPending ? 'animate-spin' : ''}`} />
                                Sync
                            </Button>
                            <Button
                                size="sm"
                                className="h-9 gap-2 bg-primary hover:bg-blue-600 text-white shadow-sm transition-colors rounded-sm px-4 text-sm font-medium"
                                onClick={() => fetchLeadsMutation.mutate()}
                                disabled={fetchLeadsMutation.isPending || pages.length === 0}
                            >
                                <ArrowDownTrayIcon className={`w-4 h-4 ${fetchLeadsMutation.isPending ? 'animate-spin' : ''}`} />
                                Fetch Leads
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                className="h-9 gap-2 border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition-colors rounded-sm px-4 text-sm font-medium shadow-sm"
                                onClick={() => updateExistingFormsMutation.mutate()}
                                disabled={updateExistingFormsMutation.isPending}
                            >
                                <ArrowPathIcon className={`w-4 h-4 ${updateExistingFormsMutation.isPending ? 'animate-spin' : ''}`} />
                                Update Metadata
                            </Button>
                        </div>
                    </div>
                </CardHeader>

                <CardContent className="space-y-8 p-6 md:p-8" suppressHydrationWarning={true}>
                    {/* Setup Section */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-slate-50 border border-slate-200 rounded-sm p-8 md:p-12 shadow-sm relative overflow-hidden"
                    >
                        <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none">
                            <BoltIcon className="w-64 h-64 text-primary" />
                        </div>

                        <div className="relative z-10 flex flex-col items-center text-center max-w-2xl mx-auto">
                            <h4 className="text-2xl font-semibold text-slate-900 mb-4">
                                Intelligence Synchronized
                            </h4>
                            <p className="text-slate-500 mb-8 text-sm leading-relaxed">
                                Capture every prospect frequency from Meta in real-time. Link your account to activate the Intelligence OS gateway.
                            </p>

                            <Button
                                onClick={handleFBLogin}
                                disabled={!isFbSDKReady || connectAccountMutation.isPending}
                                className="w-full md:w-auto bg-[#1877F2] hover:bg-[#166fe5] h-12 px-8 rounded-sm shadow-sm font-semibold text-base text-white transition-colors flex items-center justify-center gap-4"
                            >
                                <FacebookIcon className="w-5 h-5 fill-white" />
                                {connectAccountMutation.isPending && connectAccountMutation.variables?.user_token !== userToken ? (
                                    <div className="flex items-center gap-3">
                                        <ArrowPathIcon className="w-5 h-5 animate-spin" />
                                        <span>Synchronizing...</span>
                                    </div>
                                ) : (
                                    <span>Connect with Meta</span>
                                )}
                            </Button>

                            <div className="mt-8 flex flex-col items-center gap-6 w-full">
                                <button
                                    onClick={() => setShowAdvanced(!showAdvanced)}
                                    className="text-slate-500 hover:text-primary text-[11px] font-semibold uppercase tracking-wider transition-colors flex items-center gap-2 border border-slate-200 px-4 py-2 rounded-sm hover:border-slate-300 bg-white"
                                >
                                    {showAdvanced ? 'Hide Advanced Mode' : 'Advanced Telemetry Config'}
                                    <ChevronDownIcon className={`w-3.5 h-3.5 transition-transform duration-300 ${showAdvanced ? 'rotate-180' : ''}`} />
                                </button>

                                <AnimatePresence>
                                    {showAdvanced && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            className="w-full overflow-hidden"
                                        >
                                            <div className="pt-4 space-y-4">
                                                <div className="flex flex-col md:flex-row gap-3">
                                                    <div className="relative flex-1">
                                                        <input
                                                            type="password"
                                                            placeholder="Manual Access Token"
                                                            value={userToken}
                                                            onChange={(e) => setUserToken(e.target.value)}
                                                            className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-sm text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors text-slate-900 placeholder:text-slate-400 shadow-sm"
                                                        />
                                                    </div>
                                                    <Button
                                                        onClick={handleConnectAccount}
                                                        disabled={connectAccountMutation.isPending}
                                                        className="bg-primary hover:bg-blue-600 text-white h-auto py-2.5 px-6 rounded-sm font-medium text-sm transition-colors shadow-sm"
                                                    >
                                                        Manual Entry
                                                    </Button>
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </div>
                    </motion.div>

                    {/* Connected Pages Section */}
                    <div className="space-y-4 pt-4 border-t border-slate-100">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-1">
                            <h4 className="text-sm font-semibold text-slate-900">Connected Pages ({resolvedPages.length})</h4>
                            {resolvedPages.length > 0 && (
                                <div className="flex flex-col sm:items-end gap-1">
                                    <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-sm border border-emerald-100 shadow-sm">
                                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                        Real-time Sync Active
                                    </span>
                                    <span className="text-xs text-slate-500 font-medium">Auto-fetching leads via Webhooks</span>
                                </div>
                            )}
                        </div>

                        {isUsingCachedPages && (
                            <div className="mb-4 rounded-sm border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
                                Showing last known connected pages. Live fetch failed, but your integration data is preserved.
                            </div>
                        )}

                        <AnimatePresence mode="wait">
                            {isLoading ? (
                                <motion.div
                                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                    className="flex flex-col items-center justify-center py-16 bg-slate-50 border border-slate-200 rounded-sm"
                                >
                                    <ArrowPathIcon className="w-8 h-8 text-primary animate-spin mb-4" />
                                    <p className="text-sm font-medium text-slate-500">Accessing Meta Telemetry...</p>
                                </motion.div>
                            ) : error ? (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                                    className="text-center py-12 px-6 bg-white border border-slate-200 rounded-sm flex flex-col items-center"
                                >
                                    <div className="w-12 h-12 bg-red-50 rounded-sm flex items-center justify-center text-red-500 mb-4 shadow-sm border border-red-100">
                                        <ExclamationCircleIcon className="w-6 h-6" />
                                    </div>
                                    <h4 className="text-lg font-semibold text-slate-900 mb-2">Sync Interrupted</h4>
                                    <p className="text-slate-500 text-sm max-w-lg mx-auto leading-relaxed">
                                        {getErrorMessage(error)}
                                    </p>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => refetch()}
                                        className="mt-6 border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition-colors rounded-sm px-6 h-9 text-sm font-medium shadow-sm"
                                    >
                                        <ArrowPathIcon className="w-4 h-4 mr-2" />
                                        Retry
                                    </Button>
                                </motion.div>
                            ) : resolvedPages.length === 0 ? (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                                    className="text-center py-16 bg-white border border-slate-200 border-dashed rounded-sm flex flex-col items-center"
                                >
                                    <div className="w-16 h-16 bg-slate-50 rounded-sm flex items-center justify-center text-slate-400 mb-6 border border-slate-200 shadow-sm">
                                        <CircleStackIcon className="w-8 h-8" />
                                    </div>
                                    <h4 className="text-lg font-semibold text-slate-900">No Gateways Found</h4>
                                    <p className="text-slate-500 text-sm mt-2 max-w-sm mx-auto">
                                        Establish a connection above to begin syncing prospect metadata.
                                    </p>
                                </motion.div>
                            ) : (
                                <motion.div
                                    initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                                    className="grid grid-cols-1 md:grid-cols-2 gap-5"
                                >
                                    {Array.isArray(resolvedPages) && resolvedPages.map((page, idx) => (
                                        <motion.div
                                            key={page.id || page._id || idx}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: idx * 0.05 }}
                                            className="group relative border border-slate-200 bg-white rounded-sm p-5 hover:border-slate-300 transition-colors shadow-sm"
                                        >
                                            <div className="flex text-left mb-6">
                                                <div className="inline-flex px-2.5 py-1 rounded-sm bg-blue-50 border border-blue-100 text-primary text-[10px] font-semibold uppercase tracking-wider">
                                                    {page.type}
                                                </div>
                                            </div>
                                            <div className="flex items-start justify-between">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-blue-50 border border-blue-100 rounded-sm flex items-center justify-center text-primary font-semibold text-lg">
                                                        {page.page_name?.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <h3 className="text-sm font-semibold text-slate-900">{page.page_name}</h3>
                                                        <p className="text-xs text-slate-500 mt-0.5">ID: {page.page_id}</p>
                                                    </div>
                                                </div>
                                                <div className={`px-2 py-0.5 rounded-sm text-[10px] font-medium border ${page.status === 'active' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
                                                    {page.status === 'active' ? 'Active' : 'Inactive'}
                                                </div>
                                            </div>

                                            {/* Settings Action */}
                                            <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col gap-4 text-left">
                                                <div className="flex flex-wrap items-center justify-between gap-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className={`p-1.5 rounded-sm border ${page.is_lead_sync_enabled !== false ? 'bg-blue-50 border-blue-200 text-primary' : 'bg-slate-50 border-slate-200 text-slate-400'}`}>
                                                            <PowerIcon className="w-4 h-4" />
                                                        </div>
                                                        <div>
                                                            <span className="text-sm font-semibold text-slate-900">Auto Sync</span>
                                                            <p className="text-xs text-slate-500 mt-0.5">Real-time Lead Telemetry</p>
                                                        </div>
                                                    </div>
                                                    <Switch
                                                        checked={page.is_lead_sync_enabled !== false}
                                                        onCheckedChange={(checked) => {
                                                            toggleSyncMutation.mutate({
                                                                pageId: page.id || page._id,
                                                                is_enabled: checked
                                                            });
                                                        }}
                                                        disabled={toggleSyncMutation.isPending}
                                                    />
                                                </div>

                                                <div className="flex flex-wrap items-center justify-between gap-4">
                                                    <div className="flex items-center gap-4">
                                                        <div className="flex items-center gap-1.5 cursor-default">
                                                            <DocumentTextIcon className="w-4 h-4 text-slate-400 shrink-0" />
                                                            <span className="text-sm font-semibold text-slate-900">{page.leadForms?.length || 0}</span>
                                                            <span className="text-xs text-slate-500">Forms</span>
                                                        </div>
                                                        <div className="flex items-center gap-1.5 cursor-default" title="Total Meta Submissions">
                                                            <CheckCircleIcon className="w-4 h-4 text-emerald-500 shrink-0" />
                                                            <span className="text-sm font-semibold text-slate-900">{page.metadata?.total_leads || 0}</span>
                                                            <span className="text-xs text-slate-500">Meta Logs</span>
                                                        </div>
                                                    </div>

                                                    {page.last_sync_at && (
                                                        <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                                                            <ArrowPathIcon className="w-3.5 h-3.5" />
                                                            {formatDistanceToNow(new Date(page.last_sync_at), { addSuffix: true })}
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Forms List (Expandable) */}
                                                {page.leadForms && page.leadForms.length > 0 && (
                                                    <div className="mt-2 pt-3 border-t border-slate-100">
                                                        <button
                                                            onClick={() => setExpandedPages(prev => ({
                                                                ...prev,
                                                                [page._id || page.id]: !prev[page._id || page.id]
                                                            }))}
                                                            className="w-full flex items-center justify-between px-3 py-2 rounded-sm bg-slate-50 hover:bg-slate-100 transition-colors border border-slate-200"
                                                        >
                                                            <div className="flex items-center gap-2">
                                                                <DocumentTextIcon className="w-4 h-4 text-slate-500" />
                                                                <span className="text-sm font-semibold text-slate-900">Active Forms ({page.leadForms.length})</span>
                                                            </div>
                                                            <ChevronDownIcon
                                                                className={`w-4 h-4 text-slate-500 transition-transform duration-300 ${expandedPages[page._id || page.id] ? 'rotate-180' : ''}`}
                                                            />
                                                        </button>

                                                        <AnimatePresence mode="wait">
                                                            {expandedPages[page._id || page.id] && (
                                                                <motion.div
                                                                    initial={{ opacity: 0, height: 0 }}
                                                                    animate={{ opacity: 1, height: 'auto' }}
                                                                    exit={{ opacity: 0, height: 0 }}
                                                                    className="mt-2 space-y-2 max-h-60 overflow-y-auto"
                                                                >
                                                                    {page.leadForms.map((form, formIdx) => (
                                                                        <div
                                                                            key={form._id || form.id || formIdx}
                                                                            className="flex items-start justify-between px-3 py-2.5 bg-white border border-slate-200 rounded-sm shadow-sm"
                                                                        >
                                                                            <div className="flex-1 min-w-0 text-left">
                                                                                <p className="text-sm font-semibold text-slate-900 truncate">{form.name || form.form_name || 'Untitled Form'}</p>
                                                                                <div className="flex flex-wrap items-center gap-2 mt-0.5">
                                                                                    <span className="text-xs text-slate-500 truncate max-w-[150px]">
                                                                                        ID: {form.id?.slice(0, 10)}...
                                                                                    </span>
                                                                                    <div className="h-1 w-1 rounded-full bg-slate-200 hidden sm:block" />
                                                                                    <span className={`text-xs font-medium px-1.5 py-0.5 rounded-sm border ${form.status === 'active' || form.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-50 text-slate-600 border-slate-200'}`}>
                                                                                        {form.status?.toLowerCase() === 'active' ? 'Active' : 'Inactive'}
                                                                                    </span>
                                                                                </div>
                                                                            </div>
                                                                            {(form.lead_count !== undefined || form.leads_count !== undefined) && (
                                                                                <div className="ml-3 text-right shrink-0">
                                                                                    <p className="text-sm font-semibold text-slate-900">{form.lead_count || form.leads_count || 0}</p>
                                                                                    <p className="text-xs text-slate-500">leads</p>
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                    ))}
                                                                </motion.div>
                                                            )}
                                                        </AnimatePresence>
                                                    </div>
                                                )}
                                            </div>
                                        </motion.div>
                                    ))}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </CardContent>
            </Card>

            {/* Static Setup Guide Section */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-4"
            >
                {setupSteps.map((step, i) => (
                    <Card key={i} className="bg-white border border-slate-200 shadow-sm rounded-sm overflow-hidden hover:border-slate-300 transition-colors">
                        <CardHeader className="pb-4 pt-6 px-6">
                            <div className="flex items-center gap-4 text-left">
                                <div className="w-8 h-8 rounded-sm bg-blue-50 flex items-center justify-center border border-blue-100 text-primary font-bold text-sm shadow-sm transition-transform">
                                    {i + 1}
                                </div>
                                <CardTitle className="text-sm font-semibold text-slate-900">{step.title}</CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent className="px-6 pb-6 pt-0 text-left">
                            <div className="min-h-[120px]">
                                {step.content}
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </motion.div>

            {/* Security & Best Practices Card */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
            >
                <Card className="bg-white border border-slate-200 shadow-sm rounded-sm overflow-hidden">
                    <CardContent className="p-8 flex flex-col md:flex-row items-center justify-between gap-8">
                        <div className="flex items-center gap-6 text-left">
                            <div className="w-12 h-12 rounded-sm bg-slate-50 flex items-center justify-center border border-slate-200 shadow-sm shrink-0">
                                <ExclamationCircleIcon className="w-6 h-6 text-primary opacity-80" />
                            </div>
                            <div className="max-w-2xl">
                                <h4 className="text-lg font-semibold text-slate-900 mb-1">Protocol & Security</h4>
                                <p className="text-sm text-slate-500 font-medium leading-relaxed">
                                    RealNext operates on official Meta Graph protocols. For maximum telemetry accuracy, ensure your Webhooks are subscribed to high-frequency leadgen events as outlined in Phase C.
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>
        </div>
    );
}
