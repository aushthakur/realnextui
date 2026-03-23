import Head from 'next/head';
import { useRouter } from 'next/router';
import { useState, useEffect, useMemo } from 'react';
import Layout from '../../components/Layout';
import { adminAPI } from '../../utils/api';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import Toggle from '../../components/ui/Switch';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Plus,
    Pencil,
    Trash2,
    Search,
    CheckCircle,
    XCircle,
    UserPlus,
    Banknotes,
    BarChart3,
    Rocket,
    TrendingUp,
    MessageSquare,
    Filter,
    Users,
    Terminal,
    Settings,
    ChevronRight,
    Check,
    Briefcase,
    Activity,
    CreditCard,
    LayoutDashboard,
    Briefcase as BillingIcon,
    Globe,
    Zap,
    Scale,
    ShieldCheck,
    Clock,
    RefreshCw,
    X
} from 'lucide-react';
import toast from 'react-hot-toast';

// --- Components ---

const KPICard = ({ title, value, subtext, icon: Icon, color }) => (
    <Card className="p-6 relative overflow-hidden bg-white border border-slate-200 shadow-sm rounded-none group transition-all hover:border-blue-300">
        <div className="flex items-center justify-between relative z-10">
            <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{title}</p>
                <h3 className="text-2xl font-bold text-slate-900 mt-2 tracking-tight">{value}</h3>
                {subtext && <p className={`text-[10px] mt-1.5 font-bold uppercase tracking-wider ${color === 'emerald' ? 'text-emerald-600' : 'text-blue-600'}`}>{subtext}</p>}
            </div>
            <div className={`p-3 rounded-sm bg-slate-50 border border-slate-100 text-slate-400 shadow-sm group-hover:scale-110 transition-transform group-hover:text-blue-600`}>
                <Icon className="w-6 h-6" />
            </div>
        </div>
    </Card>
);

const FeatureIcon = ({ code, enabled }) => {
    const icons = {
        lms: { icon: BarChart3, label: 'LMS' },
        wa_marketing: { icon: MessageSquare, label: 'Marketing' },
        inventory: { icon: Briefcase, label: 'Inventory' }
    };

    const { icon: Icon, label } = icons[code] || { icon: Settings, label: code };

    return (
        <div className={`flex items-center space-x-1.5 px-3 py-1 rounded-none text-[9px] font-bold uppercase tracking-widest border ${enabled ? 'bg-blue-50 text-blue-700 border-blue-100' : 'bg-slate-50 text-slate-400 border-slate-100'}`}>
            <Icon className="w-3 h-3" />
            <span>{label}</span>
        </div>
    );
};

const normalizePlanFeatures = (features = {}) => ({
    lms: !!features.lms,
    wa_marketing: !!features.wa_marketing,
    inventory: !!features.inventory
});
const CORE_PLAN_FEATURE_KEYS = ['lms', 'wa_marketing', 'inventory'];

