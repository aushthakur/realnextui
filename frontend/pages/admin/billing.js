import Head from 'next/head';
import { useRouter } from 'next/router';
import { useEffect, useMemo, useState } from 'react';
import Layout from '../../components/Layout';
import { adminAPI } from '../../utils/api';
import { toast } from 'react-hot-toast';
import {
  IndianRupee,
  CreditCard,
  BarChart3,
  RefreshCw,
  CheckCircle2,
  Clock,
  XCircle,
  TrendingUp,
  ShieldCheck,
  AlertTriangle,
  Receipt,
  Search,
  ChevronRight,
  ExternalLink
} from 'lucide-react';

const StatCard = ({ title, value, sub, icon: Icon }) => (
  <div className="bg-white border border-slate-200 rounded-none p-6 hover:border-blue-300 transition-all group relative overflow-hidden shadow-sm">
    <div className="flex items-center justify-between relative z-10">
      <div>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{title}</p>
        <h3 className="text-2xl font-bold text-slate-900 mt-2 tracking-tight">{value}</h3>
        {sub && <p className="text-[10px] text-slate-500 mt-1.5 font-bold uppercase tracking-wider">{sub}</p>}
      </div>
      <div className={`p-3 rounded-sm bg-slate-50 border border-slate-100 text-slate-400 group-hover:text-blue-600 transition-colors`}>
        <Icon className="h-6 w-6 stroke-[1.5]" />
      </div>
    </div>
  </div>
);

