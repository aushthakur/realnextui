import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Layout from "../../components/Layout";
import { useAuth } from "../../contexts/AuthContext";
import { leadsAPI, internalLeadsAPI } from "../../utils/api";
import { Card, CardHeader, CardTitle, CardContent } from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Textarea } from "../../components/ui/Textarea";
import { Tabs, TabsList, TabsTrigger } from "../../components/ui/Tabs";
import { Label } from "../../components/ui/Label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "../../components/ui/Dialog";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "../../components/ui/Select";
import {
    UserIcon,
    PhoneIcon,
    EnvelopeIcon,
    MapPinIcon,
    CalendarIcon,
    ChatBubbleOvalLeftEllipsisIcon,
    StarIcon,
    CheckIcon,
    LockClosedIcon,
    EyeIcon,
    DocumentTextIcon,
    ArrowTrendingUpIcon,
    SparklesIcon,
    UserPlusIcon,
    TrashIcon,
    MagnifyingGlassIcon,
    ArrowRightIcon
} from "@heroicons/react/24/outline";
import { motion } from "framer-motion";
import toast from "react-hot-toast";

const statusColors = {
    new: "bg-blue-50 text-blue-600 border-blue-100",
    assigned: "bg-indigo-50 text-indigo-600 border-indigo-100",
    interested: "bg-purple-50 text-purple-600 border-purple-100",
    contacted: "bg-amber-50 text-amber-600 border-amber-100",
    qualified: "bg-orange-50 text-orange-600 border-orange-100",
    won: "bg-emerald-50 text-emerald-600 border-emerald-100",
    lost: "bg-rose-50 text-rose-600 border-rose-100"
};

const formatDateSafe = (dateString) => {
    if (!dateString) return 'N/A';
    try {
        return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } catch (e) {
        return dateString;
    }
}

