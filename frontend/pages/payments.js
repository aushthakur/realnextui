
import { useMemo, useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../components/Layout';
import { useAuth } from '../contexts/AuthContext';
import { paymentsAPI } from '../utils/api';
import toast from 'react-hot-toast';
import {
  CreditCardIcon,
  CurrencyRupeeIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  DocumentTextIcon,
  ArrowPathIcon,
  UserIcon,
  ShieldCheckIcon,
  SparklesIcon,
  ChartBarSquareIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  BoltIcon,
  ArrowTrendingUpIcon,
  CalendarDaysIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';

const MODULE_LABELS = {
  lms: 'LMS',
  wa_marketing: 'WA Marketing',
  inventory: 'Inventory',
  campaigns: 'Campaigns',
  templates: 'Templates',
  quick_replies: 'Quick Replies',
  meta_ads: 'Meta Ads',
  contacts: 'Contacts',
  conversations: 'Shared Inbox',
  knowledge_base: 'Knowledge Base',
  lead_center: 'Lead Center',
  followups: 'Followups',
  catalog: 'Catalog'
};

const formatMoney = (value) => new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0
}).format(Number(value) || 0);

const prettifyFeatureName = (code = '') => MODULE_LABELS[code] || code.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

const getPlanFeatureCodes = (plan) => {
  const allowed = new Set(['lms', 'wa_marketing', 'inventory']);
  if (!plan?.features) return [];
  if (Array.isArray(plan.features)) {
    return plan.features
      .map((f) => (typeof f === 'string' ? f : f?.code))
      .filter((code) => allowed.has(code))
      .filter(Boolean);
  }
  if (typeof plan.features === 'object') {
    return Object.entries(plan.features)
      .filter(([, enabled]) => enabled === true)
      .map(([code]) => code)
      .filter((code) => allowed.has(code));
  }
  return [];
};

