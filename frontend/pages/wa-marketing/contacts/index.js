import { useState, useEffect, useRef, useMemo } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Layout from '../../../components/Layout';
import { Button } from '../../../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/Card';
import { Input } from '../../../components/ui/Input';
import { Badge } from '../../../components/ui/Badge';
import { StatCard } from '../../../components/ui/StatCard';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter
} from '../../../components/ui/Dialog';
import { contactsAPI } from '../../../utils/api';
import { toast } from 'react-hot-toast';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import {
    UsersIcon,
    PlusIcon,
    ArrowUpTrayIcon,
    TrashIcon,
    MagnifyingGlassIcon,
    UserPlusIcon,
    TableCellsIcon,
    FunnelIcon,
    SparklesIcon
} from '@heroicons/react/24/outline';

export default function WAMarketingContacts() {
    const router = useRouter();
    const [contacts, setContacts] = useState([]);
    const [meta, setMeta] = useState({ total: 0, page: 1, pages: 1 });
    const [sourceMetrics, setSourceMetrics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // Add Contact Modal
    const [showAddModal, setShowAddModal] = useState(false);
    const [addingContact, setAddingContact] = useState(false);
    const [addForm, setAddForm] = useState({ name: '', phone: '', tags: '' });

    // Upload CSV
    const fileInputRef = useRef(null);
    const [uploading, setUploading] = useState(false);
    const [confirmDialog, setConfirmDialog] = useState(null);

    // Re-fetch only when page changes; search is handled client-side for instant results
    useEffect(() => {
        fetchContacts();
    }, [meta.page]);

    useEffect(() => {
        const q = typeof router.query?.flt_search === 'string' ? router.query.flt_search : '';
        if (q !== searchTerm) setSearchTerm(q);
    }, [router.query?.flt_search]);

    // Client-side filtering: matches across ALL string fields (name, phone, tags, email, notes, etc.)
    const filteredContacts = useMemo(() => {
        const q = searchTerm.toLowerCase().trim();
        const sourceFilter = (typeof router.query?.flt_source === 'string' ? router.query.flt_source : 'all').toLowerCase();
        const statusFilter = (typeof router.query?.flt_status === 'string' ? router.query.flt_status : 'all').toLowerCase();
        const tagsFilter = (typeof router.query?.flt_tags === 'string' ? router.query.flt_tags : '')
            .split(',')
            .map(t => t.trim().toLowerCase())
            .filter(Boolean);

        return contacts.filter(c => {
            const matchesSearch = !q || Object.values(c).some(v => {
                if (typeof v === 'string') return v.toLowerCase().includes(q);
                if (Array.isArray(v)) return v.some(item => typeof item === 'string' && item.toLowerCase().includes(q));
                return false;
            });

            const source = (c.source || c.metadata?.source || 'other').toString().toLowerCase();
            const status = (c.status || c.stage || 'new').toString().toLowerCase();
            const contactTags = Array.isArray(c.tags) ? c.tags.map(t => t.toLowerCase()) : [];

            const matchesSource = sourceFilter === 'all' || source === sourceFilter;
            const matchesStatus = statusFilter === 'all' || status === statusFilter;
            const matchesTags = tagsFilter.length === 0 || tagsFilter.every(tag => contactTags.includes(tag));

            return matchesSearch && matchesSource && matchesStatus && matchesTags;
        });
    }, [contacts, searchTerm, router.query?.flt_source, router.query?.flt_status, router.query?.flt_tags]);

    const fetchContacts = async () => {
        setLoading(true);
        try {
            // Step 1: Fetch first page to get total count and pages
            const pageSize = 500;
            const res = await contactsAPI.getContacts({ page: 1, limit: pageSize });
            // Backend returns: { success, data: { data: [...], pagination: { total_count, total_pages, ... } } }
            const root = res.data?.data || res.data || {};
            const firstBatch = Array.isArray(root) ? root : (root.contacts || root.data || []);
            // Read from pagination object (backend) or fallback to flat fields
            const pagination = root.pagination || {};
            setSourceMetrics(root.source_metrics || null);
            const total = pagination.total_count || root.total || root.total_count || firstBatch.length || 0;
            const totalPages = pagination.total_pages || root.pages || root.total_pages || Math.ceil(total / pageSize) || 1;

            setMeta({ total, page: 1, pages: totalPages });

            if (totalPages <= 1) {
                // Only one page — done
                setContacts(firstBatch);
                return;
            }

            // Step 2: Fetch all remaining pages in parallel
            const pageNums = Array.from({ length: totalPages - 1 }, (_, i) => i + 2);
            const restRes = await Promise.all(
                pageNums.map(p => contactsAPI.getContacts({ page: p, limit: pageSize }))
            );
            const restBatches = restRes.flatMap(r => {
                const d = r.data?.data || r.data || {};
                const batch = Array.isArray(d) ? d : (d.contacts || d.data || []);
                return batch;
            });

            const combined = [...firstBatch, ...restBatches];
            const unique = [];
            const seen = new Set();
            combined.forEach((c) => {
                const key = c?._id || c?.id || c?.phone || c?.number;
                if (!key || seen.has(key)) return;
                seen.add(key);
                unique.push(c);
            });
            setContacts(unique);
        } catch (error) {
            console.error('Failed to fetch WA contacts:', error);
            toast.error('Failed to load contacts');
        } finally {
            setLoading(false);
        }
    };

    const handleAddSubmit = async (e) => {
        e.preventDefault();
        setAddingContact(true);
        try {
            const tagsArray = addForm.tags.split(',').map(t => t.trim()).filter(Boolean);
            await contactsAPI.createContact({
                name: addForm.name,
                phone: addForm.phone,
                tags: tagsArray
            });
            toast.success('Contact added successfully');
            setShowAddModal(false);
            setAddForm({ name: '', phone: '', tags: '' });
            fetchContacts();
        } catch (error) {
            console.error(error);
            const msg = error.response?.data?.message || 'Failed to add contact';
            toast.error(msg);
        } finally {
            setAddingContact(false);
        }
    };

    const handleDelete = (id) => {
        setConfirmDialog({
            title: 'Delete Contact',
            message: 'Are you sure you want to delete this contact? This cannot be undone.',
            confirmLabel: 'Delete',
            variant: 'danger',
            onConfirm: async () => {
                try {
                    await contactsAPI.deleteContact(id);
                    toast.success('Contact deleted');
                    setContacts(contacts.filter(c => c._id !== id && c.id !== id));
                    setMeta(prev => ({ ...prev, total: prev.total - 1 }));
                } catch (error) {
                    toast.error('Failed to delete contact');
                }
            }
        });
    };

    const handleFileUploadChange = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await contactsAPI.uploadContacts(formData);
            toast.success(`Successfully uploaded ${res.data?.data?.imported || 'csv'} contacts`);
            setMeta({ ...meta, page: 1 });
            fetchContacts();
        } catch (error) {
            console.error('Upload Error:', error);
            const msg = error.response?.data?.message || 'Failed to upload CSV';
            toast.error(msg);
        } finally {
            setUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    return (
        <Layout>
            <Head>
                <title>WhatsApp Audience | RealNext</title>
            </Head>

            <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <h1 className="text-3xl font-semibold text-foreground flex items-center gap-3">
                            <UsersIcon className="h-8 w-8 text-primary" />
                            WhatsApp audience
                        </h1>
                        <p className="text-sm font-medium text-muted-foreground mt-2 tracking-wide max-w-2xl">
                            Manage and segment your synced WhatsApp connections for advanced targeting and outreach.
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <input
                            type="file"
                            accept=".csv"
                            ref={fileInputRef}
                            className="hidden"
                            onChange={handleFileUploadChange}
                        />
                        <button
                            onClick={() => fileInputRef.current?.click()}
                            className="h-10 px-4 bg-muted border border-border text-foreground rounded-lg text-xs font-medium hover:bg-muted/80 transition-all flex items-center gap-2 shadow-sm"
                            disabled={uploading}
                        >
                            <ArrowUpTrayIcon className="w-4 h-4" />
                            Import CSV
                        </button>
                        <Button onClick={() => setShowAddModal(true)} className="h-10 px-6 text-white text-xs font-medium shadow-sm">
                            <PlusIcon className="w-4 h-4 mr-2" />
                            Add contact
                        </Button>
                    </div>
                </div>

                {/* Stats Overview */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <StatCard
                        title="Total audience"
                        value={searchTerm ? filteredContacts.length.toLocaleString() : meta.total.toLocaleString()}
                        sub={
                            searchTerm
                                ? `Matching "${searchTerm}"`
                                : (sourceMetrics?.external_total_reported
                                    ? `External reported: ${Number(sourceMetrics.external_total_reported).toLocaleString()}`
                                    : 'Synced from WhatsApp/CSV')
                        }
                        icon={UsersIcon}
                        color="text-primary"
                    />
                    <StatCard
                        title="Targetable leads"
                        value={filteredContacts.filter(c => c.phone || c.number).length}
                        sub={searchTerm ? 'Matching with valid numbers' : 'With valid phone numbers'}
                        icon={SparklesIcon}
                        color="text-blue-600"
                    />
                    <StatCard
                        title="Active segments"
                        value={new Set(filteredContacts.flatMap(c => c.tags || [])).size}
                        sub={searchTerm ? 'Tags in filtered results' : 'Unique tags applied'}
                        icon={FunnelIcon}
                        color="text-emerald-600"
                    />
                </div>

                {/* Contacts List */}
                <Card className="overflow-hidden border border-border bg-card shadow-sm rounded-2xl">
                    <CardHeader className="border-b border-border bg-muted/30 flex flex-row items-center justify-between py-5 px-6">
                        <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                            <TableCellsIcon className="w-4 h-4" />
                            Audience directory
                        </CardTitle>
                        <div className="relative w-80">
                            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search connections..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10 h-10 bg-muted/50 border-border focus:border-primary/50 text-xs font-medium"
                            />
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            {loading && contacts.length === 0 ? (
                                <div className="text-center py-20 bg-muted/10">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                                    <p className="text-sm font-medium text-muted-foreground">Synchronizing audience data...</p>
                                </div>
                            ) : contacts.length === 0 ? (
                                <div className="text-center py-24 bg-muted/5">
                                    <div className="bg-muted w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-border">
                                        <UsersIcon className="h-8 w-8 text-muted-foreground/30" />
                                    </div>
                                    <h3 className="text-lg font-semibold text-foreground">No connections found</h3>
                                    <p className="text-sm font-medium text-muted-foreground mt-2 max-w-xs mx-auto">Start building your marketing list by importing a CSV or adding contacts manually.</p>
                                    <Button onClick={() => setShowAddModal(true)} variant="outline" size="sm" className="mt-8 border-primary/20 text-primary hover:bg-primary/5">
                                        Add your first contact
                                    </Button>
                                </div>
                            ) : (
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="border-b border-border bg-muted/10">
                                            <th className="px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-widest">Connection</th>
                                            <th className="px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-widest">WhatsApp number</th>
                                            <th className="px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-widest">Tags / segments</th>
                                            <th className="px-6 py-4 text-right text-xs font-semibold text-muted-foreground uppercase tracking-widest">Manage</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border/40">
                                        {filteredContacts.length === 0 ? (
                                            <tr><td colSpan={4} className="text-center py-12 text-muted-foreground text-sm">No contacts match &ldquo;{searchTerm}&rdquo;</td></tr>
                                        ) : filteredContacts.map((contact) => (
                                            <tr key={contact._id || contact.id} className="group hover:bg-muted/30 transition-colors">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/10 text-primary font-semibold text-xs">
                                                            {(contact.name || contact.contact_name || contact.full_name || (contact.first_name || contact.last_name ? `${contact.first_name || ''} ${contact.last_name || ''}`.trim() : '') || 'U')[0].toUpperCase()}
                                                        </div>
                                                        <div className="text-sm font-semibold text-foreground">{contact.name || contact.contact_name || contact.full_name || (contact.first_name ? `${contact.first_name} ${contact.last_name || ''}`.trim() : null) || 'Unnamed Client'}</div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="text-xs font-medium text-muted-foreground bg-muted/50 px-2.5 py-1 rounded-lg border border-border">
                                                        {contact.phone || contact.number}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex gap-1.5 flex-wrap">
                                                        {(contact.tags || []).length > 0 ? (
                                                            (contact.tags || []).map((tag, i) => (
                                                                <Badge key={i} variant="outline" className="bg-primary/5 text-primary border-primary/20 px-2.5 py-0.5 text-[10px] font-medium rounded-md">
                                                                    {tag}
                                                                </Badge>
                                                            ))
                                                        ) : (
                                                            <span className="text-muted-foreground/40 text-[10px] italic">Untagged</span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <button
                                                        onClick={() => handleDelete(contact._id || contact.id)}
                                                        className="p-2 rounded-lg text-muted-foreground hover:text-rose-600 hover:bg-rose-50 transition-all opacity-0 group-hover:opacity-100"
                                                        title="Delete connection"
                                                    >
                                                        <TrashIcon className="w-4 h-4" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </CardContent>

                    {/* Pagination */}
                    {meta.pages > 1 && (
                        <div className="px-6 py-5 border-t border-border bg-muted/20 flex items-center justify-between">
                            <div className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">
                                Showing <span className="text-foreground">{(meta.page - 1) * 20 + 1}-{Math.min(meta.page * 20, meta.total)}</span> of <span className="text-foreground">{meta.total}</span> audience
                            </div>
                            <div className="flex gap-3">
                                <button
                                    disabled={meta.page <= 1}
                                    onClick={() => setMeta({ ...meta, page: meta.page - 1 })}
                                    className="h-9 px-4 bg-muted border border-border text-foreground rounded-lg text-xs font-medium hover:bg-muted/80 disabled:opacity-50 transition-all shadow-sm"
                                >
                                    Previous
                                </button>
                                <button
                                    disabled={meta.page >= meta.pages}
                                    onClick={() => setMeta({ ...meta, page: meta.page + 1 })}
                                    className="h-9 px-4 bg-muted border border-border text-foreground rounded-lg text-xs font-medium hover:bg-muted/80 disabled:opacity-50 transition-all shadow-sm"
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    )}
                </Card>
            </div>

            {/* Add Contact Dialog */}
            <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
                <DialogContent className="max-w-md bg-card border border-border shadow-2xl p-0 overflow-hidden rounded-2xl">
                    <DialogHeader className="p-6 border-b border-border bg-muted/30">
                        <DialogTitle className="text-lg font-semibold flex items-center gap-2 text-foreground">
                            <UserPlusIcon className="w-5 h-5 text-primary" />
                            Add WhatsApp contact
                        </DialogTitle>
                    </DialogHeader>

                    <form onSubmit={handleAddSubmit} className="p-6 space-y-6">
                        <Input
                            label="Full name"
                            placeholder="e.g. John Doe"
                            value={addForm.name}
                            onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
                            className="bg-muted/30 border-border text-foreground font-medium"
                        />
                        <Input
                            label="Phone number"
                            required
                            placeholder="e.g. 919876543210"
                            value={addForm.phone}
                            onChange={(e) => setAddForm({ ...addForm, phone: e.target.value })}
                            className="bg-muted/30 border-border text-foreground font-medium"
                        />
                        <Input
                            label="Tags (comma separated)"
                            placeholder="VIP, FollowUp, RealEstate"
                            value={addForm.tags}
                            onChange={(e) => setAddForm({ ...addForm, tags: e.target.value })}
                            className="bg-muted/30 border-border text-foreground font-medium"
                        />

                        <DialogFooter className="pt-4 flex items-center justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setShowAddModal(false)}
                                className="h-10 px-4 bg-muted border border-border text-foreground rounded-lg text-xs font-medium hover:bg-muted/80 transition-all shadow-sm"
                            >
                                Cancel
                            </button>
                            <Button type="submit" isLoading={addingContact} className="h-10 px-8 text-white text-xs font-semibold shadow-md">
                                Save contact
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
            <ConfirmDialog config={confirmDialog} onClose={() => setConfirmDialog(null)} />
        </Layout>
    );
}

// Force rebuilt