export default function LeadsPage() {
    const { user, loading: authLoading } = useAuth();
    const [filterStatus, setFilterStatus] = useState('all');
    const [selectedLead, setSelectedLead] = useState(null);
    const [detailsOpen, setDetailsOpen] = useState(false);
    const [updateData, setUpdateData] = useState({});
    const queryClient = useQueryClient();

    // Fetch External WA Leads
    const { data: externalLeads = [], isLoading: isLoadingExternal } = useQuery({
        queryKey: ['external-leads', user?.id],
        queryFn: async () => {
            if (!user) return [];
            const res = await leadsAPI.getLeads({ limit: 100 });
            return (res.data.contacts || res.data || []).map(lead => ({
                ...lead,
                _source: 'whatsapp'
            }));
        },
        enabled: !!user,
    });

    // Fetch Internal Meta/Manual Leads
    const { data: internalLeads = [], isLoading: isLoadingInternal } = useQuery({
        queryKey: ['internal-leads', user?.id],
        queryFn: async () => {
            if (!user) return [];
            const res = await internalLeadsAPI.getLeads({ limit: 100 });
            return (res.data.data || []).map(lead => ({
                ...lead,
                _source: lead.source || 'manual'
            }));
        },
        enabled: !!user,
    });

    // Merge both lead sources
    const leads = [...externalLeads, ...internalLeads];
    const isLoading = isLoadingExternal || isLoadingInternal;

    // Filter Logic
    const filteredLeads = filterStatus === 'all'
        ? leads
        : leads.filter(l => l.status === filterStatus);

    // Mock Stats
    const stats = {
        total: leads.length,
        new: leads.filter(l => l.status === 'new').length,
        contacted: leads.filter(l => l.status === 'contacted').length,
        qualified: leads.filter(l => l.status === 'qualified').length,
        won: leads.filter(l => l.status === 'won').length,
    };

    // Update Status Mutation
    const updateMutation = useMutation({
        mutationFn: (data) => leadsAPI.updateLead(selectedLead.id || selectedLead._id, data),
        onSuccess: () => {
            toast.success("Lead updated successfully");
            setDetailsOpen(false);
            queryClient.invalidateQueries(['leads']);
        },
        onError: () => toast.error("Failed to update lead")
    });

    const handleUpdateStatus = () => {
        updateMutation.mutate(updateData);
    };

    if (authLoading) return <div className="p-8 text-center">Loading...</div>;

    return (
        <Layout>
            <div className="min-h-screen bg-slate-50 text-slate-900 p-6 md:p-10 space-y-10 selection:bg-blue-100">

                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex flex-col text-left">
                        <div className="flex items-center gap-2 mb-1">
                            <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                            <span className="text-xs font-medium text-primary">Archive Node</span>
                        </div>
                        <h2 className="text-2xl md:text-3xl font-semibold text-slate-900 leading-none">
                            My Leads
                        </h2>
                        <p className="text-slate-500 text-sm mt-1">Personal Prospect Intelligence</p>
                    </div>

                    <div className="flex items-center gap-4 bg-white border border-slate-200 rounded-sm p-4 shadow-sm">
                        <div className="h-10 w-10 rounded-sm bg-blue-50 border border-blue-100 flex items-center justify-center text-primary">
                            <SparklesIcon className="h-5 w-5" />
                        </div>
                        <div className="pr-2">
                            <p className="text-xs font-medium text-slate-500 mb-0.5">Global Status</p>
                            <p className="text-sm font-semibold text-slate-900">System Ready</p>
                        </div>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
                    {[
                        { label: 'Total Leads', value: stats.total, icon: DocumentTextIcon, color: 'primary' },
                        { label: 'New Node', value: stats.new, icon: UserIcon, color: 'blue-500' },
                        { label: 'Contacted', value: stats.contacted, icon: PhoneIcon, color: 'amber-500' },
                        { label: 'Qualified', value: stats.qualified, icon: StarIcon, color: 'orange-500' },
                        { label: 'Converted', value: stats.won, icon: CheckIcon, color: 'emerald-500' },
                    ].map((stat, i) => (
                        <Card key={i} className="bg-white border-slate-200 shadow-sm rounded-sm hover:shadow-md transition-shadow">
                            <CardContent className="p-6">
                                <div className={`w-10 h-10 rounded-sm bg-${stat.color === 'primary' ? 'blue' : stat.color.split('-')[0]}-50 border border-${stat.color === 'primary' ? 'blue' : stat.color.split('-')[0]}-100 flex items-center justify-center mb-4`}>
                                    <stat.icon className={`w-5 h-5 text-${stat.color}`} />
                                </div>
                                <p className="text-xs font-medium text-slate-500 mb-1">{stat.label}</p>
                                <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* Filters */}
                <div className="flex items-center gap-4 bg-white border border-slate-200 rounded-sm p-1.5 shadow-sm overflow-x-auto scrollbar-hide">
                    <Tabs value={filterStatus} onValueChange={setFilterStatus} className="w-full">
                        <TabsList className="bg-slate-50 w-full h-auto p-1 rounded-sm gap-1">
                            {['all', 'new', 'contacted', 'qualified', 'won', 'lost'].map(status => (
                                <TabsTrigger key={status} value={status} className="flex-1 capitalize py-2 rounded-sm text-sm font-medium data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm transition-all border border-transparent data-[state=active]:border-slate-200">
                                    {status}
                                </TabsTrigger>
                            ))}
                        </TabsList>
                    </Tabs>
                </div>

                {/* Leads List */}
                {isLoading ? (
                    <div className="text-center py-20">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500 mx-auto mb-4"></div>
                        <p className="text-gray-400">Loading prospects...</p>
                    </div>
                ) : filteredLeads.length === 0 ? (
                    <Card className="bg-white border-slate-200 p-20 text-center rounded-sm shadow-sm">
                        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6 border border-slate-200">
                            <UserIcon className="w-8 h-8 text-slate-400" />
                        </div>
                        <p className="text-lg font-semibold text-slate-900 mb-1">Zero Nodes Detected</p>
                        <p className="text-sm font-medium text-slate-500">Adjust filters to reveal archived intelligence</p>
                    </Card>
                ) : (
                    <div className="grid gap-8 pb-20">
                        {filteredLeads.map((lead, index) => (
                            <motion.div
                                key={lead.id || lead._id}
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: index * 0.05 }}
                            >
                                <Card className="bg-white border border-slate-200 rounded-sm shadow-sm hover:border-slate-300 transition-colors group overflow-hidden relative">
                                    <div className="p-6 relative z-10">
                                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                                            <div className="flex items-start gap-6">
                                                <div className="w-16 h-16 bg-slate-50 border border-slate-200 rounded-sm flex items-center justify-center text-xl font-semibold text-slate-700 shrink-0">
                                                    {lead.name?.charAt(0) || lead.first_name?.charAt(0) || '?'}
                                                </div>
                                                <div className="py-1">
                                                    <div className="flex flex-wrap items-center gap-3 mb-2">
                                                        <h3 className="text-lg font-semibold text-slate-900 group-hover:text-primary transition-colors">{lead.name || lead.first_name || 'Anonymous Node'}</h3>
                                                        <div className="flex items-center gap-2">
                                                            <div className={`px-2.5 py-1 rounded-full border text-xs font-medium ${statusColors[lead.status] || statusColors.new}`}>
                                                                {lead.status || 'system_new'}
                                                            </div>
                                                            {lead._source && (
                                                                <div className={`px-2.5 py-1 rounded-full border text-xs font-medium ${lead._source === 'Facebook Ads' || lead._source === 'manual'
                                                                    ? 'bg-slate-50 text-slate-600 border-slate-200'
                                                                    : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                                    }`}>
                                                                    {lead._source === 'Facebook Ads' ? '📘 Meta API' :
                                                                        lead._source === 'manual' ? '✍️ Manual' :
                                                                            '💬 WhatsApp Node'}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-slate-500">
                                                        <div className="flex items-center gap-1.5 px-2 py-1 bg-slate-50 border border-slate-200 rounded-sm">
                                                            <CalendarIcon className="w-4 h-4 text-slate-400" />
                                                            {formatDateSafe(lead.created_at || lead.created_date)}
                                                        </div>
                                                        {lead.location && (
                                                            <div className="flex items-center gap-1.5 px-2 py-1 bg-slate-50 border border-slate-200 rounded-sm">
                                                                <MapPinIcon className="w-4 h-4 text-slate-400" />
                                                                <span className="truncate max-w-[150px]">{lead.location}</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-4 shrink-0">
                                                <div className="flex items-center gap-3 px-4 py-2 border border-slate-200 rounded-sm bg-slate-50">
                                                    <PhoneIcon className="w-4 h-4 text-slate-500" />
                                                    <span className="text-sm font-semibold text-slate-900">{lead.phone}</span>
                                                </div>
                                                {lead.email && (
                                                    <div className="flex items-center gap-3 px-4 py-2 border border-slate-200 rounded-sm bg-slate-50">
                                                        <EnvelopeIcon className="w-4 h-4 text-slate-500" />
                                                        <span className="text-sm font-semibold text-slate-900 truncate max-w-[200px]">{lead.email}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <div className="mt-6 flex flex-wrap gap-3 pt-6 border-t border-slate-200">
                                            <Button
                                                className="h-9 bg-primary hover:bg-blue-600 text-white rounded-sm text-sm font-medium px-6"
                                                onClick={() => {
                                                    setSelectedLead(lead);
                                                    setUpdateData({
                                                        status: lead.status || 'new',
                                                        notes: lead.notes || (lead.custom_fields && lead.custom_fields.notes) || ''
                                                    });
                                                    setDetailsOpen(true);
                                                }}
                                            >
                                                Sync Status Node
                                            </Button>
                                            <Button variant="outline" className="h-9 border-slate-300 hover:bg-slate-50 text-slate-700 font-medium text-sm rounded-sm px-4" asChild>
                                                <a href={`tel:${lead.phone}`}>
                                                    <PhoneIcon className="w-4 h-4 mr-2 text-slate-500" /> Voice Link
                                                </a>
                                            </Button>
                                            <Button variant="outline" className="h-9 border-emerald-200 hover:bg-emerald-50 text-emerald-700 font-medium text-sm rounded-sm px-4" asChild>
                                                <a href={`https://wa.me/${lead.phone?.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer">
                                                    <ChatBubbleOvalLeftEllipsisIcon className="w-4 h-4 mr-2" /> WhatsApp Node
                                                </a>
                                            </Button>
                                        </div>
                                    </div>
                                </Card>
                            </motion.div>
                        ))}
                    </div>
                )}

                {/* Edit Modal */}
                <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
                    <DialogContent className="bg-white border-slate-200 rounded-sm shadow-lg p-6 max-w-xl">
                        <DialogHeader>
                            <DialogTitle className="text-xl font-semibold text-slate-900 mb-1 text-left">Sync Mode: {selectedLead?.name || selectedLead?.first_name}</DialogTitle>
                            <p className="text-sm font-medium text-slate-500 text-left">Update node status and intelligence notes</p>
                        </DialogHeader>
                        <div className="space-y-6 py-6">
                            <div className="space-y-2">
                                <Label className="text-sm font-semibold text-slate-700">Calibration Status</Label>
                                <Select
                                    value={updateData.status}
                                    onValueChange={(val) => setUpdateData({ ...updateData, status: val })}
                                >
                                    <SelectTrigger className="h-10 bg-white border-slate-200 rounded-sm text-slate-900 font-medium px-3 shadow-sm">
                                        <SelectValue placeholder="Select status calibration" />
                                    </SelectTrigger>
                                    <SelectContent className="bg-white border-slate-200 rounded-sm shadow-lg">
                                        <SelectItem value="new" className="text-sm py-2">New Node</SelectItem>
                                        <SelectItem value="contacted" className="text-sm py-2">Contact Linked</SelectItem>
                                        <SelectItem value="qualified" className="text-sm py-2">Qualified Axis</SelectItem>
                                        <SelectItem value="won" className="text-sm py-2">Conversion Won</SelectItem>
                                        <SelectItem value="lost" className="text-sm py-2">Archive Lost</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label className="text-sm font-semibold text-slate-700">Intelligence Logs (Notes)</Label>
                                <Textarea
                                    value={updateData.notes}
                                    onChange={(e) => setUpdateData({ ...updateData, notes: e.target.value })}
                                    placeholder="Enter strategic observations..."
                                    className="bg-white border-slate-200 rounded-sm p-3 text-slate-900 font-medium min-h-[120px] focus:ring-1 focus:ring-primary shadow-sm"
                                />
                            </div>
                        </div>
                        <DialogFooter className="gap-2">
                            <Button variant="outline" onClick={() => setDetailsOpen(false)} className="h-9 border-slate-300 rounded-sm text-sm font-medium text-slate-700 hover:bg-slate-50 px-4">Abort</Button>
                            <Button onClick={handleUpdateStatus} className="h-9 bg-primary hover:bg-blue-600 rounded-sm text-sm font-medium text-white px-6">Deploy Sync</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        </Layout>
    );
}
