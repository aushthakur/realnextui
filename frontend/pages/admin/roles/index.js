import { useState, useEffect } from 'react';
import Head from 'next/head';
import Layout from '../../../components/Layout';
import Button from '../../../components/ui/Button';
import { Plus, Pencil, Trash2, Shield, LayoutGrid, Check, X, ShieldAlert } from 'lucide-react';
import axios from '../../../utils/api';
import { toast } from 'react-hot-toast';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';

const SYSTEM_PERMISSIONS = [
    { id: 'view:clients', label: 'View Clients', desc: 'Read-only access to client directory' },
    { id: 'manage:clients', label: 'Manage Clients', desc: 'Create, update, and deploy client instances' },
    { id: 'manage:client_features', label: 'Feature Orchstration', desc: 'Control menu access and module permissions' },
    { id: 'view:analytics', label: 'View Analytics', desc: 'Access global telemetry and growth data' },
    { id: 'manage:plans', label: 'Product Architecture', desc: 'Configure cloud SKUs and pricing models' },
    { id: 'manage:settings', label: 'Global Configuration', desc: 'Manage environment variables and protocols' },
];

export default function AdminRoles() {
    const [roles, setRoles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingRole, setEditingRole] = useState(null);
    const [formData, setFormData] = useState({ name: '', description: '', permissions: [] });
    const [confirmDialog, setConfirmDialog] = useState(null);

    useEffect(() => {
        fetchRoles();
    }, []);

    const fetchRoles = async () => {
        try {
            const res = await axios.get('/api/admin/roles');
            setRoles(res.data.data);
            setLoading(false);
        } catch (error) {
            toast.error('Failed to load roles');
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingRole) {
                await axios.put(`/api/admin/roles/${editingRole.id}`, formData);
                toast.success('Role updated successfully');
            } else {
                await axios.post('/api/admin/roles', formData);
                toast.success('Role created successfully');
            }
            setShowModal(false);
            setEditingRole(null);
            setFormData({ name: '', description: '', permissions: [] });
            fetchRoles();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to save role');
        }
    };

    const handleEdit = (role) => {
        setEditingRole(role);
        setFormData({
            name: role.name,
            description: role.description || '',
            permissions: role.permissions || []
        });
        setShowModal(true);
    };

    const handleDelete = (id) => {
        setConfirmDialog({
            title: 'Delete Role',
            message: 'Are you sure you want to delete this role? This action cannot be undone.',
            confirmLabel: 'Delete Role',
            variant: 'danger',
            onConfirm: async () => {
                try {
                    await axios.delete(`/api/admin/roles/${id}`);
                    toast.success('Role deleted');
                    fetchRoles();
                } catch (error) {
                    toast.error(error.response?.data?.message || 'Failed to delete role');
                }
            }
        });
    };

    const togglePermission = (permId) => {
        setFormData(prev => {
            const perms = prev.permissions.includes(permId)
                ? prev.permissions.filter(p => p !== permId)
                : [...prev.permissions, permId];
            return { ...prev, permissions: perms };
        });
    };

    return (
        <Layout>
            <Head><title>Role Architecture — Admin | RealNext</title></Head>

            <div className="max-w-[1600px] mx-auto p-8 space-y-10 animate-fade-in pb-20 bg-white min-h-screen">

                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-100 pb-8">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <span className="px-2 py-0.5 bg-blue-600 text-[10px] font-bold text-white uppercase tracking-widest">SECURITY</span>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Access Control Matrix</span>
                        </div>
                        <h1 className="text-4xl font-bold text-slate-900 tracking-tighter uppercase flex items-center gap-4">
                            Role Nexus
                            <Shield className="h-8 w-8 text-blue-600" />
                        </h1>
                        <p className="text-xs font-bold text-slate-400 mt-2 uppercase tracking-widest">
                            Define administrative scopes and granular permission boundaries
                        </p>
                    </div>
                    <Button onClick={() => {
                        setEditingRole(null);
                        setFormData({ name: '', description: '', permissions: [] });
                        setShowModal(true);
                    }} className="rounded-none h-11 px-8">
                        <Plus className="h-5 w-5 mr-2" />
                        Create Role
                    </Button>
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3].map(i => <div key={i} className="h-64 bg-slate-50 animate-pulse border border-slate-100" />)}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {roles.map((role) => (
                            <div key={role.id} className="group bg-white border border-slate-200 p-8 flex flex-col transition-all hover:border-blue-400 hover:shadow-lg rounded-none">
                                <div className="flex justify-between items-start mb-6">
                                    <div>
                                        <h3 className="text-lg font-bold text-slate-900 uppercase tracking-tight group-hover:text-blue-600 transition-colors">{role.name}</h3>
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">ID: {role.id?.slice(-8)}</p>
                                    </div>
                                    <div className="flex gap-2">
                                        <button onClick={() => handleEdit(role)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-all">
                                            <Pencil className="h-4 w-4" />
                                        </button>
                                        <button onClick={() => handleDelete(role.id)} className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all">
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>
                                <p className="text-sm font-medium text-slate-500 mb-8 leading-relaxed h-10 overflow-hidden">{role.description}</p>

                                <div className="mt-auto space-y-4">
                                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] border-b border-slate-100 pb-2">Active Scopes</h4>
                                    <div className="flex flex-wrap gap-2">
                                        {role.permissions.length > 0 ? (
                                            role.permissions.map(p => (
                                                <span key={p} className="inline-flex items-center px-2 py-0.5 rounded-none text-[9px] font-bold bg-slate-50 text-slate-600 border border-slate-200 uppercase tracking-wider">
                                                    {p.replace(':', ' ')}
                                                </span>
                                            ))
                                        ) : (
                                            <span className="text-[10px] text-slate-400 italic font-bold uppercase tracking-widest">No scoped permissions</span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Role Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm">
                    <div className="bg-white border-2 border-slate-900 rounded-none w-full max-w-2xl shadow-2xl max-h-[90vh] overflow-hidden flex flex-col animate-in fade-in zoom-in duration-200">
                        <div className="p-8 border-b border-slate-100 flex justify-between items-center">
                            <div>
                                <h2 className="text-2xl font-bold text-slate-900 uppercase tracking-tight">{editingRole ? 'Modify Protocol' : 'Define Protocol'}</h2>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Configure administrative access boundaries</p>
                            </div>
                            <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-900 transition-colors">
                                <X className="h-6 w-6" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto custom-scrollbar">
                            <div className="p-8 space-y-8">
                                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Protocol Name</label>
                                        <input
                                            type="text" required
                                            className="w-full bg-slate-50 border border-slate-200 rounded-none px-4 py-3 text-slate-900 text-sm font-bold uppercase tracking-wider focus:outline-none focus:border-blue-500 transition-all"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            placeholder="e.g. INFRA-OPS"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Description</label>
                                        <input
                                            type="text"
                                            className="w-full bg-slate-50 border border-slate-200 rounded-none px-4 py-3 text-slate-900 text-sm focus:outline-none focus:border-blue-500 transition-all"
                                            value={formData.description}
                                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                            placeholder="Access scope summary..."
                                        />
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <label className="text-[11px] font-bold text-slate-900 uppercase tracking-[0.2em] border-b border-slate-100 pb-2 block">Permission Matrix</label>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {SYSTEM_PERMISSIONS.map((perm) => (
                                            <label
                                                key={perm.id}
                                                className={`flex items-start p-4 border transition-all cursor-pointer group ${formData.permissions.includes(perm.id) ? 'bg-blue-50/50 border-blue-400' : 'bg-white border-slate-200 hover:border-slate-400'}`}
                                            >
                                                <div className="flex items-center h-5 mt-1">
                                                    <input
                                                        type="checkbox"
                                                        className="h-4 w-4 text-blue-600 border-slate-300 rounded-none focus:ring-0 cursor-pointer"
                                                        checked={formData.permissions.includes(perm.id)}
                                                        onChange={() => togglePermission(perm.id)}
                                                    />
                                                </div>
                                                <div className="ml-4">
                                                    <span className={`text-[11px] font-bold uppercase tracking-wider block ${formData.permissions.includes(perm.id) ? 'text-blue-600' : 'text-slate-900'}`}>{perm.label}</span>
                                                    <span className="text-[10px] text-slate-400 font-medium uppercase mt-1 block leading-tight">{perm.desc}</span>
                                                </div>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </form>

                        <div className="p-8 border-t border-slate-100 bg-slate-50 flex justify-end gap-4">
                            <button variant="ghost" onClick={() => setShowModal(false)} type="button" className="px-6 py-2.5 text-xs font-bold uppercase tracking-widest text-slate-500 hover:text-slate-900">
                                Abort
                            </button>
                            <button type="submit" className="px-10 py-2.5 bg-slate-900 text-white text-xs font-bold uppercase tracking-widest hover:bg-blue-600 transition-all">
                                {editingRole ? 'Save Changes' : 'Execute Creation'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
            <ConfirmDialog config={confirmDialog} onClose={() => setConfirmDialog(null)} />
        </Layout>
    );
}
