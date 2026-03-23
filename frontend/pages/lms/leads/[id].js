import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Layout from '../../../components/Layout';
import { useAuth } from '../../../contexts/AuthContext';
import { leadsAPI, teamAPI } from '../../../utils/api';
import toast from 'react-hot-toast';
import {
    ArrowLeftIcon,
    PencilIcon,
    TrashIcon,
    PhoneIcon,
    EnvelopeIcon,
    MapPinIcon,
    CurrencyRupeeIcon,
    CalendarIcon,
    UserCircleIcon,
    TagIcon,
    BuildingOfficeIcon,
    ShieldCheckIcon,
    PaperAirplaneIcon,
    XMarkIcon
} from '@heroicons/react/24/outline';
import { Button } from '../../../components/ui/Button';

export default function LeadDetail() {
    const router = useRouter();
    const { id } = router.query;

    const handleBackNavigation = () => {
        if (typeof window !== 'undefined' && window.history.length > 1) {
            router.back();
        } else {
            // fallback in case the user landed directly on this page
            router.push('/lms/lead-center');
        }
    };
    const { user, loading: authLoading } = useAuth();
    const [lead, setLead] = useState(null);
    const [team, setTeam] = useState([]);
    const [loading, setLoading] = useState(true);
    const [noteContent, setNoteContent] = useState('');
    const [showQuickUpdate, setShowQuickUpdate] = useState(false);
    const [updating, setUpdating] = useState(false);
    const [quickUpdateForm, setQuickUpdateForm] = useState({
        stage: '',
        status: '',
        assigned_to: '',
        source: '',
        form_name: '',
        campaign_name: ''
    });

    const stageStatusMapping = {
        'Screening': ['Uncontacted', 'Not Interested', 'Not Responding', 'Dead'],
        'Sourcing': ['Hot', 'Warm', 'Cold', 'Lost'],
        'Walk-in': ['Hot', 'Warm', 'Cold', 'Lost'],
        'Closure': ['Hot', 'Warm', 'Cold', 'Lost']
    };

    const sourceOptions = ['manual', 'csv', 'meta', 'api', 'website', 'referral', 'facebook', 'instagram', 'import'];

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/login');
        } else if (user && id) {
            fetchLead();
            fetchTeam();
        }
    }, [user, authLoading, id]);

    const fetchLead = async () => {
        try {
            const response = await leadsAPI.getLead(id);
            const leadData = response.data.data;
            setLead(leadData);
            setQuickUpdateForm({
                stage: leadData.stage || 'Screening',
                status: leadData.status || 'Uncontacted',
                assigned_to: leadData.assigned_to?._id || leadData.assigned_to || '',
                source: leadData.source || 'manual',
                form_name: leadData.form_name || '',
                campaign_name: leadData.campaign_name || ''
            });
        } catch (error) {
            console.error('Failed to fetch lead:', error);
            toast.error('Failed to load lead details');
        } finally {
            setLoading(false);
        }
    };

    const fetchTeam = async () => {
        try {
            const response = await teamAPI.getTeam();
            setTeam(response.data.data || []);
        } catch (error) {
            console.error('Failed to fetch team:', error);
        }
    };

    const handleDelete = async () => {
        if (!confirm(`Are you sure you want to delete the lead "${lead.name || lead.phone}"?`)) {
            return;
        }

        try {
            await leadsAPI.deleteLead(id);
            toast.success('Lead deleted successfully');
            router.push('/lms/leads');
        } catch (error) {
            console.error('Failed to delete lead:', error);
            toast.error('Failed to delete lead');
        }
    };

    const handleAddNote = async () => {
        if (!noteContent.trim()) return;
        try {
            await leadsAPI.addNote(id, noteContent);
            toast.success('Note added');
            setNoteContent('');
            fetchLead();
        } catch (error) {
            console.error('Failed to add note:', error);
            toast.error('Failed to add note');
        }
    };

    const handleQuickUpdate = async () => {
        setUpdating(true);
        try {
            // If user_id is changed, use assignLead, else updateLead
            if (quickUpdateForm.assigned_to !== (lead.assigned_to?._id || lead.assigned_to)) {
                await leadsAPI.assignLead(id, { user_id: quickUpdateForm.assigned_to || null });
            }

            // Update other fields
            await leadsAPI.updateLead(id, {
                stage: quickUpdateForm.stage,
                status: quickUpdateForm.status,
                source: quickUpdateForm.source,
                form_name: quickUpdateForm.form_name,
                campaign_name: quickUpdateForm.campaign_name
            });

            toast.success('Lead updated successfully');
            setShowQuickUpdate(false);
            fetchLead();
        } catch (error) {
            console.error('Failed to update lead:', error);
            toast.error('Failed to update lead');
        } finally {
            setUpdating(false);
        }
    };

    if (authLoading || loading) {
        return (
            <Layout>
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
                </div>
            </Layout>
        );
    }

    if (!lead) {
        return (
            <Layout>
                <div className="text-center py-16">
                    <h2 className="text-2xl font-bold text-white">Lead Not Found</h2>
                    <p className="mt-2 text-gray-400">The lead you are looking for does not exist or has been deleted.</p>
                    <Link href="/lms/leads" className="mt-6 inline-flex items-center text-primary hover:text-primary/80">
                        <ArrowLeftIcon className="h-4 w-4 mr-2" />
                        Back to Leads
                    </Link>
                </div>
            </Layout>
        );
    }

    const getStatusColor = (status) => {
        const colors = {
            'Uncontacted': 'bg-blue-50 text-blue-600 border-blue-100',
            'Not Interested': 'bg-red-50 text-red-600 border-red-100',
            'Not Responding': 'bg-amber-50 text-amber-600 border-amber-100',
            'Dead': 'bg-slate-50 text-slate-600 border-slate-100',
            'Hot': 'bg-rose-50 text-rose-600 border-rose-100',
            'Warm': 'bg-orange-50 text-orange-600 border-orange-100',
            'Cold': 'bg-blue-50 text-blue-600 border-blue-100',
            'Lost': 'bg-slate-50 text-slate-600 border-slate-100'
        };
        return colors[status] || 'bg-slate-50 text-slate-600 border-slate-100';
    };

    const getStageColor = (stage) => {
        const colors = {
            'Screening': 'bg-indigo-50 text-indigo-600 border-indigo-100',
            'Sourcing': 'bg-purple-50 text-purple-600 border-purple-100',
            'Walk-in': 'bg-pink-50 text-pink-600 border-pink-100',
            'Closure': 'bg-emerald-50 text-emerald-600 border-emerald-100'
        };
        return colors[stage] || 'bg-slate-50 text-slate-600 border-slate-100';
    };

    return (
        <Layout>
            <div className="relative min-h-screen bg-slate-50 text-slate-900 overflow-hidden py-10 animate-fade-in content-container">
                <div className="relative z-10 space-y-10 px-6 md:px-10 lg:px-20 mx-auto pb-24">
                    {/* Navigation and Actions */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                        <button
                            onClick={handleBackNavigation}
                            className="group flex items-center gap-2 px-3 py-1.5 rounded-sm bg-white border border-slate-200 hover:bg-slate-50 transition-colors shadow-sm self-start"
                        >
                            <ArrowLeftIcon className="h-4 w-4 text-slate-500" />
                            <span className="text-sm font-medium text-slate-600">Back to Leads</span>
                        </button>
                        <div className="flex flex-wrap items-center gap-3">
                            <Button
                                onClick={() => setShowQuickUpdate(true)}
                                className="bg-primary hover:bg-blue-600 text-white h-9 px-4 text-sm font-medium rounded-sm shadow-sm border-0"
                            >
                                <PaperAirplaneIcon className="h-4 w-4 mr-2" />
                                Quick Update
                            </Button>
                            <Button
                                onClick={() => router.push(`/lms/leads/${id}/edit`)}
                                variant="outline"
                                className="bg-white border-slate-200 hover:bg-slate-50 text-slate-900 h-9 px-4 text-sm font-medium rounded-sm shadow-sm"
                            >
                                <PencilIcon className="h-4 w-4 mr-2 text-slate-500" />
                                Edit Profile
                            </Button>
                            <Button
                                onClick={handleDelete}
                                variant="outline"
                                className="bg-white border-slate-200 hover:bg-red-50 hover:text-red-600 hover:border-red-200 text-slate-600 h-9 px-4 text-sm font-medium rounded-sm shadow-sm"
                            >
                                <TrashIcon className="h-4 w-4 mr-2" />
                                Delete
                            </Button>
                        </div>
                    </div>

                    {/* Lead Profile Header */}
                    <div className="bg-white border border-slate-200 rounded-sm overflow-hidden shadow-sm relative">
                        <div className="px-8 py-8 border-b border-slate-100 bg-slate-50/30">
                            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-8">
                                <div className="flex items-center">
                                    <div className="h-20 w-20 rounded-sm bg-primary flex items-center justify-center text-white text-3xl font-semibold shadow-sm">
                                        {lead.name?.charAt(0)?.toUpperCase() || '?'}
                                    </div>
                                    <div className="ml-6">
                                        <h1 className="text-2xl md:text-3xl font-semibold text-slate-900 tracking-tight">{lead.name || 'Anonymous Lead'}</h1>
                                        <div className="mt-3 flex flex-wrap items-center gap-3">
                                            <span className={`inline-flex items-center px-2.5 py-1 rounded-sm text-[11px] font-semibold border ${getStageColor(lead.stage)}`}>
                                                {lead.stage || 'Screening'}
                                            </span>
                                            <span className={`inline-flex items-center px-2.5 py-1 rounded-sm text-[11px] font-semibold border ${getStatusColor(lead.status)}`}>
                                                {lead.status || 'Uncontacted'}
                                            </span>
                                            <div className="h-1.5 w-1.5 rounded-full bg-slate-200 hidden sm:block" />
                                            <span className="text-xs text-slate-500 flex items-center font-medium">
                                                <TagIcon className="h-4 w-4 mr-1.5 text-slate-400" />
                                                Lead Score: <span className="text-slate-900 ml-1 font-semibold">{lead.lead_score || 0}</span>
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Header Info Section */}
                                <div className="flex flex-wrap gap-8 items-center bg-white p-5 rounded-sm border border-slate-200 shadow-sm">
                                    <div>
                                        <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2">Assigned To</p>
                                        <div className="flex items-center gap-2.5">
                                            <div className="h-8 w-8 rounded-sm bg-slate-50 flex items-center justify-center border border-slate-200 shadow-xs">
                                                <UserCircleIcon className="h-4 w-4 text-slate-400" />
                                            </div>
                                            <span className="text-sm font-semibold text-slate-900">
                                                {lead.assigned_to?.name || lead.assigned_to || 'Unassigned'}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="w-px h-10 bg-slate-100 hidden md:block"></div>
                                    <div>
                                        <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2">Lead Source</p>
                                        <div className="flex items-center gap-2.5">
                                            <div className="h-8 w-8 rounded-sm bg-slate-50 flex items-center justify-center border border-slate-200 shadow-xs">
                                                <TagIcon className="h-4 w-4 text-slate-400" />
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="text-sm font-semibold text-slate-900 capitalize leading-tight">
                                                    {lead.source || 'manual'}
                                                </span>
                                                {lead.form_name && (
                                                    <span className="text-[10px] text-slate-500 font-medium truncate max-w-[150px] mt-0.5">
                                                        {lead.form_name}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="px-8 py-10 grid grid-cols-1 md:grid-cols-2 gap-12">
                            {/* Contact Information */}
                            <div>
                                <h3 className="text-lg font-semibold text-slate-900 mb-6 flex items-center tracking-tight">
                                    <UserCircleIcon className="h-5 w-5 mr-2 text-slate-400" />
                                    Contact Information
                                </h3>
                                <dl className="space-y-1">
                                    <DetailRow label="Phone Number" value={lead.phone} icon={PhoneIcon} />
                                    <DetailRow label="Email Address" value={lead.email || 'Not provided'} icon={EnvelopeIcon} />
                                    <DetailRow label="Location" value={lead.location || 'Not specified'} icon={MapPinIcon} />
                                    <DetailRow label="Source" value={lead.form_name || 'Direct Entry'} icon={PaperAirplaneIcon} />
                                    <DetailRow label="Campaign" value={lead.campaign_name || 'N/A'} icon={TagIcon} />
                                </dl>
                            </div>

                            {/* Property Requirements */}
                            <div>
                                <h3 className="text-lg font-semibold text-slate-900 mb-6 flex items-center tracking-tight">
                                    <CurrencyRupeeIcon className="h-5 w-5 mr-2 text-slate-400" />
                                    Requirements
                                </h3>
                                <dl className="space-y-1">
                                    <DetailRow
                                        label="Budget Range"
                                        value={`₹${lead.budget_min?.toLocaleString() || '0'} - ₹${lead.budget_max?.toLocaleString() || 'Any'}`}
                                        icon={CurrencyRupeeIcon}
                                    />
                                    <DetailRow
                                        label="Property Type"
                                        value={lead.property_type || 'Any'}
                                        icon={BuildingOfficeIcon}
                                    />
                                    <DetailRow
                                        label="Last Contacted"
                                        value={lead.last_contact ? new Date(lead.last_contact).toLocaleString() : 'Never'}
                                        icon={CalendarIcon}
                                    />
                                </dl>

                                {/* Facebook Meta Data */}
                                {lead.metadata?.facebook_form_data && lead.metadata.facebook_form_data.length > 0 && (
                                    <div className="mt-8 pt-8 border-t border-slate-100">
                                        <h3 className="text-lg font-semibold text-slate-900 mb-6 flex items-center tracking-tight">
                                            <BuildingOfficeIcon className="h-5 w-5 mr-2 text-slate-400" />
                                            Additional Info
                                        </h3>
                                        <dl className="space-y-1">
                                            {lead.metadata.facebook_form_data.map((field, index) => (
                                                <DetailRow
                                                    key={index}
                                                    label={field.name}
                                                    value={field.values ? field.values[0] : 'N/A'}
                                                    icon={TagIcon}
                                                />
                                            ))}
                                        </dl>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Notes/Activities */}
                        <div className="px-8 py-10 border-t border-slate-100 bg-slate-50/20">
                            <h3 className="text-lg font-semibold text-slate-900 mb-8 flex items-center">
                                <PencilIcon className="h-5 w-5 mr-3 text-slate-400" />
                                Notes & Activity
                            </h3>
                            <div className="bg-white border border-slate-200 p-8 rounded-sm space-y-10 shadow-sm overflow-hidden">
                                {/* Add Note Input */}
                                <div className="flex flex-col md:flex-row gap-4 relative z-10">
                                    <textarea
                                        className="flex-1 bg-slate-50 border border-slate-200 rounded-sm px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-primary transition-all resize-none h-24 font-medium"
                                        placeholder="Add a private note or log an update..."
                                        value={noteContent}
                                        onChange={(e) => setNoteContent(e.target.value)}
                                    />
                                    <Button
                                        onClick={handleAddNote}
                                        disabled={!noteContent.trim()}
                                        className="bg-primary hover:bg-blue-600 text-white h-10 px-6 font-semibold text-sm rounded-sm shadow-sm self-end border-0"
                                    >
                                        Add Note
                                    </Button>
                                </div>

                                {/* Timeline */}
                                <div className="space-y-8 pt-8 border-t border-slate-100 relative">
                                    <div className="absolute left-6 top-12 bottom-12 w-px bg-slate-200" />
                                    {lead.activity_logs && lead.activity_logs.length > 0 ? (
                                        lead.activity_logs.slice().reverse().map((log, index) => (
                                            <div key={index} className="flex gap-4 group relative z-10 text-left">
                                                <div className="flex flex-col items-center">
                                                    <div className={`h-10 w-10 rounded-sm flex items-center justify-center border shadow-xs transition-colors ${log.type === 'note' ? 'bg-blue-50 border-blue-100 text-primary' :
                                                        log.type === 'status_change' ? 'bg-emerald-50 border-emerald-100 text-emerald-600' :
                                                            'bg-slate-50 border-slate-200 text-slate-500'
                                                        }`}>
                                                        {log.type === 'note' ? <PencilIcon className="h-4 w-4" /> :
                                                            log.type === 'status_change' ? <TagIcon className="h-4 w-4" /> :
                                                                <UserCircleIcon className="h-4 w-4" />}
                                                    </div>
                                                </div>
                                                <div className="flex-1 bg-white p-4 rounded-sm border border-slate-200 group-hover:border-slate-300 transition-colors shadow-xs">
                                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-2 gap-2">
                                                        <span className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                                                            {log.user_id?.name || 'System'}
                                                        </span>
                                                        <span className="text-[10px] font-medium text-slate-400">
                                                            {new Date(log.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                                                        </span>
                                                    </div>
                                                    <p className="text-sm font-normal text-slate-600 leading-relaxed">
                                                        {log.content}
                                                    </p>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="text-center py-16 flex flex-col items-center gap-4 bg-slate-50 rounded-sm border border-slate-200">
                                            <CalendarIcon className="h-8 w-8 text-slate-300" />
                                            <p className="text-sm font-medium text-slate-400">No activity logs found</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Quick Update Modal */}
                {showQuickUpdate && (
                    <div className="fixed inset-0 z-[100] overflow-y-auto">
                        <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:p-0">
                            <div className="fixed inset-0 transition-opacity" onClick={() => setShowQuickUpdate(false)}>
                                <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"></div>
                            </div>

                            <div className="inline-block align-bottom bg-white border border-slate-200 rounded-[2.5rem] text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-xl sm:w-full relative z-10">
                                <div className="px-8 py-8">
                                    <div className="flex items-center justify-between mb-8">
                                        <div className="text-left">
                                            <h3 className="text-xl font-semibold text-slate-900 tracking-tight">Quick Update</h3>
                                            <p className="text-slate-500 text-[10px] font-semibold uppercase tracking-wider mt-1">Pipeline Synchronization</p>
                                        </div>
                                        <button onClick={() => setShowQuickUpdate(false)} className="p-2 rounded-sm bg-slate-50 text-slate-400 hover:text-slate-900 transition-colors">
                                            <XMarkIcon className="h-5 w-5" />
                                        </button>
                                    </div>

                                    <div className="space-y-6 text-left">
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Lifecycle Stage</label>
                                                <select
                                                    value={quickUpdateForm.stage}
                                                    onChange={(e) => {
                                                        const newStage = e.target.value;
                                                        setQuickUpdateForm(prev => ({
                                                            ...prev,
                                                            stage: newStage,
                                                            status: stageStatusMapping[newStage][0]
                                                        }));
                                                    }}
                                                    className="w-full bg-white border border-slate-300 rounded-sm px-3 py-2 text-sm text-slate-900 font-medium focus:outline-none focus:border-primary transition-all appearance-none"
                                                >
                                                    {Object.keys(stageStatusMapping).map(stage => (
                                                        <option key={stage} value={stage}>{stage}</option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Status</label>
                                                <select
                                                    value={quickUpdateForm.status}
                                                    onChange={(e) => setQuickUpdateForm(prev => ({ ...prev, status: e.target.value }))}
                                                    className="w-full bg-white border border-slate-300 rounded-sm px-3 py-2 text-sm text-slate-900 font-medium focus:outline-none focus:border-primary transition-all appearance-none"
                                                >
                                                    {(stageStatusMapping[quickUpdateForm.stage] || []).map(status => (
                                                        <option key={status} value={status}>{status}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Assign To</label>
                                            <select
                                                value={quickUpdateForm.assigned_to}
                                                onChange={(e) => setQuickUpdateForm(prev => ({ ...prev, assigned_to: e.target.value }))}
                                                className="w-full bg-white border border-slate-300 rounded-sm px-3 py-2 text-sm text-slate-900 font-medium focus:outline-none focus:border-primary transition-all appearance-none"
                                            >
                                                <option value="">Unassigned</option>
                                                {team.map(member => (
                                                    <option key={member.id} value={member.id}>{member.name} ({member.email})</option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Source (Read-only)</label>
                                            <div className="w-full bg-slate-50 border border-slate-200 rounded-sm px-3 py-2 text-slate-500 font-semibold uppercase tracking-wider text-[11px] cursor-not-allowed">
                                                {quickUpdateForm.source || 'manual'}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-10 flex gap-3">
                                        <Button
                                            onClick={() => setShowQuickUpdate(false)}
                                            variant="outline"
                                            className="flex-1 h-10 bg-white border-slate-200 text-slate-600 font-semibold text-sm rounded-sm"
                                        >
                                            Cancel
                                        </Button>
                                        <Button
                                            onClick={handleQuickUpdate}
                                            disabled={updating}
                                            className="flex-1 h-10 bg-primary hover:bg-blue-600 text-white font-semibold text-sm rounded-sm shadow-sm"
                                        >
                                            {updating ? 'Updating...' : 'Save Changes'}
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
}

function DetailRow({ label, value, icon: Icon }) {
    return (
        <div className="flex items-center text-sm py-2 px-1 border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors rounded-sm group">
            <dt className="w-40 text-slate-400 font-semibold uppercase text-[9px] tracking-wider shrink-0">{label}</dt>
            <dd className="text-slate-900 font-medium flex items-center min-w-0">
                {Icon && <Icon className="h-4 w-4 mr-2.5 text-slate-400 group-hover:text-primary transition-colors shrink-0" />}
                <span className="truncate">{value}</span>
            </dd>
        </div>
    )
}