const PaymentRow = ({ payment, onDownloadInvoice }) => {
  const statusMeta = {
    completed: {
      icon: <CheckCircleIcon className="h-5 w-5 text-emerald-400" />,
      badge: 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
    },
    pending: {
      icon: <ClockIcon className="h-5 w-5 text-amber-400" />,
      badge: 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
    },
    failed: {
      icon: <XCircleIcon className="h-5 w-5 text-rose-400" />,
      badge: 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
    }
  }[payment.status] || {
    icon: <ClockIcon className="h-5 w-5 text-muted-foreground" />,
    badge: 'bg-muted text-muted-foreground border border-border'
  };

  return (
    <tr className="hover:bg-white/[0.02] transition-colors">
      <td className="px-4 py-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5">{statusMeta.icon}</div>
          <div>
            <p className="text-sm font-semibold text-foreground capitalize">{payment.payment_method || 'subscription'}</p>
            <p className="text-xs text-muted-foreground">{payment.description || payment.gateway_order_id || 'Subscription payment'}</p>
            {payment.gateway_order_id && (
              <p className="text-[11px] text-muted-foreground/80 mt-1">Order: {payment.gateway_order_id}</p>
            )}
          </div>
        </div>
      </td>
      <td className="px-4 py-4">
        <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ${statusMeta.badge}`}>
          {payment.status}
        </span>
      </td>
      <td className="px-4 py-4 text-sm font-semibold text-foreground">{formatMoney(payment.amount)}</td>
      <td className="px-4 py-4 text-sm text-muted-foreground">Razorpay</td>
      <td className="px-4 py-4 text-sm text-muted-foreground">{new Date(payment.created_at).toLocaleString()}</td>
      <td className="px-4 py-4 text-right">
        {(payment.status === 'completed' || payment.invoice_id) && (
          <button
            onClick={() => onDownloadInvoice(payment)}
            className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1.5 text-xs font-semibold text-foreground hover:border-primary/50 hover:text-primary"
            title="Download Invoice"
          >
            <DocumentTextIcon className="h-4 w-4" /> Invoice
          </button>
        )}
      </td>
    </tr>
  );
};

const UsageMeter = ({ label, used, limit, icon: Icon }) => {
  const safeLimit = Number(limit) || 0;
  const safeUsed = Number(used) || 0;
  const percentage = safeLimit > 0 ? Math.min(Math.round((safeUsed / safeLimit) * 100), 100) : 0;
  const alert = percentage >= 100 ? 'critical' : percentage >= 80 ? 'warning' : 'ok';
  const color = alert === 'critical' ? 'bg-rose-500' : alert === 'warning' ? 'bg-amber-500' : 'bg-primary';

  return (
    <div className="rounded-2xl border border-border/60 bg-card/60 p-5 backdrop-blur-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-primary/10 p-2 text-primary">
            <Icon className="h-5 w-5" />
          </div>
          <p className="text-sm font-semibold text-foreground">{label}</p>
        </div>
        <p className="text-xs font-semibold text-muted-foreground">{safeUsed.toLocaleString()} / {safeLimit.toLocaleString()}</p>
      </div>
      <div className="h-2.5 w-full rounded-full bg-muted/60 overflow-hidden">
        <div className={`h-full rounded-full transition-all duration-700 ${color}`} style={{ width: `${percentage}%` }} />
      </div>
      <div className="mt-2 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider">
        <span className={`${alert === 'critical' ? 'text-rose-400' : alert === 'warning' ? 'text-amber-400' : 'text-emerald-400'}`}>
          {alert === 'critical' ? 'Limit reached' : alert === 'warning' ? 'Near limit' : 'Healthy'}
        </span>
        <span className="text-muted-foreground">{percentage}%</span>
      </div>
    </div>
  );
};
const PlanCard = ({
  plan,
  billingCycle,
  isCurrent,
  actionLabel,
  onSelect,
  isProcessing,
  highlight
}) => {
  const monthly = Number(plan.price_monthly) || 0;
  const yearly = Number(plan.price_yearly) || 0;
  const price = billingCycle === 'yearly' ? yearly : monthly;
  const yearlySavings = monthly > 0 && yearly > 0 ? Math.max((monthly * 12) - yearly, 0) : 0;
  const featureCodes = getPlanFeatureCodes(plan);

  return (
    <div className={`relative h-full overflow-hidden rounded-2xl border p-5 transition-all duration-300 ${isCurrent ? 'border-primary/60 bg-primary/[0.06] shadow-[0_18px_40px_-20px_rgba(249,115,22,0.55)]' : 'border-border/70 bg-card/70 hover:border-primary/35 hover:-translate-y-1'}`}>
      {isCurrent && (
        <span className="absolute right-4 top-4 rounded-full bg-primary px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.12em] text-black">
          Current
        </span>
      )}
      {!isCurrent && highlight && (
        <span className="absolute right-4 top-4 rounded-full bg-emerald-500/20 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.12em] text-emerald-300 border border-emerald-500/35">
          Best value
        </span>
      )}

      <div className="mb-4">
        <h3 className="text-xl font-extrabold text-foreground">{plan.name}</h3>
        <p className="mt-1 text-xs text-muted-foreground">Plan code: {plan.code}</p>
      </div>

      <div className="mb-5">
        <div className="flex items-end gap-2">
          <p className="text-3xl font-black text-foreground">{price ? formatMoney(price) : 'Custom'}</p>
          {price ? <span className="pb-1 text-sm text-muted-foreground">/{billingCycle === 'yearly' ? 'year' : 'month'}</span> : null}
        </div>
        {billingCycle === 'yearly' && yearlySavings > 0 && (
          <p className="mt-2 inline-flex rounded-md border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
            Save {formatMoney(yearlySavings)} per year
          </p>
        )}
      </div>

      <div className="mb-5 flex flex-wrap gap-2">
        {featureCodes.length === 0 ? (
          <span className="rounded-md border border-border px-2 py-1 text-[11px] text-muted-foreground">No modules listed</span>
        ) : (
          featureCodes.map((feature) => (
            <span key={`${plan.code}-${feature}`} className="rounded-md border border-border/70 bg-background/70 px-2 py-1 text-[11px] font-semibold text-foreground">
              {prettifyFeatureName(feature)}
            </span>
          ))
        )}
      </div>

      <button
        onClick={() => onSelect(plan)}
        disabled={isCurrent || isProcessing}
        className={`w-full rounded-lg px-4 py-2.5 text-sm font-bold transition ${isCurrent
          ? 'cursor-not-allowed bg-muted text-muted-foreground'
          : 'bg-primary text-black hover:bg-primary/90 disabled:opacity-70'
          }`}
      >
        {isProcessing ? 'Processing...' : actionLabel}
      </button>
    </div>
  );
};

export default function Payments() {
  const [activeTab, setActiveTab] = useState('plans');
  const [plans, setPlans] = useState([]);
  const [payments, setPayments] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentSubscription, setCurrentSubscription] = useState(null);
  const [usage, setUsage] = useState(null);
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [isProcessingPlan, setIsProcessingPlan] = useState(false);
  const [historySearch, setHistorySearch] = useState('');
  const [historyStatus, setHistoryStatus] = useState('all');
  const [lastSyncAt, setLastSyncAt] = useState(null);
  const [autoReconcileAttempted, setAutoReconcileAttempted] = useState(false);

  const { user, loading: authLoading, refreshSubscription } = useAuth();
  const router = useRouter();

  const fetchPlans = async () => {
    try {
      const response = await paymentsAPI.getPlans();
      setPlans(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch plans:', error);
    }
  };

  const fetchPayments = async () => {
    try {
      const response = await paymentsAPI.getHistory();
      setPayments(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch payments:', error);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await paymentsAPI.getStats();
      setStats(response.data.data || null);
    } catch (error) {
      console.error('Failed to fetch payment stats:', error);
    }
  };

  const fetchSubscription = async () => {
    try {
      const response = await paymentsAPI.getCurrentSubscription();
      if (response.data.data) {
        setCurrentSubscription(response.data.data.subscription || null);
        setUsage(response.data.data.usage || null);
      } else {
        setCurrentSubscription(null);
        setUsage(null);
      }
    } catch (error) {
      console.error('Failed to fetch current subscription:', error);
      setCurrentSubscription(null);
      setUsage(null);
    }
  };

  const refreshAll = async () => {
    setLoading(true);
    await Promise.all([
      fetchPlans(),
      fetchPayments(),
      fetchStats(),
      fetchSubscription()
    ]);
    setLastSyncAt(new Date());
    setLoading(false);
  };

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/');
      return;
    }
    if (!authLoading && user) {
      refreshAll();
    }
  }, [authLoading, user?.id]);

  const loadRazorpayScript = () => new Promise((resolve) => {
    if (typeof window === 'undefined') return resolve(false);
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

  const handlePlanSelect = async (plan) => {
    try {
      setIsProcessingPlan(true);
      const currentPlan = currentSubscription?.plan_id;
      const currentPrice = currentPlan
        ? Number(billingCycle === 'yearly' ? currentPlan.price_yearly : currentPlan.price_monthly)
        : 0;
      const selectedPrice = Number(billingCycle === 'yearly' ? plan.price_yearly : plan.price_monthly);
      const currentPlanName = currentPlan?.name || currentPlanCode || 'current plan';

      if (currentPlan && selectedPrice <= currentPrice) {
        const proceedDowngrade = window.confirm(
          `Change plan from ${currentPlanName} to ${plan.name}? This will apply immediately (no charge).`
        );
        if (!proceedDowngrade) {
          return;
        }

        const changeRes = await paymentsAPI.changePlan({
          plan_id: plan.id,
          billing_cycle: billingCycle
        });
        if (changeRes?.data?.success) {
          toast.success('Plan changed successfully');
          await refreshAll();
          await refreshSubscription();
          return;
        }
      }

      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded) {
        toast.error('Unable to load Razorpay checkout');
        return;
      }

      const checkoutRes = await paymentsAPI.checkoutSubscription({
        plan_id: plan.id,
        billing_cycle: billingCycle
      });

      const checkout = checkoutRes?.data?.data || {};
      const razorpayData = checkout.razorpay || {};

      if (!razorpayData.order_id || !razorpayData.key_id) {
        toast.error('Failed to initialize checkout order');
        return;
      }

      const proceedUpgrade = window.confirm(
        `Proceed to payment for ${plan.name} (${billingCycle}) at ${formatMoney(selectedPrice)}?`
      );
      if (!proceedUpgrade) {
        return;
      }

      const options = {
        key: razorpayData.key_id,
        amount: razorpayData.amount,
        currency: razorpayData.currency || 'INR',
        name: 'RealNext',
        description: `${checkout.plan?.name || plan.name} subscription`,
        order_id: razorpayData.order_id,
        prefill: {
          name: user?.name || '',
          email: user?.email || ''
        },
        notes: {
          plan_id: plan.id
        },
        theme: { color: '#f97316' },
        handler: async function (response) {
          try {
            const verifyRes = await paymentsAPI.verifyPayment({
              ...response,
              plan_id: plan.id,
              billing_cycle: billingCycle
            });

            if (verifyRes?.data?.success) {
              toast.success('Plan upgraded successfully');
              await refreshAll();
              await refreshSubscription();
            } else {
              toast.error('Payment verification failed');
            }
          } catch (verifyError) {
            console.error('Payment verify failed:', verifyError);
            toast.error(verifyError.response?.data?.message || 'Payment verification failed');
          }
        }
      };

      const rz = new window.Razorpay(options);
      rz.on('payment.failed', function (response) {
        const errorMsg = response?.error?.description || 'Payment failed';
        toast.error(errorMsg);
      });
      rz.open();
    } catch (error) {
      console.error('Failed to create subscription:', error);
      toast.error(error.response?.data?.detail || error.response?.data?.message || 'Failed to start payment');
    } finally {
      setIsProcessingPlan(false);
    }
  };

  const handleDownloadInvoice = async (payment) => {
    try {
      const response = await paymentsAPI.downloadInvoicePdf(payment.id);
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${payment.gateway_order_id || payment.id || 'invoice'}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Invoice downloaded successfully');
    } catch (error) {
      console.error('Failed to download invoice:', error);
      toast.error('Failed to download invoice');
    }
  };

  const currentPlanCode = useMemo(() => {
    return currentSubscription?.plan_id?.code || currentSubscription?.plan_id || null;
  }, [currentSubscription]);

  const filteredPayments = useMemo(() => {
    const query = historySearch.trim().toLowerCase();
    return (payments || []).filter((payment) => {
      const statusOk = historyStatus === 'all' || payment.status === historyStatus;
      const text = `${payment.gateway_order_id || ''} ${payment.gateway_payment_id || ''} ${payment.description || ''}`.toLowerCase();
      const queryOk = !query || text.includes(query);
      return statusOk && queryOk;
    });
  }, [payments, historySearch, historyStatus]);

  const planComparisonRows = useMemo(() => {
    const featureSet = new Set();
    plans.forEach((plan) => {
      getPlanFeatureCodes(plan).forEach((f) => featureSet.add(f));
    });
    return [...featureSet];
  }, [plans]);

  const paymentSuccessRate = useMemo(() => {
    const total = Number(stats?.completed_payments || 0) + Number(stats?.failed_payments || 0);
    if (!total) return 0;
    return Math.round((Number(stats?.completed_payments || 0) / total) * 100);
  }, [stats]);

  useEffect(() => {
    if (autoReconcileAttempted || !currentPlanCode || !Array.isArray(payments) || payments.length === 0) {
      return;
    }

    const latestCompleted = payments.find((p) => p.status === 'completed');
    if (!latestCompleted) {
      setAutoReconcileAttempted(true);
      return;
    }

    const paidPlanCode = latestCompleted?.metadata?.plan_code || null;
    if (!paidPlanCode || paidPlanCode === currentPlanCode) {
      setAutoReconcileAttempted(true);
      return;
    }

    const run = async () => {
      try {
        await paymentsAPI.reconcileSubscription();
        await Promise.all([fetchSubscription(), fetchPlans()]);
        await refreshSubscription();
        toast.success('Subscription synced with latest completed payment');
      } catch (err) {
        console.error('Auto reconcile failed:', err);
      } finally {
        setAutoReconcileAttempted(true);
      }
    };

    run();
  }, [payments, currentPlanCode, autoReconcileAttempted]);

  if (loading || authLoading) {
    return (
      <Layout>
        <div className="flex h-[calc(100vh-4rem)] w-full items-center justify-center">
          <div className="relative">
            <div className="h-12 w-12 rounded-full border-4 border-muted" />
            <div className="absolute top-0 h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container-custom py-6 space-y-6">
        <section className="relative overflow-hidden rounded-2xl border border-primary/25 bg-gradient-to-br from-[#101828] via-[#121a2d] to-[#1b2a1d] p-6">
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-primary/15 blur-3xl" />
          <div className="absolute -left-12 bottom-0 h-32 w-32 rounded-full bg-emerald-500/10 blur-3xl" />

          <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
                <SparklesIcon className="h-3.5 w-3.5" /> Billing Workspace
              </div>
              <h1 className="mt-3 text-3xl font-black tracking-tight text-white">Subscription Control Center</h1>
              <p className="mt-1 text-sm text-slate-300 max-w-2xl">
                Manage plan upgrades, payment history, usage limits, and renewal readiness from one place.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1 rounded-md border border-border/70 bg-background/40 px-2.5 py-1 text-xs text-slate-200">
                  <ShieldCheckIcon className="h-4 w-4 text-emerald-400" /> Active Plan: {currentSubscription?.plan_id?.name || currentPlanCode || 'None'}
                </span>
                <span className="inline-flex items-center gap-1 rounded-md border border-border/70 bg-background/40 px-2.5 py-1 text-xs text-slate-200">
                  <CalendarDaysIcon className="h-4 w-4 text-primary" /> Cycle: {(currentSubscription?.billing_cycle || billingCycle).toUpperCase()}
                </span>
                {currentSubscription?.current_period_end && (
                  <span className="inline-flex items-center gap-1 rounded-md border border-border/70 bg-background/40 px-2.5 py-1 text-xs text-slate-200">
                    <ClockIcon className="h-4 w-4 text-amber-400" /> Renews: {new Date(currentSubscription.current_period_end).toLocaleDateString()}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <button
                onClick={refreshAll}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-border/70 bg-background/50 px-4 py-2 text-sm font-semibold text-foreground hover:border-primary/50"
              >
                <ArrowPathIcon className="h-4 w-4" /> Refresh Data
              </button>
              {lastSyncAt && (
                <p className="text-[11px] text-slate-300 text-right">Last sync: {lastSyncAt.toLocaleString()}</p>
              )}
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-border/60 bg-card/70 p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-primary/10 p-2 text-primary"><CurrencyRupeeIcon className="h-5 w-5" /></div>
              <div>
                <p className="text-xs text-muted-foreground">Total Billed</p>
                <p className="text-xl font-bold text-foreground">{formatMoney(stats?.total_amount || 0)}</p>
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-border/60 bg-card/70 p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-400"><CheckCircleIcon className="h-5 w-5" /></div>
              <div>
                <p className="text-xs text-muted-foreground">Completed Payments</p>
                <p className="text-xl font-bold text-foreground">{stats?.completed_payments || 0}</p>
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-border/60 bg-card/70 p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-indigo-500/10 p-2 text-indigo-400"><ArrowTrendingUpIcon className="h-5 w-5" /></div>
              <div>
                <p className="text-xs text-muted-foreground">Success Rate</p>
                <p className="text-xl font-bold text-foreground">{paymentSuccessRate}%</p>
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-border/60 bg-card/70 p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-amber-500/10 p-2 text-amber-400"><ChartBarSquareIcon className="h-5 w-5" /></div>
              <div>
                <p className="text-xs text-muted-foreground">Avg Payment</p>
                <p className="text-xl font-bold text-foreground">{formatMoney(stats?.avg_payment_amount || 0)}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-border/60 bg-card/55 p-3">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'plans', label: 'Plans' },
              { id: 'usage', label: 'Usage & Limits' },
              { id: 'history', label: 'Payments' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${activeTab === tab.id ? 'bg-primary text-black' : 'bg-background/60 text-muted-foreground hover:text-foreground'}`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </section>

        {activeTab === 'plans' && (
          <section className="space-y-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="text-2xl font-extrabold text-foreground">Choose Your Plan</h2>
                <p className="text-sm text-muted-foreground">Only purchased modules appear in your workspace menus.</p>
              </div>
              <div className="inline-flex rounded-lg border border-border/70 bg-card overflow-hidden">
                <button
                  onClick={() => setBillingCycle('monthly')}
                  className={`px-4 py-2 text-sm font-bold ${billingCycle === 'monthly' ? 'bg-primary text-black' : 'text-muted-foreground'}`}
                >
                  Monthly
                </button>
                <button
                  onClick={() => setBillingCycle('yearly')}
                  className={`px-4 py-2 text-sm font-bold ${billingCycle === 'yearly' ? 'bg-primary text-black' : 'text-muted-foreground'}`}
                >
                  Yearly
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
              {plans.map((plan, idx) => {
                const currentPlanObj = currentSubscription?.plan_id;
                const currentPrice = currentPlanObj
                  ? Number(billingCycle === 'yearly' ? currentPlanObj.price_yearly : currentPlanObj.price_monthly)
                  : 0;
                const selectedPrice = Number(billingCycle === 'yearly' ? plan.price_yearly : plan.price_monthly);
                const isCurrent = currentPlanCode === plan.code;

                let actionLabel = 'Subscribe';
                if (isCurrent) actionLabel = 'Current Plan';
                else if (currentPlanObj && selectedPrice <= currentPrice) actionLabel = 'Downgrade (No Charge)';
                else if (currentPlanObj) actionLabel = 'Upgrade';

                return (
                  <PlanCard
                    key={plan.id || plan.code}
                    plan={plan}
                    billingCycle={billingCycle}
                    isCurrent={isCurrent}
                    actionLabel={actionLabel}
                    onSelect={handlePlanSelect}
                    isProcessing={isProcessingPlan}
                    highlight={idx === 1}
                  />
                );
              })}
            </div>

            {planComparisonRows.length > 0 && (
              <div className="rounded-2xl border border-border/60 bg-card/60 p-4 overflow-x-auto">
                <h3 className="mb-4 text-base font-bold text-foreground">Feature Comparison</h3>
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="border-b border-border/60">
                      <th className="py-2 pr-4 text-left text-xs font-bold uppercase tracking-wide text-muted-foreground">Module</th>
                      {plans.map((plan) => (
                        <th key={`head-${plan.code}`} className="py-2 px-3 text-left text-xs font-bold uppercase tracking-wide text-muted-foreground">{plan.name}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {planComparisonRows.map((featureCode) => (
                      <tr key={featureCode} className="border-b border-border/40">
                        <td className="py-2 pr-4 font-semibold text-foreground">{prettifyFeatureName(featureCode)}</td>
                        {plans.map((plan) => {
                          const enabled = getPlanFeatureCodes(plan).includes(featureCode);
                          return (
                            <td key={`${plan.code}-${featureCode}`} className="py-2 px-3">
                              {enabled ? (
                                <span className="inline-flex items-center gap-1 text-emerald-300 font-semibold"><CheckCircleIcon className="h-4 w-4" /> Included</span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-muted-foreground"><XCircleIcon className="h-4 w-4" /> Not Included</span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {activeTab === 'usage' && (
          <section className="space-y-5">
            <div className="rounded-2xl border border-border/60 bg-card/70 p-5 flex items-start gap-3">
              <BoltIcon className="h-5 w-5 text-primary mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-foreground">Usage Intelligence</p>
                <p className="text-xs text-muted-foreground mt-1">Track limits by billing cycle and upgrade before capacity gets blocked.</p>
              </div>
            </div>

            {!usage ? (
              <div className="rounded-2xl border border-dashed border-border p-10 text-center">
                <DocumentTextIcon className="mx-auto h-10 w-10 text-muted-foreground" />
                <p className="mt-3 text-sm font-semibold text-foreground">No usage data yet</p>
                <p className="mt-1 text-xs text-muted-foreground">Start sending campaigns or managing contacts to populate this section.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                <UsageMeter label="Contacts" used={usage.contacts || 0} limit={currentSubscription?.plan_id?.limits?.max_contacts || 0} icon={UserIcon} />
                <UsageMeter label="Monthly Messages" used={usage.messages || 0} limit={currentSubscription?.plan_id?.limits?.max_messages_month || 0} icon={ArrowPathIcon} />
                <UsageMeter label="Active Campaigns" used={usage.campaigns || 0} limit={currentSubscription?.plan_id?.limits?.max_campaigns_month || 0} icon={DocumentTextIcon} />
              </div>
            )}

            <div className="rounded-2xl border border-amber-500/30 bg-amber-500/8 p-4 flex items-start gap-3">
              <ExclamationTriangleIcon className="h-5 w-5 text-amber-400 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-amber-200">Capacity reminder</p>
                <p className="text-xs text-amber-300/90 mt-1">If your team consistently crosses 80% usage, move to a higher plan to avoid campaign interruptions.</p>
              </div>
            </div>
          </section>
        )}

        {activeTab === 'history' && (
          <section className="space-y-4">
            <div className="rounded-2xl border border-border/60 bg-card/60 p-4">
              <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
                <div className="lg:col-span-2 relative">
                  <MagnifyingGlassIcon className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <input
                    type="text"
                    value={historySearch}
                    onChange={(e) => setHistorySearch(e.target.value)}
                    placeholder="Search by order id, payment id, description"
                    className="w-full rounded-lg border border-border bg-background py-2 pl-9 pr-3 text-sm text-foreground outline-none focus:border-primary/60"
                  />
                </div>
                <div className="relative">
                  <FunnelIcon className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <select
                    value={historyStatus}
                    onChange={(e) => setHistoryStatus(e.target.value)}
                    className="w-full appearance-none rounded-lg border border-border bg-background py-2 pl-9 pr-3 text-sm text-foreground outline-none focus:border-primary/60"
                  >
                    <option value="all">All Status</option>
                    <option value="completed">Completed</option>
                    <option value="pending">Pending</option>
                    <option value="failed">Failed</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-border/60 bg-card/60">
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="bg-background/70">
                    <tr>
                      <th className="px-4 py-3 text-left text-[11px] font-black uppercase tracking-wide text-muted-foreground">Payment</th>
                      <th className="px-4 py-3 text-left text-[11px] font-black uppercase tracking-wide text-muted-foreground">Status</th>
                      <th className="px-4 py-3 text-left text-[11px] font-black uppercase tracking-wide text-muted-foreground">Amount</th>
                      <th className="px-4 py-3 text-left text-[11px] font-black uppercase tracking-wide text-muted-foreground">Gateway</th>
                      <th className="px-4 py-3 text-left text-[11px] font-black uppercase tracking-wide text-muted-foreground">Date</th>
                      <th className="px-4 py-3 text-right text-[11px] font-black uppercase tracking-wide text-muted-foreground">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPayments.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="px-6 py-14 text-center">
                          <div className="mx-auto w-fit rounded-full bg-muted p-3">
                            <CreditCardIcon className="h-6 w-6 text-muted-foreground" />
                          </div>
                          <p className="mt-3 text-sm font-semibold text-foreground">No matching payments</p>
                          <p className="mt-1 text-xs text-muted-foreground">Try changing search text or status filters.</p>
                        </td>
                      </tr>
                    ) : (
                      filteredPayments.map((payment) => (
                        <PaymentRow key={payment.id} payment={payment} onDownloadInvoice={handleDownloadInvoice} />
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}
      </div>
    </Layout>
  );
}
