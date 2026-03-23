import React, { useState, useEffect } from "react";
import Layout from "../../components/Layout";
import FacebookConnectionManager from "../../components/leads/FacebookConnectionManager";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "../../components/ui/Dialog";
import { Input } from "../../components/ui/Input";
import { Label } from "../../components/ui/Label";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "../../components/ui/Select";
import {
    BoltIcon,
    PlusIcon,
    LinkIcon,
    ExclamationCircleIcon,
    SparklesIcon,
    FunnelIcon,
    AdjustmentsHorizontalIcon,
    ShareIcon,
    ArrowRightIcon,
    ChevronDownIcon,
    CircleStackIcon
} from "@heroicons/react/24/outline";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { leadsAPI } from "../../utils/api";

export default function LeadManagerPage() {
    const [addModalOpen, setAddModalOpen] = useState(false);
    const [sources, setSources] = useState([]);
    const [stats, setStats] = useState(null);
    const [loadingStats, setLoadingStats] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await leadsAPI.getStats();
                if (response.data.success) {
                    setStats(response.data.data.metrics);
                }
            } catch (error) {
                console.error("Failed to fetch leads stats:", error);
            } finally {
                setLoadingStats(false);
            }
        };

        fetchStats();
        const interval = setInterval(fetchStats, 5000); // Real-time polling
        return () => clearInterval(interval);
    }, []);

    const handleCreateSource = () => {
        toast.success("Integration created! (Mock)");
        setAddModalOpen(false);
        setSources([...sources, { id: Date.now(), name: "New Source", type: "custom", active: true }]);
    };

    const calculateGrowth = (today, yesterday) => {
        if (!yesterday || yesterday === 0) return today > 0 ? "+100%" : "0%";
        const diff = ((today - yesterday) / yesterday) * 100;
        return `${diff > 0 ? '+' : ''}${diff.toFixed(1)}%`;
    };

    const statCards = [
        {
            label: 'Today Total',
            value: stats?.today_total ?? '0',
            sub: `${calculateGrowth(stats?.today_total, stats?.yesterday_total)} from yesterday`,
            icon: BoltIcon,
            color: 'text-orange-500'
        },
        {
            label: 'Active Channels',
            value: stats?.active_channels_count?.toString().padStart(2, '0') ?? '01',
            sub: stats?.active_channels_list?.join(', ') ?? 'Manual',
            icon: CircleStackIcon,
            color: 'text-primary'
        },
        {
            label: 'Conversion Rate',
            value: `${stats?.conversion_rate ?? '0'}%`,
            sub: 'Closed Leads ratio',
            icon: SparklesIcon,
            color: 'text-emerald-500'
        },
        {
            label: 'Processing Lag',
            value: stats?.processing_lag ?? '< 1s',
            sub: 'Real-time sync active',
            icon: BoltIcon,
            color: 'text-blue-500'
        },
    ];

    return (
        <Layout>
            <div className="relative min-h-screen bg-slate-50 text-slate-900 overflow-hidden">
                <div className="relative z-10 p-6 md:p-8 space-y-8 max-w-[1400px] mx-auto pb-32">
                    {/* Header Section */}
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                        <motion.div
                            initial={{ x: -20, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ duration: 0.4, ease: "easeOut" }}
                            className="space-y-3 text-left"
                        >
                            <div className="flex items-center gap-3">
                                <div className="px-3 py-1 bg-white border border-slate-200 rounded-sm shadow-sm">
                                    <span className="text-xs font-semibold text-primary">Intelligence Gateway</span>
                                </div>
                            </div>
                            <h1 className="text-3xl font-semibold text-slate-900 flex items-center gap-3">
                                Integration Hub
                                <SparklesIcon className="w-6 h-6 text-primary" />
                            </h1>
                            <p className="text-slate-500 text-sm max-w-2xl font-medium">
                                Architect your lead intake ecosystem. Seamlessly synchronize Meta telemetry, webhooks, and third-party data streams in real-time.
                            </p>
                        </motion.div>

                        <motion.div
                            initial={{ x: 20, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ duration: 0.4, ease: "easeOut" }}
                            className="flex items-center gap-3"
                        >
                            <Button
                                variant="outline"
                                className="bg-white border-slate-200 hover:bg-slate-50 h-9 px-4 rounded-sm text-sm font-medium shadow-sm transition-colors text-slate-700"
                            >
                                <AdjustmentsHorizontalIcon className="w-4 h-4 mr-2" /> Config
                            </Button>
                            <Button
                                onClick={() => setAddModalOpen(true)}
                                className="bg-primary hover:bg-blue-600 text-white shadow-sm h-9 px-4 text-sm font-medium rounded-sm transition-colors flex items-center"
                            >
                                <PlusIcon className="w-4 h-4 mr-2" /> New Source
                            </Button>
                        </motion.div>
                    </div>

                    {/* Stats Summary */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {statCards.map((stat, i) => (
                            <motion.div
                                key={stat.label}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.05 + 0.1 }}
                                className="h-full"
                            >
                                <Card className="bg-white border border-slate-200 rounded-sm shadow-sm hover:border-slate-300 transition-colors h-full">
                                    <CardContent className="p-6 flex items-center gap-4">
                                        <div className={`w-12 h-12 rounded-sm bg-slate-50 flex items-center justify-center ${stat.color} border border-slate-200 shrink-0`}>
                                            <stat.icon className="w-6 h-6" />
                                        </div>
                                        <div className="text-left">
                                            <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">{stat.label}</p>
                                            <div className="text-2xl font-semibold text-slate-900">
                                                {loadingStats ? (
                                                    <div className="h-8 w-16 bg-slate-100 animate-pulse rounded-sm mt-1" />
                                                ) : stat.value}
                                            </div>
                                            <p className="text-xs text-slate-500 font-medium mt-1 flex items-center gap-1.5">
                                                <BoltIcon className="w-3.5 h-3.5 text-primary opacity-60" />
                                                {stat.sub}
                                            </p>
                                        </div>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        ))}
                    </div>

                    {/* Facebook Integration Component */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.7, duration: 0.8 }}
                        className="shadow-sm border border-slate-200 rounded-sm overflow-hidden"
                    >
                        <FacebookConnectionManager />
                    </motion.div>

                    {/* Other Integrations Header */}
                    <div className="flex items-center justify-between pt-8">
                        <motion.div
                            initial={{ opacity: 0, x: -10 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            className="flex items-center gap-4 text-left"
                        >
                            <div className="w-12 h-12 rounded-sm bg-blue-50 flex items-center justify-center border border-blue-100 shadow-sm shrink-0">
                                <CircleStackIcon className="w-6 h-6 text-primary" />
                            </div>
                            <div>
                                <h2 className="text-xl font-semibold text-slate-900 mb-1">Satellite Sources</h2>
                                <p className="text-slate-500 text-sm font-medium">Custom Endpoints & Hybrid Webhooks</p>
                            </div>
                        </motion.div>
                    </div>

                    {/* Sources List */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-10">
                        {sources.length === 0 ? (
                            <motion.div
                                whileHover={{ scale: 1.01 }}
                                className="col-span-full"
                            >
                                <Card
                                    onClick={() => setAddModalOpen(true)}
                                    className="border-dashed border-2 border-slate-200 bg-white py-20 text-center cursor-pointer group hover:border-slate-300 hover:bg-slate-50 transition-colors rounded-sm shadow-sm flex flex-col items-center justify-center"
                                >
                                    <div className="w-16 h-16 bg-slate-50 rounded-sm flex items-center justify-center mb-6 border border-slate-200 group-hover:bg-white shadow-sm transition-colors">
                                        <LinkIcon className="w-8 h-8 text-slate-400 group-hover:text-primary transition-colors" />
                                    </div>
                                    <h4 className="text-slate-900 font-semibold text-xl mb-2">Establish Inbound Frequency</h4>
                                    <p className="text-slate-500 text-sm font-medium max-w-md mx-auto px-6">
                                        Deploy high-security endpoints manually or utilize the Zapier Bridge for cross-platform intelligence relay.
                                    </p>
                                </Card>
                            </motion.div>
                        ) : (
                            sources.map((s, idx) => (
                                <motion.div
                                    key={s.id}
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    whileInView={{ opacity: 1, scale: 1 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: idx * 0.05 }}
                                    className="h-full"
                                >
                                    <Card className="bg-white border border-slate-200 hover:border-slate-300 transition-colors rounded-sm shadow-sm h-full flex flex-col">
                                        <CardHeader className="pb-4 pt-6 px-6">
                                            <div className="flex items-center justify-between">
                                                <CardTitle className="text-lg font-semibold text-slate-900">{s.name}</CardTitle>
                                                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                                            </div>
                                        </CardHeader>
                                        <CardContent className="px-6 pb-6 flex-1 flex flex-col">
                                            <div className="flex text-left mb-6">
                                                <div className="inline-flex px-2.5 py-1 rounded-sm bg-blue-50 border border-blue-100 text-primary text-[10px] font-semibold uppercase tracking-wider">
                                                    {s.type}
                                                </div>
                                            </div>
                                            <div className="space-y-3 flex-1">
                                                <div className="flex items-center justify-between text-sm font-medium">
                                                    <span className="text-slate-500">Stream Status</span>
                                                    <span className="text-emerald-600 font-semibold">Active Sync</span>
                                                </div>
                                                <div className="flex items-center justify-between text-sm font-medium">
                                                    <span className="text-slate-500">Latest Pulse</span>
                                                    <span className="text-slate-900">Captured Now</span>
                                                </div>
                                            </div>
                                            <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-between gap-4">
                                                <Button variant="outline" size="sm" className="flex-1 h-9 bg-white border-slate-200 hover:bg-slate-50 text-slate-700 rounded-sm text-sm font-medium shadow-sm transition-colors">
                                                    Access Logs
                                                </Button>
                                                <Button variant="outline" size="sm" className="h-9 w-9 bg-white border-slate-200 hover:bg-slate-50 text-slate-700 rounded-sm flex items-center justify-center shadow-sm transition-colors shrink-0">
                                                    <AdjustmentsHorizontalIcon className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </motion.div>
                            ))
                        )}
                    </div>

                    {/* Create Modal */}
                    <Dialog open={addModalOpen} onOpenChange={setAddModalOpen}>
                        <DialogContent className="p-0 overflow-hidden rounded-sm max-w-md shadow-lg border border-slate-200 bg-white">
                            <div className="p-6 space-y-6">
                                <DialogHeader>
                                    <DialogTitle className="text-xl font-semibold text-slate-900">Tunnel Config</DialogTitle>
                                    <p className="text-slate-500 font-medium text-sm mt-1">Designate your inbound intelligence relay</p>
                                </DialogHeader>
                                <div className="space-y-4 text-left">
                                    <div className="space-y-2">
                                        <Label className="text-slate-700 font-semibold text-xs">Identity Designation</Label>
                                        <Input
                                            placeholder="e.g. Core Alpha"
                                            className="bg-white border-slate-300 focus:border-primary focus:ring-1 focus:ring-primary h-10 rounded-sm text-sm px-3 text-slate-900 placeholder:text-slate-400 shadow-sm transition-colors"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-slate-700 font-semibold text-xs">Relay Protocol</Label>
                                        <Select onValueChange={() => { }}>
                                            <SelectTrigger className="bg-white border-slate-300 h-10 rounded-sm px-3 text-sm text-slate-900 shadow-sm outline-none focus:ring-1 focus:ring-primary focus:border-primary">
                                                <SelectValue placeholder="Select Protocol" />
                                            </SelectTrigger>
                                            <SelectContent className="bg-white border-slate-200 text-slate-900 rounded-sm shadow-md mt-1">
                                                <SelectItem value="webhook" className="text-sm font-medium cursor-pointer">Webhook (REST Relay)</SelectItem>
                                                <SelectItem value="zapier" className="text-sm font-medium cursor-pointer">Zapier Bridge</SelectItem>
                                                <SelectItem value="pabbly" className="text-sm font-medium cursor-pointer">Pabbly Hub</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                                <DialogFooter className="flex-col sm:flex-row gap-3 pt-2">
                                    <Button variant="ghost" onClick={() => setAddModalOpen(false)} className="h-9 px-4 rounded-sm text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors flex-1">Cancel</Button>
                                    <Button onClick={handleCreateSource} className="h-9 px-6 bg-primary hover:bg-blue-600 text-white rounded-sm font-medium text-sm shadow-sm transition-colors flex-1">Initialize</Button>
                                </DialogFooter>
                            </div>
                        </DialogContent>
                    </Dialog>

                </div>
            </div>
        </Layout>
    );
}
