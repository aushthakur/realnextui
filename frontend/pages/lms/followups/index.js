import { useState, useEffect, useCallback } from 'react';
import Layout from '../../../components/Layout';
import { useAuth } from '../../../contexts/AuthContext';
import { followupsAPI } from '../../../utils/api';
import toast from 'react-hot-toast';
import { useRouter } from 'next/router';
import {
    CalendarIcon,
    ListBulletIcon as ListIcon,
    BellAlertIcon as BellRingIcon,
    CheckCircleIcon,
    ClockIcon,
    ArrowPathIcon as RefreshCwIcon,
    TrashIcon,
    PencilIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    PhoneIcon,
    EnvelopeIcon,
    XMarkIcon as XIcon,
    ArrowPathIcon as Loader2Icon,
    ExclamationTriangleIcon as AlertTriangleIcon,
    CheckIcon,
    ArrowPathIcon as RotateCcwIcon,
} from "@heroicons/react/24/outline";
import { format, parseISO, isSameDay, startOfMonth, endOfMonth, eachDayOfInterval, getDay, addMonths, subMonths } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';

// ─── Status Badge ────────────────────────────────────────────────────────────
const StatusBadge = ({ status }) => {
    const styles = {
        Pending: 'bg-amber-50 text-amber-600 border-amber-100',
        Completed: 'bg-emerald-50 text-emerald-600 border-emerald-100',
        Rescheduled: 'bg-blue-50 text-blue-600 border-blue-100',
    };
    const icons = { Pending: ClockIcon, Completed: CheckCircleIcon, Rescheduled: RotateCcwIcon };
    const Icon = icons[status] || ClockIcon;
    return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm border text-xs font-semibold ${styles[status] || styles.Pending}`}>
            <Icon className="w-3.5 h-3.5" />
            {status}
        </span>
    );
};

// ─── Edit Follow-Up Modal ─────────────────────────────────────────────────────
const EditFollowUpModal = ({ followUp, onClose, onSave }) => {
    const [form, setForm] = useState({
        follow_up_date: followUp?.follow_up_date ? format(new Date(followUp.follow_up_date), 'yyyy-MM-dd') : '',
        follow_up_time: followUp?.follow_up_time || '',
        notes: followUp?.notes || '',
        reminder_minutes: followUp?.reminder_minutes ?? '',
    });
    const [loading, setLoading] = useState(false);

    const reminderOptions = [
        { label: 'No reminder', value: '' },
        { label: '15 minutes before', value: 15 },
        { label: '30 minutes before', value: 30 },
        { label: '1 hour before', value: 60 },
        { label: '1 day before', value: 1440 },
    ];

    const handleSave = async () => {
        setLoading(true);
        try {
            await onSave(followUp.id || followUp._id, {
                follow_up_date: form.follow_up_date,
                follow_up_time: form.follow_up_time,
                notes: form.notes,
                reminder_minutes: form.reminder_minutes !== '' ? parseInt(form.reminder_minutes) : null,
            });
            onClose();
        } catch {
            // error handled in parent
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
            <motion.div
                initial={{ scale: 0.95, opacity: 0, y: 10 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                className="relative z-10 w-full max-w-lg bg-white border border-slate-200 rounded-sm shadow-lg overflow-hidden"
            >
                <div className="h-1 bg-primary w-full" />
                <div className="p-6">
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-4">
                            <div className="h-10 w-10 rounded-sm bg-blue-50 border border-blue-100 flex items-center justify-center text-primary shadow-sm">
                                <PencilIcon className="w-5 h-5" />
                            </div>
                            <div className="text-left">
                                <h2 className="text-lg font-semibold text-slate-900 leading-tight">Sync Follow-Up</h2>
                                <p className="text-xs text-slate-500 mt-1">Calibration Mode</p>
                            </div>
                        </div>
                        <button onClick={onClose} className="h-8 w-8 flex items-center justify-center rounded-sm bg-slate-50 border border-slate-200 text-slate-500 hover:text-slate-900 transition-colors shadow-sm">
                            <XIcon className="w-4 h-4" />
                        </button>
                    </div>

                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2 text-left">
                                <label className="text-xs font-semibold text-slate-700">Archive Date</label>
                                <input type="date" value={form.follow_up_date} onChange={e => setForm(f => ({ ...f, follow_up_date: e.target.value }))}
                                    className="w-full bg-white border border-slate-200 rounded-sm px-3 py-2 text-sm text-slate-900 focus:ring-1 focus:ring-primary outline-none transition-all shadow-sm" />
                            </div>
                            <div className="space-y-2 text-left">
                                <label className="text-xs font-semibold text-slate-700">Intelligence Time</label>
                                <input type="time" value={form.follow_up_time} onChange={e => setForm(f => ({ ...f, follow_up_time: e.target.value }))}
                                    className="w-full bg-white border border-slate-200 rounded-sm px-3 py-2 text-sm text-slate-900 focus:ring-1 focus:ring-primary outline-none transition-all shadow-sm" />
                            </div>
                        </div>
                        <div className="space-y-2 text-left">
                            <label className="text-xs font-semibold text-slate-700">Strategic Notes</label>
                            <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} rows={3}
                                className="w-full bg-white border border-slate-200 rounded-sm px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:ring-1 focus:ring-primary outline-none transition-all shadow-sm resize-none"
                                placeholder="Enter updated intelligence details..." />
                        </div>
                        <div className="space-y-2 text-left">
                            <label className="text-xs font-semibold text-slate-700">Reminder Protocol</label>
                            <select value={form.reminder_minutes} onChange={e => setForm(f => ({ ...f, reminder_minutes: e.target.value }))}
                                className="w-full bg-white border border-slate-200 rounded-sm px-3 py-2 text-sm text-slate-900 focus:ring-1 focus:ring-primary outline-none transition-all shadow-sm cursor-pointer">
                                {reminderOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                            </select>
                        </div>
                    </div>

                    <div className="flex gap-3 mt-8 pt-6 border-t border-slate-200">
                        <button onClick={onClose} className="flex-1 h-9 rounded-sm border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors shadow-sm">Abort Sync</button>
                        <button onClick={handleSave} disabled={loading}
                            className="flex-1 h-9 rounded-sm bg-primary hover:bg-blue-600 text-white text-sm font-medium transition-colors shadow-sm disabled:opacity-50 flex items-center justify-center gap-2">
                            {loading ? <Loader2Icon className="w-4 h-4 animate-spin" /> : <CheckIcon className="w-4 h-4" />}
                            {loading ? 'Processing...' : 'Deploy Changes'}
                        </button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

// ─── Table View ───────────────────────────────────────────────────────────────
const TableView = ({ followUps, onEdit, onComplete, onReschedule, onDelete, loading }) => {
    if (loading) return (
        <div className="flex items-center justify-center py-32">
            <Loader2Icon className="w-10 h-10 text-primary animate-spin" />
        </div>
    );
    if (followUps.length === 0) return (
        <div className="flex flex-col items-center justify-center py-20 text-slate-500 bg-white border border-slate-200 rounded-sm shadow-sm">
            <BellRingIcon className="w-12 h-12 mb-4 text-slate-300" />
            <p className="text-sm font-medium">No Signal Detected</p>
        </div>
    );

    return (
        <div className="overflow-x-auto">
            <table className="w-full border-collapse">
                <thead>
                    <tr className="border-b border-slate-200 bg-slate-50">
                        {['Lead Intelligence', 'Contact Metrics', 'Scheduled Slot', 'Sync Origin', 'Strategic Notes', 'Link Status', 'Actions'].map(h => (
                            <th key={h} className="text-left text-xs font-semibold text-slate-600 px-6 py-3">{h}</th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    <AnimatePresence>
                        {followUps.map((fu, i) => {
                            const lead = fu.lead_id;
                            const isOverdue = fu.status === 'Pending' && new Date(fu.follow_up_date) < new Date();
                            return (
                                <motion.tr
                                    key={fu._id || fu.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.98 }}
                                    transition={{ delay: i * 0.03 }}
                                    className={`group hover:bg-slate-50 transition-colors ${isOverdue ? 'bg-rose-50/20' : 'bg-white'}`}
                                >
                                    <td className="px-6 py-4 text-left">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-sm bg-slate-100 border border-slate-200 flex items-center justify-center text-sm font-semibold text-slate-700">
                                                {lead?.name?.charAt(0) || '?'}
                                            </div>
                                            <div className="text-left">
                                                <p className="text-sm font-semibold text-slate-900 mb-1">{lead?.name || '—'}</p>
                                                <div className="flex">
                                                    <span className={`text-xs px-2 py-0.5 rounded-sm font-medium border ${lead?.stage === 'Screening' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' : lead?.stage === 'Sourcing' ? 'bg-purple-50 text-purple-700 border-purple-200' : lead?.stage === 'Walk-in' ? 'bg-pink-50 text-pink-700 border-pink-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'}`}>
                                                        {lead?.stage || '—'}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-left">
                                        <div className="space-y-1">
                                            {lead?.phone && <div className="flex items-center gap-2 text-xs font-medium text-slate-700"><PhoneIcon className="w-3.5 h-3.5 text-slate-400" />{lead.phone}</div>}
                                            {lead?.email && <div className="flex items-center gap-2 text-xs font-medium text-slate-500 truncate max-w-[150px]"><EnvelopeIcon className="w-3.5 h-3.5 text-slate-400" />{lead.email}</div>}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-left">
                                        <div className={`flex flex-col gap-0.5 ${isOverdue ? 'text-rose-600' : 'text-slate-700'}`}>
                                            <div className="flex items-center gap-2">
                                                {isOverdue && <AlertTriangleIcon className="w-4 h-4" />}
                                                <p className="text-sm font-semibold">{format(new Date(fu.follow_up_date), 'dd MMM yyyy')}</p>
                                            </div>
                                            <p className="text-xs text-slate-500 pl-6">{fu.follow_up_time}</p>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-left">
                                        <div className="text-left">
                                            <p className="text-sm font-semibold text-slate-700 mb-0.5">
                                                {fu.created_at ? format(new Date(fu.created_at), 'dd MMM yyyy') : '—'}
                                            </p>
                                            <p className="text-xs text-slate-500">
                                                {fu.created_at ? format(new Date(fu.created_at), 'HH:mm') : ''}
                                            </p>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 max-w-[220px] text-left">
                                        <p className="text-sm font-medium text-slate-600 line-clamp-2">{fu.notes || <span className="italic text-slate-400">No notes</span>}</p>
                                    </td>
                                    <td className="px-6 py-4 text-left">
                                        <StatusBadge status={fu.status} />
                                    </td>
                                    <td className="px-6 py-4 text-left">
                                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            {fu.status !== 'Completed' && (
                                                <button onClick={() => onComplete(fu)} title="Mark Complete"
                                                    className="h-8 w-8 flex items-center justify-center rounded-sm hover:bg-emerald-50 text-slate-400 hover:text-emerald-600 border border-transparent hover:border-emerald-200 transition-colors">
                                                    <CheckCircleIcon className="w-4 h-4" />
                                                </button>
                                            )}
                                            <button onClick={() => onEdit(fu)} title="Edit"
                                                className="h-8 w-8 flex items-center justify-center rounded-sm hover:bg-blue-50 text-slate-400 hover:text-blue-600 border border-transparent hover:border-blue-200 transition-colors">
                                                <PencilIcon className="w-4 h-4" />
                                            </button>
                                            {fu.status === 'Pending' && (
                                                <button onClick={() => onReschedule(fu)} title="Mark Rescheduled"
                                                    className="h-8 w-8 flex items-center justify-center rounded-sm hover:bg-blue-50 text-slate-400 hover:text-blue-600 border border-transparent hover:border-blue-200 transition-colors">
                                                    <RotateCcwIcon className="w-4 h-4" />
                                                </button>
                                            )}
                                            <button onClick={() => onDelete(fu)} title="Delete"
                                                className="h-8 w-8 flex items-center justify-center rounded-sm hover:bg-rose-50 text-slate-400 hover:text-rose-600 border border-transparent hover:border-rose-200 transition-colors">
                                                <TrashIcon className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </td>
                                </motion.tr>
                            );
                        })}
                    </AnimatePresence>
                </tbody>
            </table>
        </div>
    );
};