export default function AdminBillingPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [subscriptions, setSubscriptions] = useState([]);
  const [revenue, setRevenue] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [subsRes, revenueRes] = await Promise.all([
        adminAPI.getSubscriptions({ limit: 200 }),
        adminAPI.getRevenueAnalytics()
      ]);
      setSubscriptions(subsRes.data?.data || []);
      setRevenue(revenueRes.data?.data || null);
    } catch (error) {
      toast.error('Failed to load billing data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  const cancelSubscription = async (sub) => {
    if (!confirm(`Cancel subscription for ${sub.client_id?.name || 'this client'}?`)) return;
    try {
      await adminAPI.cancelSubscription(sub.id || sub._id);
      toast.success('Subscription cancelled');
      onRefresh();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to cancel subscription');
    }
  };

  const stats = useMemo(() => {
    const active = subscriptions.filter((s) => s.status === 'active').length;
    const trial = subscriptions.filter((s) => s.status === 'trial').length;
    const cancelled = subscriptions.filter((s) => s.status === 'cancelled').length;
    return { active, trial, cancelled };
  }, [subscriptions]);

  return (
    <Layout>
      <Head>
        <title>Sovereign Ledger | Super Admin</title>
      </Head>


      <div className="min-h-screen bg-white">
        <div className="max-w-[1600px] mx-auto p-8 space-y-10 animate-fade-in pb-20">

          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-100 pb-8">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="px-2 py-0.5 bg-blue-600 text-[10px] font-bold text-white uppercase tracking-widest">FINANCE</span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Revenue Nexus</span>
              </div>
              <h1 className="text-4xl font-bold text-slate-900 tracking-tighter uppercase flex items-center gap-4">
                Sovereign Ledger
                <IndianRupee className="h-8 w-8 text-blue-600" />
              </h1>
              <p className="text-xs font-bold text-slate-400 mt-2 uppercase tracking-widest">
                Global subscription and platform revenue monitoring
              </p>
            </div>
            <button
              onClick={onRefresh}
              className="flex items-center gap-2 px-4 py-2 text-[10px] font-bold text-slate-600 hover:text-blue-600 border border-slate-200 hover:border-blue-500 rounded-none transition-all uppercase tracking-widest bg-white shadow-sm active:scale-95"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
              Sync Ledger
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            <StatCard title="TOTAL REVENUE" value={`₹${(revenue?.total_revenue || 0).toLocaleString('en-IN')}`} icon={Receipt} />
            <StatCard title="CURRENT MRR" value={`₹${Math.round(revenue?.mrr || 0).toLocaleString('en-IN')}`} icon={TrendingUp} />
            <StatCard title="PROJECTED ARR" value={`₹${Math.round(revenue?.arr || 0).toLocaleString('en-IN')}`} icon={BarChart3} />
            <StatCard title="ACTIVE NODES" value={stats.active} icon={ShieldCheck} />
            <StatCard title="TRIAL NODES" value={stats.trial} icon={Clock} />
            <StatCard title="DECOMMISSIONED" value={stats.cancelled} icon={XCircle} />
          </div>

          <div className="bg-white border border-slate-200 rounded-none shadow-sm overflow-hidden">
            <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
              <div>
                <h2 className="text-xs font-bold text-slate-900 uppercase tracking-widest">Network Subscriptions</h2>
                <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-widest">{subscriptions.length} REGISTRY ENTRIES</p>
              </div>
              <div className="relative group">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 group-focus-within:text-blue-600 transition-colors" />
                <input
                  type="text"
                  placeholder="PROBE REGISTRY..."
                  className="bg-white border border-slate-200 rounded-none pl-9 pr-4 py-2 text-[10px] font-bold text-slate-900 placeholder:text-slate-300 focus:outline-none focus:border-blue-500 w-64 transition-all uppercase tracking-widest"
                />
              </div>
            </div>
            {loading ? (
              <div className="p-12 text-center text-sm font-medium text-muted-foreground">Loading subscriptions...</div>
            ) : subscriptions.length === 0 ? (
              <div className="p-12 text-center text-sm font-medium text-muted-foreground">No subscriptions found</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-[10px] text-slate-400 font-bold uppercase tracking-widest border-b border-slate-100 bg-slate-50/50">
                      <th className="text-left py-4 px-8 font-bold">Node Entity</th>
                      <th className="text-left py-4 px-8 font-bold">Architecture Tier</th>
                      <th className="text-left py-4 px-8 font-bold">Deploy Status</th>
                      <th className="text-left py-4 px-8 font-bold">Network Cycle</th>
                      <th className="text-left py-4 px-8 font-bold">Cycle Termination</th>
                      <th className="text-right py-4 px-8 font-bold">Commands</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {subscriptions.map((sub) => (
                      <tr key={sub.id || sub._id} className="hover:bg-slate-50/50 transition-colors group">
                        <td className="py-5 px-8">
                          <div className="flex items-center gap-4">
                            <div className="h-9 w-9 bg-blue-600 flex items-center justify-center text-[11px] font-bold text-white rounded-none shadow-sm group-hover:scale-110 transition-transform">
                              {(sub.client_id?.name || '?').substring(0, 2).toUpperCase()}
                            </div>
                            <span className="text-xs font-bold text-slate-900 uppercase tracking-tight">{sub.client_id?.name || '-'}</span>
                          </div>
                        </td>
                        <td className="py-5 px-8">
                          <span className="text-[9px] font-bold bg-slate-50 text-slate-600 px-2 py-0.5 border border-slate-100 uppercase tracking-widest">
                            {sub.plan_id?.name || sub.plan_id?.code || '-'}
                          </span>
                        </td>
                        <td className="py-5 px-8">
                          <span className={`text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-none border ${sub.status === 'active' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                            sub.status === 'trial' ? 'bg-blue-50 text-blue-700 border-blue-100' :
                              'bg-slate-50 text-slate-500 border-slate-100'
                            }`}>
                            {sub.status || '-'}
                          </span>
                        </td>
                        <td className="py-5 px-8 text-[10px] font-bold text-slate-500 uppercase tracking-widest">{sub.billing_cycle || '-'}</td>
                        <td className="py-5 px-8 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                          {sub.current_period_end ? new Date(sub.current_period_end).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '-'}
                        </td>
                        <td className="py-5 px-8 text-right">
                          {sub.status === 'active' || sub.status === 'trial' ? (
                            <button
                              onClick={() => cancelSubscription(sub)}
                              className="px-4 py-2 bg-rose-50 border border-rose-100 text-rose-600 hover:bg-rose-600 hover:text-white rounded-none text-[9px] font-bold uppercase tracking-widest transition-all active:scale-95"
                            >
                              Terminate
                            </button>
                          ) : (
                            <span className="text-[9px] font-bold text-slate-300 uppercase tracking-widest">INACTIVE</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}


