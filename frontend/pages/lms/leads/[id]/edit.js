import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Layout from '../../../../components/Layout';
import { useAuth } from '../../../../contexts/AuthContext';
import { leadsAPI } from '../../../../utils/api';
import toast from 'react-hot-toast';
import {
    ArrowLeftIcon,
    UserIcon,
    PhoneIcon,
    EnvelopeIcon,
    BuildingOfficeIcon,
    MapPinIcon
} from '@heroicons/react/24/outline';
import { Button } from '../../../../components/ui/Button';

const stageStatusMapping = {
    'Screening': ['Uncontacted', 'Not Interested', 'Not Responding', 'Dead'],
    'Sourcing': ['Hot', 'Warm', 'Cold', 'Lost'],
    'Walk-in': ['Hot', 'Warm', 'Cold', 'Lost'],
    'Closure': ['Hot', 'Warm', 'Cold', 'Lost']
};

export default function EditLead() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const { id } = router.query;
    const [saving, setSaving] = useState(false);
    const [loading, setLoading] = useState(true);
    const [lead, setLead] = useState(null);
    const [team, setTeam] = useState([]);
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        email: '',
        stage: 'Screening',
        status: 'Uncontacted',
        source: 'manual',
        location: '',
        budget_min: '',
        budget_max: '',
        type: 'residential',
        notes: '',
        assigned_to: ''
    });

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
            setFormData({
                name: leadData.name || '',
                phone: leadData.phone || '',
                email: leadData.email || '',
                stage: leadData.stage || 'Screening',
                status: leadData.status || 'Uncontacted',
                source: leadData.source || 'manual',
                location: leadData.location || '',
                budget_min: leadData.budget_min || '',
                budget_max: leadData.budget_max || '',
                type: leadData.type || 'residential',
                notes: leadData.notes || '',
                assigned_to: leadData.assigned_to?._id || leadData.assigned_to || ''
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
            const response = await leadsAPI.api.get('/api/team');
            setTeam(response.data.data || []);
        } catch (error) {
            console.error('Failed to fetch team:', error);
        }
    };


    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);

        try {
            // Basic Frontend Validation
            if (!formData.name?.trim()) throw new Error('Full Name is required');
            if (!formData.phone?.trim()) throw new Error('Phone Number is required');

            // Email Validation
            if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
                throw new Error('Please enter a valid email address (e.g., user@example.com)');
            }

            console.log('Updating lead with data:', formData);
            await leadsAPI.updateLead(id, formData);

            toast.success('Lead updated successfully');
            router.push(`/lms/leads/${id}`);
        } catch (error) {
            console.error('Error updating lead:', error);
            const message = error.response?.data?.message || error.message || 'Failed to update lead';
            toast.error(message, { duration: 5000 });
        } finally {
            setSaving(false);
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

    return (
        <Layout>
            <div className="max-w-4xl mx-auto py-12 px-6 animate-fade-in content-container">
                <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                    <div className="flex items-center gap-3">
                        <Link href={`/lms/leads/${id}`} className="group h-9 w-9 rounded-sm bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-primary hover:border-primary/30 transition-all shadow-sm">
                            <ArrowLeftIcon className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform" />
                        </Link>
                        <div>
                            <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">Edit Lead Profile</h1>
                            <p className="text-slate-500 text-[10px] font-semibold uppercase tracking-wider mt-0.5">Lead Center Sync</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-sm overflow-hidden shadow-sm relative">
                    <form onSubmit={handleSubmit} className="p-8 md:p-10 space-y-12 relative z-10 text-left">

                        {/* Basic Info */}
                        <section>
                            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-8 flex items-center gap-3">
                                <UserIcon className="h-4 w-4 text-slate-400" />
                                Contact Information
                                <span className="h-px bg-slate-100 flex-1" />
                            </h3>
                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                                <InputField
                                    label="Full Name *"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="Enter full name"
                                    required
                                />
                                <InputField
                                    label="Phone Number *"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    placeholder="+91 00000 00000"
                                    icon={<PhoneIcon className="h-4 w-4" />}
                                    required
                                />
                                <div className="sm:col-span-2">
                                    <InputField
                                        label="Email Address"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        placeholder="john.doe@example.com"
                                        icon={<EnvelopeIcon className="h-4 w-4" />}
                                        type="email"
                                    />
                                </div>
                            </div>
                        </section>

                        {/* Requirements */}
                        <section>
                            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-8 flex items-center gap-3">
                                <BuildingOfficeIcon className="h-4 w-4 text-slate-400" />
                                Requirements
                                <span className="h-px bg-slate-100 flex-1" />
                            </h3>
                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                                <InputField
                                    label="Location Preference"
                                    name="location"
                                    value={formData.location}
                                    onChange={handleChange}
                                    placeholder="e.g. Bandra West, Mumbai"
                                    icon={<MapPinIcon className="h-4 w-4" />}
                                />
                                <div className="space-y-2">
                                    <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Property Type</label>
                                    <select
                                        name="type"
                                        value={formData.type}
                                        onChange={handleChange}
                                        className="w-full bg-white border border-slate-300 rounded-sm px-3 py-2 text-sm text-slate-900 font-medium focus:outline-none focus:border-primary transition-all appearance-none"
                                    >
                                        <option value="residential">Residential</option>
                                        <option value="commercial">Commercial</option>
                                        <option value="plot">Plot/Land</option>
                                    </select>
                                </div>
                                <InputField
                                    label="Min Budget"
                                    name="budget_min"
                                    type="number"
                                    value={formData.budget_min}
                                    onChange={handleChange}
                                    placeholder="Enter min budget"
                                    icon={<span className="text-slate-400 font-semibold">₹</span>}
                                />
                                <InputField
                                    label="Max Budget"
                                    name="budget_max"
                                    type="number"
                                    value={formData.budget_max}
                                    onChange={handleChange}
                                    placeholder="Enter max budget"
                                    icon={<span className="text-slate-400 font-semibold">₹</span>}
                                />
                            </div>
                        </section>

                        {/* Stage and Status */}
                        <section>
                            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-8 flex items-center gap-3">
                                <CheckCircleIcon className="h-4 w-4 text-slate-400" />
                                Lead Lifecycle
                                <span className="h-px bg-slate-100 flex-1" />
                            </h3>
                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Lead Stage</label>
                                    <select
                                        name="stage"
                                        value={formData.stage}
                                        onChange={(e) => {
                                            const newStage = e.target.value;
                                            const defaultStatus = stageStatusMapping[newStage][0];
                                            setFormData(prev => ({ ...prev, stage: newStage, status: defaultStatus }));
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
                                        name="status"
                                        value={formData.status}
                                        onChange={handleChange}
                                        className="w-full bg-white border border-slate-300 rounded-sm px-3 py-2 text-sm text-slate-900 font-medium focus:outline-none focus:border-primary transition-all appearance-none"
                                    >
                                        {(stageStatusMapping[formData.stage] || stageStatusMapping['Screening']).map(status => (
                                            <option key={status} value={status}>{status}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Assign To</label>
                                    <select
                                        name="assigned_to"
                                        value={formData.assigned_to || ''}
                                        onChange={handleChange}
                                        className="w-full bg-white border border-slate-300 rounded-sm px-3 py-2 text-sm text-slate-900 font-medium focus:outline-none focus:border-primary transition-all appearance-none"
                                    >
                                        <option value="">Unassigned</option>
                                        {team.map(member => (
                                            <option key={member.id} value={member.id}>{member.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Source (Read-only)</label>
                                    <div className="w-full bg-slate-50 border border-slate-200 rounded-sm px-3 py-2 text-slate-500 font-semibold uppercase tracking-wider text-[11px] cursor-not-allowed">
                                        {formData.source || 'manual'}
                                    </div>
                                </div>
                            </div>
                        </section>



                        <div className="flex gap-4 pt-8 border-t border-slate-100">
                            <Link href={`/lms/leads/${id}`} className="flex-1">
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="w-full h-10 bg-white border-slate-200 text-slate-600 font-semibold text-sm rounded-sm"
                                >
                                    Cancel
                                </Button>
                            </Link>
                            <Button
                                type="submit"
                                disabled={saving}
                                className="flex-[2] h-10 bg-primary hover:bg-blue-600 text-white font-semibold text-sm rounded-sm shadow-sm border-0"
                            >
                                {saving ? 'Saving...' : 'Save Changes'}
                            </Button>
                        </div>

                    </form>
                </div>
            </div>
        </Layout>
    );
}

function InputField({ label, name, value, onChange, placeholder, type = "text", required, icon }) {
    return (
        <div className="space-y-2 group">
            <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 group-focus-within:text-primary transition-colors">{label}</label>
            <div className="relative">
                {icon && (
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 group-focus-within:text-primary transition-colors">
                        {icon}
                    </div>
                )}
                <input
                    type={type}
                    name={name}
                    value={value}
                    onChange={onChange}
                    className={`block w-full bg-white border border-slate-300 rounded-sm py-2 px-3 text-sm text-slate-900 font-medium placeholder-slate-300 focus:outline-none focus:border-primary transition-all ${icon ? 'pl-10' : ''}`}
                    placeholder={placeholder}
                    required={required}
                />
            </div>
        </div>
    );
}