export default function AdminPlans() {
    const [plans, setPlans] = useState([]);
    const [clients, setClients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all'); // all, active, inactive, public, private
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
    const [isGeneratingCombinations, setIsGeneratingCombinations] = useState(false);
    const [selectedPlan, setSelectedPlan] = useState(null);
    const [selectedPlanIds, setSelectedPlanIds] = useState([]);
    const [bulkAction, setBulkAction] = useState('activate');
    const [isApplyingBulk, setIsApplyingBulk] = useState(false);

    // Form/Step State
    const [currentStep, setCurrentStep] = useState(1);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        code: '',
        price_monthly: 0,
        price_yearly: 0,
        trial_days: 14,
        description: '',
        is_public: true,
        is_active: true,
        features: {
            lms: false,
            wa_marketing: false,
            inventory: false
        },
        limits: {
            max_contacts: 500,
            max_messages_month: 1000,
            max_ai_tokens: 50000,
            max_team_members: 1,
            max_flows: 5,
            max_campaigns_month: 2
        }
    });

    // Assignment Form State
    const [assignFormData, setAssignFormData] = useState({
        client_id: '',
        billing_cycle: 'monthly',
        start_date: ''
    });

    useEffect(() => {
        fetchPlans();
    }, []);

    const fetchPlans = async () => {
        try {
            setLoading(true);
            const response = await adminAPI.getPlans();
            if (response.data.success) {
                setPlans(response.data.data);
            }
        } catch (error) {
            toast.error('Failed to load plans');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const fetchClients = async () => {
        try {
            const response = await adminAPI.getClients();
            if (response.data.success) {
                setClients(response.data.data);
            }
        } catch (error) {
            toast.error('Failed to load clients');
            console.error(error);
        }
    };

    // --- Derived Stats ---
    const stats = useMemo(() => {
        const totalMRR = plans.reduce((acc, p) => acc + (p.price_monthly * (p.active_subscriptions || 0)), 0);
        const totalSubs = plans.reduce((acc, p) => acc + (p.active_subscriptions || 0), 0);
        const topPlan = [...plans].sort((a, b) => (b.active_subscriptions || 0) - (a.active_subscriptions || 0))[0];

        return {
            mrr: totalMRR,
            subs: totalSubs,
            topPlan: topPlan?.name || 'N/A'
        };
    }, [plans]);

    const filteredPlans = plans.filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.code.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = filterStatus === 'all' ||
            (filterStatus === 'active' && p.is_active) ||
            (filterStatus === 'inactive' && !p.is_active) ||
            (filterStatus === 'public' && p.is_public) ||
            (filterStatus === 'private' && !p.is_public);
        return matchesSearch && matchesStatus;
    });
    const filteredPlanIds = useMemo(() => filteredPlans.map((p) => p.id), [filteredPlans]);
    const selectedVisibleCount = useMemo(
        () => selectedPlanIds.filter((id) => filteredPlanIds.includes(id)).length,
        [selectedPlanIds, filteredPlanIds]
    );
    const allVisibleSelected = filteredPlanIds.length > 0 && selectedVisibleCount === filteredPlanIds.length;

    // --- Handlers ---
    const handleAssignSubscription = (plan) => {
        setSelectedPlan(plan);
        setAssignFormData({
            client_id: '',
            billing_cycle: 'monthly',
            start_date: ''
        });
        fetchClients();
        setIsAssignModalOpen(true);
    };

    const handleAssignSubmit = async (e) => {
        e.preventDefault();
        try {
            const assignmentData = {
                client_id: assignFormData.client_id,
                plan_id: selectedPlan.id,
                billing_cycle: assignFormData.billing_cycle,
                ...(assignFormData.start_date && { start_date: assignFormData.start_date })
            };

            await adminAPI.assignSubscription(assignmentData);
            toast.success('Subscription assigned successfully!');
            setIsAssignModalOpen(false);
            fetchPlans();
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to assign subscription');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                await adminAPI.updatePlan(editingId, formData);
                toast.success('Plan updated successfully');
            } else {
                await adminAPI.createPlan(formData);
                toast.success('Plan created successfully');
            }
            setIsDrawerOpen(false);
            fetchPlans();
        } catch (error) {
            toast.error(editingId ? 'Failed to update plan' : 'Failed to create plan');
        }
    };

    const handleEdit = (plan) => {
        setEditingId(plan.id);
        setFormData({
            name: plan.name,
            code: plan.code,
            price_monthly: plan.price_monthly,
            price_yearly: plan.price_yearly || 0,
            trial_days: plan.trial_days,
            description: plan.description || '',
            is_public: plan.is_public,
            is_active: plan.is_active,
            features: normalizePlanFeatures(plan.features || {}),
            limits: plan.limits || {
                max_contacts: 500, max_messages_month: 1000, max_ai_tokens: 50000, max_team_members: 1, max_flows: 5, max_campaigns_month: 2
            }
        });
        setCurrentStep(1);
        setIsDrawerOpen(true);
    };

    const handleDelete = async (id) => {
        if (confirm('Are you sure? This will delete the plan permanently.')) {
            try {
                await adminAPI.deletePlan(id);
                toast.success('Plan deleted');
                fetchPlans();
            } catch (error) {
                toast.error('Failed to delete plan');
            }
        }
    };

    const togglePlanSelection = (planId) => {
        setSelectedPlanIds((prev) => (
            prev.includes(planId)
                ? prev.filter((id) => id !== planId)
                : [...prev, planId]
        ));
    };

    const toggleSelectAllVisible = () => {
        setSelectedPlanIds((prev) => {
            if (allVisibleSelected) {
                return prev.filter((id) => !filteredPlanIds.includes(id));
            }
            const merged = new Set([...prev, ...filteredPlanIds]);
            return [...merged];
        });
    };

    const clearSelection = () => {
        setSelectedPlanIds([]);
    };

    const handleApplyBulkAction = async () => {
        if (selectedPlanIds.length === 0) {
            toast.error('Select at least one plan');
            return;
        }

        const actionLabel = {
            activate: 'activate',
            deactivate: 'deactivate',
            make_public: 'make public',
            make_private: 'make private',
            delete: 'delete'
        }[bulkAction] || 'update';

        const proceed = confirm(`Apply "${actionLabel}" action to ${selectedPlanIds.length} selected plan(s)?`);
        if (!proceed) {
            return;
        }

        try {
            setIsApplyingBulk(true);

            const tasks = selectedPlanIds.map((id) => {
                if (bulkAction === 'activate') {
                    return adminAPI.updatePlan(id, { is_active: true });
                }
                if (bulkAction === 'deactivate') {
                    return adminAPI.updatePlan(id, { is_active: false });
                }
                if (bulkAction === 'make_public') {
                    return adminAPI.updatePlan(id, { is_public: true });
                }
                if (bulkAction === 'make_private') {
                    return adminAPI.updatePlan(id, { is_public: false });
                }
                if (bulkAction === 'delete') {
                    return adminAPI.deletePlan(id);
                }
                return Promise.resolve();
            });

            const results = await Promise.allSettled(tasks);
            const successCount = results.filter((r) => r.status === 'fulfilled').length;
            const failedCount = results.length - successCount;

            if (successCount > 0) {
                toast.success(`${successCount} plan(s) updated successfully`);
            }
            if (failedCount > 0) {
                toast.error(`${failedCount} plan(s) failed to update`);
            }

            clearSelection();
            fetchPlans();
        } catch (error) {
            toast.error('Bulk action failed');
        } finally {
            setIsApplyingBulk(false);
        }
    };

    const handleGenerateCombinations = async () => {
        if (!confirm('Generate all feature-combination plans (LMS, WA Marketing, Inventory)? Existing combinations will be skipped.')) {
            return;
        }
        try {
            setIsGeneratingCombinations(true);
            const response = await adminAPI.generatePlanCombinations({ include_variants: true });
            const data = response?.data?.data || {};
            toast.success(`Generated ${data.created || 0} plans (${data.total_variants || 1} variants), skipped ${data.skipped || 0}.`);
            fetchPlans();
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to generate plan combinations');
        } finally {
            setIsGeneratingCombinations(false);
        }
    };

    const resetForm = () => {
        setEditingId(null);
        setCurrentStep(1);
        setFormData({
            name: '',
            code: '',
            price_monthly: 0,
            price_yearly: 0,
            trial_days: 14,
            description: '',
            is_public: true,
            is_active: true,
            features: {
                lms: false, wa_marketing: false, inventory: false
            },
            limits: {
                max_contacts: 500, max_messages_month: 1000, max_ai_tokens: 50000, max_team_members: 1, max_flows: 5, max_campaigns_month: 2
            }
        });
    };

    useEffect(() => {
        setSelectedPlanIds((prev) => prev.filter((id) => plans.some((plan) => plan.id === id)));
    }, [plans]);

    const router = useRouter();

    return (
        <Layout>
            <Head><title>Subscription Plans — Admin | RealNext</title></Head>
            <div className="bg-white min-h-screen">
                <div className="container-custom py-10 space-y-12">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-100 pb-8">
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <span className="px-2 py-0.5 bg-blue-600 text-[10px] font-bold text-white uppercase tracking-widest">PRODUCT</span>
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Service Architecture</span>
                            </div>
                            <h1 className="text-4xl font-bold text-slate-900 tracking-tighter uppercase flex items-center gap-4">
                                Product Nexus
                                <Zap className="h-8 w-8 text-blue-600" />
                            </h1>
                            <p className="text-xs font-bold text-slate-400 mt-2 uppercase tracking-widest">
                                Provision cloud SKUs and orchestrate revenue lifecycles
                            </p>
                        </div>
                        <div className="flex items-center gap-3">
                            <button
                                onClick={handleGenerateCombinations}
                                disabled={isGeneratingCombinations}
                                className="h-10 px-6 bg-white border border-slate-200 text-slate-400 rounded-none text-[10px] font-bold uppercase tracking-widest hover:border-blue-500 hover:text-blue-600 transition-all shadow-sm active:scale-95"
                            >
                                {isGeneratingCombinations ? 'SYNCING ARCHITECTURE...' : 'GENERATE SKUs'}
                            </button>
                            <Button
                                onClick={() => { resetForm(); setIsDrawerOpen(true); }}
                                className="h-10 px-8 bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold uppercase tracking-widest shadow-md rounded-none active:scale-95 transition-all"
                            >
                                <Plus className="w-4 h-4 mr-2" />
                                ARCHITECT PLAN
                            </Button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <KPICard
                            title="AGGREGATED MRR"
                            value={`₹${stats.mrr?.toLocaleString()}`}
                            subtext="Projected Pipeline"
                            icon={CreditCard}
                            color="blue"
                        />
                        <KPICard
                            title="ACTIVE ADOPTION"
                            value={stats.subs}
                            subtext="Synchronized Nodes"
                            icon={TrendingUp}
                            color="blue"
                        />
                        <KPICard
                            title="MARKET LEADER"
                            value={stats.topPlan}
                            subtext="Primary SKU"
                            icon={Rocket}
                            color="blue"
                        />
                    </div>

                    <div className="space-y-8">
                        <div className="flex flex-col md:flex-row gap-6">
                            <div className="relative flex-1 group">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4 group-focus-within:text-blue-600 transition-colors" />
                                <input
                                    placeholder="FILTER SKUs BY NAME OR NODE CODE..."
                                    className="w-full pl-12 pr-4 h-12 bg-slate-50 border border-slate-200 rounded-none focus:bg-white focus:border-blue-500 transition-all text-sm font-bold placeholder:text-slate-300 uppercase tracking-wider outline-none shadow-inner"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                            <div className="flex gap-4">
                                <select
                                    value={filterStatus}
                                    onChange={(e) => setFilterStatus(e.target.value)}
                                    className="h-12 px-6 rounded-none bg-white border border-slate-200 text-slate-600 text-[10px] font-bold uppercase tracking-widest focus:border-blue-500 focus:outline-none transition-all cursor-pointer shadow-sm"
                                >
                                    <option value="all">GLOBAL VISIBILITY</option>
                                    <option value="active">ONLINE STATUS</option>
                                    <option value="inactive">OFFLINE / RETIRED</option>
                                    <option value="public">MARKETPLACE PUBLIC</option>
                                    <option value="private">RESTRICTED PRIVATE</option>
                                </select>
                            </div>
                        </div>

                        <div className="rounded-none border border-slate-200 bg-slate-50 p-4 flex flex-col md:flex-row md:items-center gap-6 md:justify-between shadow-inner">
                            <div className="flex items-center gap-6">
                                <button
                                    type="button"
                                    onClick={toggleSelectAllVisible}
                                    className="px-5 h-10 rounded-none border border-slate-300 bg-white hover:bg-slate-50 text-[10px] font-bold uppercase tracking-widest transition-all shadow-sm active:scale-95"
                                >
                                    {allVisibleSelected ? 'UNSELECT REGISTRY' : 'SELECT VISIBLE NODES'}
                                </button>
                                <button
                                    type="button"
                                    onClick={clearSelection}
                                    disabled={selectedPlanIds.length === 0}
                                    className="px-5 h-10 rounded-none border border-slate-300 bg-white hover:bg-slate-50 text-[10px] font-bold uppercase tracking-widest disabled:opacity-40 transition-all shadow-sm active:scale-95"
                                >
                                    RESET
                                </button>
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                    BATCH LOAD: <span className="text-blue-600">{selectedPlanIds.length}</span> NODES
                                </span>
                            </div>

                            <div className="flex items-center gap-3">
                                <select
                                    value={bulkAction}
                                    onChange={(e) => setBulkAction(e.target.value)}
                                    className="h-9 px-3 rounded-lg bg-background border border-border text-xs font-semibold focus:ring-2 focus:ring-primary/10 transition-all shadow-sm"
                                >
                                    <option value="activate">Activate</option>
                                    <option value="deactivate">Deactivate</option>
                                    <option value="make_public">Make public</option>
                                    <option value="make_private">Make private</option>
                                    <option value="delete">Delete</option>
                                </select>
                                <Button
                                    type="button"
                                    onClick={handleApplyBulkAction}
                                    disabled={selectedPlanIds.length === 0 || isApplyingBulk}
                                    className="h-9 rounded-lg px-4"
                                >
                                    {isApplyingBulk ? 'Applying...' : 'Apply'}
                                </Button>
                            </div>
                        </div>

                        {/* Plan Grid */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
                            <AnimatePresence mode='popLayout'>
                                {loading ? (
                                    Array(3).fill(0).map((_, i) => (
                                        <div key={i} className="h-72 rounded-2xl bg-muted/20 animate-pulse border border-border" />
                                    ))
                                ) : filteredPlans.length === 0 ? (
                                    <div className="col-span-full py-24 text-center">
                                        <div className="inline-flex p-5 rounded-3xl bg-muted border border-border mb-6">
                                            <CommandLineIcon className="w-10 h-10 text-muted-foreground/30" />
                                        </div>
                                        <h3 className="text-xl font-semibold text-foreground">No plans found</h3>
                                        <p className="text-sm font-medium text-muted-foreground mt-2 max-w-xs mx-auto">Try adjusting your filters or search query to find the desired plans.</p>
                                    </div>
                                ) : (
                                    filteredPlans.map((plan) => (
                                        <motion.div
                                            key={plan.id}
                                            layout
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, scale: 0.98 }}
                                            className="group"
                                        >
                                            <Card className="h-full flex flex-col border border-slate-200 bg-white hover:shadow-2xl hover:border-blue-400 transition-all duration-300 overflow-hidden relative rounded-none">
                                                <div className="absolute top-5 left-5 z-20">
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedPlanIds.includes(plan.id)}
                                                        onChange={() => togglePlanSelection(plan.id)}
                                                        className="h-4.5 w-4.5 accent-blue-600 cursor-pointer rounded-none"
                                                        title="Select plan"
                                                    />
                                                </div>
                                                <div className="p-8 flex-1 space-y-6">
                                                    <div className="flex justify-between items-start pt-2">
                                                        <div>
                                                            <div className="flex items-center space-x-2">
                                                                <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors uppercase tracking-tight">{plan.name}</h3>
                                                                {plan.is_active ?
                                                                    <CheckCircle className="w-4 h-4 text-emerald-500" /> :
                                                                    <XCircle className="w-4 h-4 text-rose-500" />
                                                                }
                                                            </div>
                                                            <p className="text-[10px] font-bold text-slate-400 mt-1 tracking-widest uppercase">{plan.code}</p>
                                                        </div>
                                                        <div className="text-right">
                                                            <p className="text-2xl font-bold text-slate-900 tracking-tighter">₹{plan.price_monthly.toLocaleString()}</p>
                                                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">MONTHLY RETAIL</p>
                                                        </div>
                                                    </div>

                                                    <p className="text-xs font-medium text-slate-500 line-clamp-2 min-h-[3rem] leading-relaxed uppercase tracking-tight">{plan.description || "Core architecture for standard operational nodes."}</p>

                                                    <div className="flex flex-wrap gap-2 py-2">
                                                        {CORE_PLAN_FEATURE_KEYS
                                                            .filter((key) => plan?.features?.[key] === true)
                                                            .map((key) => (
                                                                <FeatureIcon key={key} code={key} enabled />
                                                            ))}
                                                        {CORE_PLAN_FEATURE_KEYS.every((key) => !plan?.features?.[key]) && (
                                                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">NO MODULES CONFIGURED</span>
                                                        )}
                                                    </div>

                                                    <div className="grid grid-cols-2 gap-4 pt-6 border-t border-slate-50">
                                                        <div className="p-4 rounded-none bg-slate-50 border border-slate-100 group-hover:bg-blue-50/30 group-hover:border-blue-100 transition-colors">
                                                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">ADOPTION %</p>
                                                            <p className="text-base font-bold text-blue-600 mt-1 uppercase tracking-tight">{plan.active_subscriptions || 0} DEPLOYED</p>
                                                        </div>
                                                        <div className="p-4 rounded-none bg-slate-50 border border-slate-100">
                                                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">TRIAL WINDOW</p>
                                                            <p className="text-base font-bold text-slate-900 mt-1 uppercase tracking-tight">{plan.trial_days} DAYS</p>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="px-8 py-5 bg-slate-50/50 border-t border-slate-100 flex justify-between items-center group-hover:bg-white transition-colors">
                                                    <div className="flex gap-2">
                                                        <button onClick={() => handleAssignSubscription(plan)} className="w-10 h-10 rounded-none bg-white border border-slate-200 text-slate-400 flex items-center justify-center hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-all shadow-sm active:scale-95" title="Assign to client">
                                                            <UserPlus className="w-4.5 h-4.5" />
                                                        </button>
                                                        <button onClick={() => handleEdit(plan)} className="w-10 h-10 rounded-none bg-white border border-slate-200 text-slate-400 flex items-center justify-center hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-all shadow-sm active:scale-95" title="Edit plan">
                                                            <Pencil className="w-4.5 h-4.5" />
                                                        </button>
                                                        <button onClick={() => handleDelete(plan.id)} className="w-10 h-10 rounded-none bg-white border border-slate-200 text-slate-400 flex items-center justify-center hover:bg-rose-600 hover:text-white hover:border-rose-600 transition-all shadow-sm active:scale-95" title="Delete plan">
                                                            <Trash2 className="w-4.5 h-4.5" />
                                                        </button>
                                                    </div>
                                                    <div className={`px-3 py-1 rounded-none text-[9px] font-bold uppercase tracking-widest border transition-all ${plan.is_public ? 'text-blue-600 border-blue-600 bg-white' : 'text-amber-600 border-amber-600 bg-white'}`}>
                                                        {plan.is_public ? 'PUBLIC SKU' : 'RESTRICTED'}
                                                    </div>
                                                </div>
                                            </Card>
                                        </motion.div>
                                    ))
                                )}
                            </AnimatePresence>
                        </div>
                    </div>

                    {/* Assignment Modal (Legacy style but cleaned up) */}
                    <AnimatePresence>
                        {isAssignModalOpen && (
                            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    onClick={() => setIsAssignModalOpen(false)}
                                    className="absolute inset-0 bg-black/60 backdrop-blur-md"
                                />
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95, y: 10 }}
                                    className="bg-card w-full max-w-md rounded-2xl shadow-2xl relative z-10 border border-border overflow-hidden"
                                >
                                    <div className="p-8 space-y-6">
                                        <div className="flex items-center justify-between">
                                            <div className="p-3 bg-blue-50 text-blue-600 border border-blue-100 rounded-sm">
                                                <UserPlus className="w-6 h-6" />
                                            </div>
                                            <button onClick={() => setIsAssignModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors p-1 hover:bg-slate-100 rounded-sm">
                                                <X className="w-5 h-5" />
                                            </button>
                                        </div>

                                        <div>
                                            <h3 className="text-xl font-semibold text-foreground">Provision service</h3>
                                            <p className="text-sm font-medium text-muted-foreground mt-1">Deploying <span className="text-primary font-semibold">{selectedPlan?.name}</span> to a client instance.</p>
                                        </div>

                                        <form onSubmit={handleAssignSubmit} className="space-y-6">
                                            <div>
                                                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 block">Target client</label>
                                                <select
                                                    required
                                                    value={assignFormData.client_id}
                                                    onChange={(e) => setAssignFormData({ ...assignFormData, client_id: e.target.value })}
                                                    className="w-full h-11 px-4 rounded-xl bg-muted/40 border border-border text-foreground text-sm font-medium focus:ring-2 focus:ring-primary/10 focus:outline-none appearance-none shadow-sm"
                                                >
                                                    <option value="">Select target...</option>
                                                    {clients.map((client) => (
                                                        <option key={client.id} value={client.id}>
                                                            {client.name} • {client.email}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>

                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 block">Billing cycle</label>
                                                    <select
                                                        value={assignFormData.billing_cycle}
                                                        onChange={(e) => setAssignFormData({ ...assignFormData, billing_cycle: e.target.value })}
                                                        className="w-full h-11 px-4 rounded-xl bg-muted/40 border border-border text-foreground text-sm font-medium focus:ring-2 focus:ring-primary/10 focus:outline-none shadow-sm"
                                                    >
                                                        <option value="monthly">Monthly</option>
                                                        <option value="yearly">Yearly</option>
                                                    </select>
                                                </div>
                                                <div>
                                                    <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 block">Start date</label>
                                                    <Input
                                                        type="date"
                                                        className="h-11 rounded-xl bg-muted/40 border-border text-sm font-medium focus:bg-background transition-all"
                                                        value={assignFormData.start_date}
                                                        onChange={(e) => setAssignFormData({ ...assignFormData, start_date: e.target.value })}
                                                    />
                                                </div>
                                            </div>

                                            <Button type="submit" className="w-full h-12 rounded-xl font-semibold text-sm mt-4 text-white shadow-md">
                                                Finalize assignment
                                            </Button>
                                        </form>
                                    </div>
                                </motion.div>
                            </div>
                        )}
                    </AnimatePresence>

                    {/* Plan Builder Drawer */}
                    <AnimatePresence>
                        {isDrawerOpen && (
                            <div className="fixed inset-0 z-[150] flex justify-end overflow-hidden">
                                <motion.div
                                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                    onClick={() => setIsDrawerOpen(false)}
                                    className="absolute inset-0 bg-background/80 backdrop-blur-sm"
                                />
                                <motion.div
                                    initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
                                    transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                                    className="relative w-full max-w-2xl bg-card border-l border-border shadow-2xl flex flex-col h-full"
                                >
                                    {/* Drawer Header */}
                                    <div className="p-8 border-b border-slate-200 flex justify-between items-center bg-slate-50/50">
                                        <div>
                                            <h2 className="text-2xl font-bold text-slate-900 tracking-tight uppercase">
                                                {editingId ? 'Configure Plan SKU' : 'Architect New Tier'}
                                            </h2>
                                            <p className="text-[10px] font-bold text-slate-400 mt-2 uppercase tracking-widest">
                                                Step {currentStep} of 3 • {currentStep === 1 ? 'Identity Registry' : currentStep === 2 ? 'Module Capabilities' : 'Network Limits'}
                                            </p>
                                        </div>
                                        <button onClick={() => setIsDrawerOpen(false)} className="p-2 hover:bg-slate-100 rounded-none transition-all text-slate-400 hover:text-blue-600">
                                            <X className="w-6 h-6" />
                                        </button>
                                    </div>

                                    {/* Drawer Content */}
                                    <div className="flex-1 overflow-y-auto p-8">
                                        <form id="plan-form" onSubmit={handleSubmit} className="space-y-8">
                                            {currentStep === 1 && (
                                                <motion.div
                                                    initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}
                                                    className="space-y-8"
                                                >
                                                    <div className="grid grid-cols-2 gap-6">
                                                        <Input label="PLAN NAME" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="e.g. Enterprise Pro" required className="bg-slate-50 font-bold rounded-none border-slate-200 focus:bg-white" />
                                                        <Input label="SKU CODE" value={formData.code} onChange={e => setFormData({ ...formData, code: e.target.value })} placeholder="e.g. ent_premium" required disabled={!!editingId} className="bg-slate-50 font-bold rounded-none border-slate-200 focus:bg-white" />
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-6">
                                                        <Input label="MONTHLY PRICE (₹)" type="number" value={formData.price_monthly} onChange={e => setFormData({ ...formData, price_monthly: e.target.value })} required className="bg-slate-50 font-bold rounded-none border-slate-200 focus:bg-white" />
                                                        <Input label="YEARLY PRICE (₹)" type="number" value={formData.price_yearly} onChange={e => setFormData({ ...formData, price_yearly: e.target.value })} className="bg-slate-50 font-bold rounded-none border-slate-200 focus:bg-white" />
                                                    </div>
                                                    <Input label="TRIAL WINDOW (DAYS)" type="number" value={formData.trial_days} onChange={e => setFormData({ ...formData, trial_days: e.target.value })} className="bg-slate-50 font-bold rounded-none border-slate-200 focus:bg-white" />
                                                    <div>
                                                        <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-3 block">DOCUMENTATION / DESCRIPTION</label>
                                                        <textarea
                                                            className="w-full bg-slate-50 border border-slate-200 rounded-none p-4 min-h-[120px] text-sm font-bold placeholder:text-slate-300 focus:border-blue-500 focus:bg-white transition-all outline-none uppercase tracking-tight"
                                                            value={formData.description}
                                                            onChange={e => setFormData({ ...formData, description: e.target.value })}
                                                            placeholder="Describe the plan's architectural purpose..."
                                                        />
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-6">
                                                        <div className="p-4 rounded-none border border-slate-200 bg-slate-50 flex items-center justify-between">
                                                            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">ACTIVE STATUS</span>
                                                            <Toggle checked={formData.is_active} onCheckedChange={checked => setFormData({ ...formData, is_active: checked })} />
                                                        </div>
                                                        <div className="p-4 rounded-none border border-slate-200 bg-slate-50 flex items-center justify-between">
                                                            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">MARKETPLACE VISIBILITY</span>
                                                            <Toggle checked={formData.is_public} onCheckedChange={checked => setFormData({ ...formData, is_public: checked })} />
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            )}

                                            {currentStep === 2 && (
                                                <motion.div
                                                    initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}
                                                    className="grid grid-cols-2 gap-6"
                                                >
                                                    {Object.keys(formData.features).map((feature) => (
                                                        <div
                                                            key={feature}
                                                            className={`p-6 rounded-none border transition-all cursor-pointer ${formData.features[feature] ? 'border-blue-600 bg-blue-50/50 shadow-sm' : 'border-slate-200 bg-slate-50 hover:bg-slate-100'}`}
                                                            onClick={() => setFormData({
                                                                ...formData,
                                                                features: { ...formData.features, [feature]: !formData.features[feature] }
                                                            })}
                                                        >
                                                            <div className="flex justify-between items-start mb-4">
                                                                <div className={`p-2.5 rounded-none border ${formData.features[feature] ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-slate-200 text-slate-300'}`}>
                                                                    <FeatureIcon code={feature} enabled={formData.features[feature]} />
                                                                </div>
                                                                {formData.features[feature] && <Check className="w-5 h-5 text-blue-600 stroke-[3]" />}
                                                            </div>
                                                            <h4 className="text-xs font-bold uppercase tracking-tight text-slate-900">{feature.replace(/_/g, ' ')}</h4>
                                                            <p className="text-[9px] font-bold text-slate-400 mt-1.5 uppercase tracking-widest">Enable module for this tier</p>
                                                        </div>
                                                    ))}
                                                </motion.div>
                                            )}

                                            {currentStep === 3 && (
                                                <motion.div
                                                    initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}
                                                    className="space-y-8"
                                                >
                                                    <div className="p-6 rounded-none bg-slate-50 border border-slate-100 flex items-center space-x-6 shadow-inner">
                                                        <div className="p-3 bg-blue-50 border border-blue-100 rounded-none text-blue-600">
                                                            <Filter className="w-6 h-6" />
                                                        </div>
                                                        <div>
                                                            <h4 className="text-sm font-bold text-slate-900 uppercase tracking-tight">Usage Constraints</h4>
                                                            <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-widest">Define operational guardrails for this node.</p>
                                                        </div>
                                                    </div>

                                                    <div className="grid grid-cols-2 gap-6">
                                                        <Input label="MAX CONTACTS" type="number" value={formData.limits.max_contacts} onChange={e => setFormData({ ...formData, limits: { ...formData.limits, max_contacts: e.target.value } })} className="bg-slate-50 font-bold rounded-none border-slate-200 focus:bg-white" />
                                                        <Input label="MAX MESSAGES / MO" type="number" value={formData.limits.max_messages_month} onChange={e => setFormData({ ...formData, limits: { ...formData.limits, max_messages_month: e.target.value } })} className="bg-slate-50 font-bold rounded-none border-slate-200 focus:bg-white" />
                                                        <Input label="AI TOKENS" type="number" value={formData.limits.max_ai_tokens} onChange={e => setFormData({ ...formData, limits: { ...formData.limits, max_ai_tokens: e.target.value } })} className="bg-slate-50 font-bold rounded-none border-slate-200 focus:bg-white" />
                                                        <Input label="TEAM SIZE" type="number" value={formData.limits.max_team_members} onChange={e => setFormData({ ...formData, limits: { ...formData.limits, max_team_members: e.target.value } })} className="bg-slate-50 font-bold rounded-none border-slate-200 focus:bg-white" />
                                                        <Input label="AUTOMATION CAPACITY" type="number" value={formData.limits.max_flows} onChange={e => setFormData({ ...formData, limits: { ...formData.limits, max_flows: e.target.value } })} className="bg-slate-50 font-bold rounded-none border-slate-200 focus:bg-white" />
                                                        <Input label="MONTHLY CAMPAIGNS" type="number" value={formData.limits.max_campaigns_month} onChange={e => setFormData({ ...formData, limits: { ...formData.limits, max_campaigns_month: e.target.value } })} className="bg-slate-50 font-bold rounded-none border-slate-200 focus:bg-white" />
                                                    </div>
                                                </motion.div>
                                            )}
                                        </form>
                                    </div>

                                    {/* Drawer Footer */}
                                    <div className="p-8 border-t border-slate-200 bg-slate-50 flex justify-between gap-4">
                                        <button
                                            onClick={() => currentStep > 1 ? setCurrentStep(currentStep - 1) : setIsDrawerOpen(false)}
                                            className="h-11 px-8 bg-white border border-slate-200 text-slate-600 rounded-none text-[10px] font-bold uppercase tracking-widest hover:border-blue-500 hover:text-blue-600 transition-all shadow-sm"
                                        >
                                            {currentStep === 1 ? 'ABORT CONFIG' : 'RETURN TO PREVIOUS'}
                                        </button>

                                        {currentStep < 3 ? (
                                            <Button
                                                className="h-11 px-8 bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold uppercase tracking-widest shadow-md rounded-none active:scale-95"
                                                onClick={() => setCurrentStep(currentStep + 1)}
                                            >
                                                Continue
                                                <ChevronRight className="w-4 h-4 ml-2" />
                                            </Button>
                                        ) : (
                                            <Button
                                                form="plan-form"
                                                type="submit"
                                                className="h-11 px-12 bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold uppercase tracking-widest shadow-lg rounded-none active:scale-95"
                                            >
                                                COMMIT CHANGES
                                            </Button>
                                        )}
                                    </div>
                                </motion.div>
                            </div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </Layout>
    );
}