// ─── Calendar View ────────────────────────────────────────────────────────────
const CalendarView = ({ followUps, onEdit, onComplete, onDelete }) => {
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [selectedDay, setSelectedDay] = useState(null);

    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
    const startPad = getDay(monthStart); // 0=Sun

    const fuOnDay = (day) => followUps.filter(fu => isSameDay(new Date(fu.follow_up_date), day));
    const selectedDayFus = selectedDay ? fuOnDay(selectedDay) : [];

    const statusDot = { Pending: 'bg-amber-400', Completed: 'bg-emerald-400', Rescheduled: 'bg-blue-400' };

    return (
        <div className="flex flex-col xl:flex-row gap-10">
            {/* Calendar Grid */}
            <div className="flex-1">
                {/* Month Nav */}
                <div className="flex items-center justify-between mb-8">
                    <button onClick={() => setCurrentMonth(m => subMonths(m, 1))}
                        className="h-9 w-9 flex items-center justify-center rounded-sm bg-white border border-slate-200 text-slate-500 hover:text-slate-900 transition-colors shadow-sm">
                        <ChevronLeftIcon className="w-4 h-4" />
                    </button>
                    <h3 className="text-slate-900 font-semibold text-lg">{format(currentMonth, 'MMMM yyyy')}</h3>
                    <button onClick={() => setCurrentMonth(m => addMonths(m, 1))}
                        className="h-9 w-9 flex items-center justify-center rounded-sm bg-white border border-slate-200 text-slate-500 hover:text-slate-900 transition-colors shadow-sm">
                        <ChevronRightIcon className="w-4 h-4" />
                    </button>
                </div>

                <div className="grid grid-cols-7 mb-4">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                        <div key={d} className="text-center text-xs font-semibold text-slate-500 py-2">{d}</div>
                    ))}
                </div>

                {/* Days */}
                <div className="grid grid-cols-7 gap-3">
                    {Array.from({ length: startPad }).map((_, i) => <div key={`pad-${i}`} />)}
                    {days.map(day => {
                        const fus = fuOnDay(day);
                        const isToday = isSameDay(day, new Date());
                        const isSelected = selectedDay && isSameDay(day, selectedDay);
                        return (
                            <motion.button
                                key={day.toISOString()}
                                whileHover={{ scale: 1.02 }}
                                onClick={() => setSelectedDay(isSelected ? null : day)}
                                className={`relative min-h-[100px] rounded-sm p-3 text-left transition-colors border shadow-sm ${isSelected ? 'bg-primary text-white border-primary z-10' : isToday ? 'bg-blue-50 border-blue-200 text-slate-900' : 'bg-white border-slate-200 text-slate-900 hover:border-primary/50'}`}
                            >
                                <span className={`text-sm font-semibold ${isSelected ? 'text-white' : isToday ? 'text-primary' : 'text-slate-700'}`}>
                                    {format(day, 'd')}
                                </span>
                                {fus.length > 0 && (
                                    <div className="mt-2 flex flex-wrap gap-1">
                                        {fus.slice(0, 4).map(fu => (
                                            <div key={fu._id} className={`w-2 h-2 rounded-full border border-white/20 ${statusDot[fu.status] || 'bg-slate-300'}`} />
                                        ))}
                                        {fus.length > 4 && <span className={`text-xs font-semibold ${isSelected ? 'text-white' : 'text-slate-500'}`}>+{fus.length - 4}</span>}
                                    </div>
                                )}
                            </motion.button>
                        );
                    })}
                </div>

                {/* Legend */}
                <div className="flex items-center gap-6 mt-8 p-4 bg-white border border-slate-200 rounded-sm w-fit shadow-sm">
                    {Object.entries(statusDot).map(([s, c]) => (
                        <div key={s} className="flex items-center gap-2">
                            <div className={`w-2.5 h-2.5 rounded-full ${c}`} />
                            <span className="text-xs text-slate-600 font-medium">{s}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Selected Day Panel */}
            <div className="xl:w-[400px] bg-white border border-slate-200 rounded-sm p-6 shadow-sm h-fit sticky top-8">
                {selectedDay ? (
                    <div className="text-left">
                        <p className="text-xs font-semibold text-primary mb-1">Schedule Intelligence</p>
                        <h4 className="text-xl font-bold text-slate-900 mb-6">{format(selectedDay, 'dd MMM yyyy')}</h4>
                        {selectedDayFus.length === 0 ? (
                            <div className="py-12 text-center bg-slate-50 border border-slate-200 rounded-sm rounded-sm">
                                <p className="text-sm font-medium text-slate-500">Zero Signals</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {selectedDayFus.map(fu => (
                                    <div key={fu._id} className="bg-white border border-slate-200 rounded-sm p-5 hover:shadow-md transition-shadow group">
                                        <div className="flex items-start justify-between gap-4 mb-3">
                                            <div className="text-left">
                                                <p className="text-sm font-semibold text-slate-900 leading-tight mb-1">{fu.lead_id?.name || '—'}</p>
                                                <p className="text-xs font-medium text-primary flex items-center gap-1.5"><ClockIcon className="w-3 h-3" />{fu.follow_up_time}</p>
                                            </div>
                                            <StatusBadge status={fu.status} />
                                        </div>
                                        {fu.notes && <p className="text-xs font-medium text-slate-600 line-clamp-2 leading-relaxed mb-4">{fu.notes}</p>}
                                        <div className="flex gap-2">
                                            {fu.status !== 'Completed' && (
                                                <button onClick={() => onComplete(fu)}
                                                    className="flex-1 h-8 rounded-sm bg-emerald-50 text-emerald-700 text-xs font-medium hover:bg-emerald-100 transition-colors shadow-sm border border-emerald-200">
                                                    Complete
                                                </button>
                                            )}
                                            <button onClick={() => onEdit(fu)}
                                                className="flex-1 h-8 rounded-sm bg-blue-50 text-blue-700 text-xs font-medium hover:bg-blue-100 transition-colors shadow-sm border border-blue-200">
                                                Edit
                                            </button>
                                            <button onClick={() => onDelete(fu)}
                                                className="h-8 w-8 rounded-sm bg-rose-50 text-rose-600 flex items-center justify-center hover:bg-rose-100 transition-colors shadow-sm border border-rose-200">
                                                <TrashIcon className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center h-[500px] text-slate-300">
                        <CalendarIcon className="w-12 h-12 mb-4 text-slate-300" />
                        <p className="text-sm font-medium text-slate-500 text-center px-6">Select a date to reveal follow-up intelligence</p>
                    </div>
                )}
            </div>
        </div>
    );
};

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function FollowUpsPage() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [followUps, setFollowUps] = useState([]);
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState('table'); // 'table' | 'calendar'
    const [statusFilter, setStatusFilter] = useState('all');
    const [stats, setStats] = useState({ total: 0, pending: 0, completed: 0, rescheduled: 0, overdue: 0 });
    const [editingFollowUp, setEditingFollowUp] = useState(null);

    const fetchFollowUps = useCallback(async () => {
        setLoading(true);
        try {
            const params = {};
            if (statusFilter !== 'all') params.status = statusFilter;
            const res = await followupsAPI.getFollowUps(params);
            if (res.data?.success) {
                setFollowUps(res.data.data);
                if (res.data.meta?.stats) setStats({ total: res.data.meta.total, ...res.data.meta.stats });
            }
        } catch (err) {
            toast.error('Failed to load follow-ups');
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [statusFilter]);

    useEffect(() => {
        if (!authLoading && !user) router.push('/');
        else if (user) fetchFollowUps();
    }, [user, authLoading, router, fetchFollowUps]);

    useEffect(() => { fetchFollowUps(); }, [fetchFollowUps]);

    const handleComplete = async (fu) => {
        try {
            await followupsAPI.updateStatus(fu.id || fu._id, 'Completed');
            toast.success('Marked as completed!');
            setFollowUps(prev => prev.map(f => (f._id === fu._id || f.id === fu.id) ? { ...f, status: 'Completed' } : f));
        } catch { toast.error('Failed to update'); }
    };

    const handleReschedule = async (fu) => {
        try {
            await followupsAPI.updateStatus(fu.id || fu._id, 'Rescheduled');
            toast.success('Marked as rescheduled');
            setFollowUps(prev => prev.map(f => (f._id === fu._id || f.id === fu.id) ? { ...f, status: 'Rescheduled' } : f));
        } catch { toast.error('Failed to update'); }
    };

    const handleSaveEdit = async (id, data) => {
        try {
            const res = await followupsAPI.updateFollowUp(id, data);
            if (res.data?.success) {
                toast.success('Follow-up updated!');
                await fetchFollowUps();
            }
        } catch { toast.error('Failed to save'); throw new Error('save failed'); }
    };

    const handleDelete = async (fu) => {
        if (!confirm(`Delete this follow-up for "${fu.lead_id?.name}"?`)) return;
        try {
            await followupsAPI.deleteFollowUp(fu.id || fu._id);
            toast.success('Deleted');
            setFollowUps(prev => prev.filter(f => f._id !== fu._id && f.id !== fu.id));
        } catch { toast.error('Failed to delete'); }
    };

    const statCards = [
        { label: 'Total Signal', value: stats.total, color: 'text-slate-900', dot: 'bg-primary' },
        { label: 'Pending Node', value: stats.pending, color: 'text-amber-600', dot: 'bg-amber-400' },
        { label: 'Success Link', value: stats.completed, color: 'text-emerald-600', dot: 'bg-emerald-400' },
        { label: 'Rescheduled', value: stats.rescheduled, color: 'text-blue-600', dot: 'bg-blue-400' },
        { label: 'Overdue Sync', value: stats.overdue, color: 'text-rose-600', dot: 'bg-rose-500' },
    ];

    return (
        <Layout>
            <div className="min-h-screen bg-slate-50 p-6 md:p-10 space-y-10 selection:bg-blue-100">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="text-left">
                        <div className="flex items-center gap-2 mb-1">
                            <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                            <span className="text-xs font-semibold text-primary">Follow-ups Module</span>
                        </div>
                        <h1 className="text-2xl font-bold text-slate-900">
                            Follow-Ups
                        </h1>
                        <p className="text-slate-500 text-sm mt-1">Manage scheduled lead interactions</p>
                    </div>

                    <button onClick={fetchFollowUps}
                        className="h-9 px-4 rounded-sm bg-white border border-slate-200 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 shadow-sm transition-colors flex items-center justify-center gap-2 group">
                        <RefreshCwIcon className="w-4 h-4 group-hover:rotate-180 transition-transform duration-700" /> Refresh
                    </button>
                </div>

                {/* Stats Row */}
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                    {statCards.map(s => (
                        <div key={s.label} className="bg-white border border-slate-200 rounded-sm p-4 shadow-sm hover:shadow-md transition-shadow group overflow-hidden relative">
                            <div className="absolute top-0 right-0 p-3 opacity-5 group-hover:opacity-10 transition-opacity">
                                <BellRingIcon className="h-12 w-12 text-slate-900" />
                            </div>
                            <div className="relative z-10 flex flex-col h-full justify-between gap-2 text-left">
                                <div className="flex items-center gap-2">
                                    <div className={`w-2 h-2 rounded-full ${s.dot}`} />
                                    <span className="text-xs font-semibold text-slate-500">{s.label}</span>
                                </div>
                                <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Main Content Area */}
                <div className="space-y-8">
                    {/* Controls Row */}
                    <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
                        {/* Status Filter */}
                        <div className="flex bg-slate-100 rounded-sm p-1 border border-slate-200 w-fit">
                            {['all', 'Pending', 'Completed', 'Rescheduled'].map(s => (
                                <button key={s}
                                    onClick={() => setStatusFilter(s)}
                                    className={`px-4 py-1.5 rounded-sm text-xs font-semibold transition-colors ${statusFilter === s ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
                                    {s === 'all' ? 'All Channels' : s}
                                </button>
                            ))}
                        </div>

                        {/* View Toggle */}
                        <div className="flex bg-slate-100 rounded-sm p-1 border border-slate-200 w-fit">
                            <button onClick={() => setViewMode('table')}
                                className={`flex items-center gap-2 px-4 py-1.5 rounded-sm text-xs font-semibold transition-colors ${viewMode === 'table' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
                                <ListIcon className="w-3.5 h-3.5" /> List View
                            </button>
                            <button onClick={() => setViewMode('calendar')}
                                className={`flex items-center gap-2 px-4 py-1.5 rounded-sm text-xs font-semibold transition-colors ${viewMode === 'calendar' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
                                <CalendarIcon className="w-3.5 h-3.5" /> Calendar View
                            </button>
                        </div>
                    </div>

                    {/* Content Panel */}
                    <motion.div
                        key={viewMode}
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.4, ease: "easeOut" }}
                        className="bg-white border border-slate-200 rounded-sm p-6 shadow-sm overflow-hidden"
                    >
                        {viewMode === 'table' ? (
                            <TableView
                                followUps={followUps}
                                loading={loading}
                                onEdit={setEditingFollowUp}
                                onComplete={handleComplete}
                                onReschedule={handleReschedule}
                                onDelete={handleDelete}
                            />
                        ) : (
                            <CalendarView
                                followUps={followUps}
                                onEdit={setEditingFollowUp}
                                onComplete={handleComplete}
                                onDelete={handleDelete}
                            />
                        )}
                    </motion.div>
                </div>
            </div>

            {/* Edit Modal */}
            <AnimatePresence>
                {editingFollowUp && (
                    <EditFollowUpModal
                        followUp={editingFollowUp}
                        onClose={() => setEditingFollowUp(null)}
                        onSave={handleSaveEdit}
                    />
                )}
            </AnimatePresence>
        </Layout>
    );
}
