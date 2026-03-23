import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Layout from '../../../components/Layout';
import { useAuth } from '../../../contexts/AuthContext';
import { leadsAPI, teamAPI, followupsAPI } from '../../../utils/api';
import toast from 'react-hot-toast';
import {
  Plus,
  Search,
  Filter,
  Pencil,
  Trash2,
  Eye,
  Phone,
  Mail,
  Users,
  MapPin,
  Calendar,
  FileText,
  CheckCircle2,
  Star,
  LayoutGrid,
  List,
  Sparkles,
  Facebook,
  Zap,
  UserPlus,
  Megaphone,
  X,
  RefreshCw,
  MessageSquare,
  MessageCircle,
  PhoneCall,
  Send,
  MoreVertical,
  CheckCircle,
  Clock,
  Circle,
  TrendingUp,
  AlertTriangle,
  SendHorizontal,
  ChevronRight,
  User,
  Activity,
  Briefcase,
  TrendingDown,
  ArrowUpRight,
  ShieldCheck,
  Globe,
  UserCheck,
  Building2,
  Check,
  Loader2,
  BellRing,
  ChevronLeft,
  ChevronDown,
  Download
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../../../components/ui/Dialog";

import ImportLeadsModal from '../../../components/leads/ImportLeadsModal';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';

const stageStatusMapping = {
  'Screening': ['Uncontacted', 'Not Interested', 'Not Responding', 'Dead', 'Qualified'],
  'Sourcing': ['Hot', 'Warm', 'Cold', 'Lost', 'Visit expected', 'Schedule', 'Done'],
  'Walk-in': ['Hot', 'Warm', 'Cold', 'Lost', 'Token expected', 'Re-Walkin'],
  'Closure': ['Hot', 'Warm', 'Cold', 'Lost']
};

const stageColors = {
  'Screening': 'bg-slate-50 text-foreground border-border',
  'Sourcing': 'bg-slate-50 text-foreground border-border',
  'Walk-in': 'bg-slate-50 text-foreground border-border',
  'Closure': 'bg-slate-50 text-foreground border-border'
};

const statusColors = {
  'Uncontacted': 'bg-blue-50 text-blue-700 border-blue-100',
  'Not Interested': 'bg-slate-100 text-slate-500 border-slate-200',
  'Not Responding': 'bg-slate-100 text-slate-500 border-slate-200',
  'Dead': 'bg-slate-100 text-slate-500 border-slate-200',
  'Qualified': 'bg-emerald-50 text-emerald-700 border-emerald-100',
  'Hot': 'bg-orange-50 text-orange-700 border-orange-100',
  'Warm': 'bg-amber-50 text-amber-700 border-amber-100',
  'Cold': 'bg-blue-50 text-blue-700 border-blue-100',
  'Lost': 'bg-slate-100 text-slate-500 border-slate-200',
  'Visit expected': 'bg-purple-50 text-purple-700 border-purple-100',
  'Schedule': 'bg-cyan-50 text-cyan-700 border-cyan-100',
  'Done': 'bg-emerald-50 text-emerald-700 border-emerald-100',
  'Token expected': 'bg-amber-50 text-amber-700 border-amber-100',
  'Re-Walkin': 'bg-indigo-50 text-indigo-700 border-indigo-100'
};

// Modal Component for Schedule Follow-Up
const ScheduleFollowUpModal = ({ isOpen, onClose, onSchedule, lead }) => {
  const today = new Date().toISOString().split('T')[0];
  const nowTime = new Date().toTimeString().slice(0, 5);
  const [form, setForm] = useState({
    follow_up_date: today,
    follow_up_time: nowTime,
    notes: '',
    reminder_minutes: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setForm({ follow_up_date: today, follow_up_time: nowTime, notes: '', reminder_minutes: '' });
    }
  }, [isOpen, today, nowTime]);

  if (!isOpen) return null;

  const reminderOptions = [
    { label: 'No reminder', value: '' },
    { label: '15 minutes before', value: 15 },
    { label: '30 minutes before', value: 30 },
    { label: '1 hour before', value: 60 },
    { label: '1 day before', value: 1440 },
  ];

  const handleSubmit = async () => {
    if (!form.follow_up_date || !form.follow_up_time) {
      toast.error('Please select a date and time');
      return;
    }
    setLoading(true);
    try {
      await onSchedule(lead, form);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px] p-0 overflow-hidden rounded-sm border-slate-200 shadow-lg">
        <DialogHeader className="p-6 pb-0">
          <div className="flex items-center gap-4">
            <div className="p-2.5 rounded-sm bg-slate-50 border border-slate-200">
              <BellRing className="w-5 h-5 text-slate-700" />
            </div>
            <div>
              <DialogTitle className="text-slate-900 font-semibold text-lg">Schedule follow-up</DialogTitle>
              <p className="text-slate-500 text-sm mt-0.5">For: <span className="text-slate-900 font-medium">{lead?.name || lead?.phone}</span></p>
            </div>
          </div>
        </DialogHeader>

        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700">Date</label>
              <input
                type="date"
                value={form.follow_up_date}
                min={today}
                onChange={e => setForm(f => ({ ...f, follow_up_date: e.target.value }))}
                className="w-full bg-white border border-slate-200 rounded-sm px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-1 focus:ring-primary transition-all shadow-sm"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700">Time</label>
              <input
                type="time"
                value={form.follow_up_time}
                onChange={e => setForm(f => ({ ...f, follow_up_time: e.target.value }))}
                className="w-full bg-white border border-slate-200 rounded-sm px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-1 focus:ring-primary transition-all shadow-sm"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-700">Notes</label>
            <textarea
              value={form.notes}
              onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
              placeholder="Add follow-up context..."
              rows={3}
              className="w-full bg-white border border-slate-200 rounded-sm px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-primary transition-all resize-none shadow-sm"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-700">Reminder</label>
            <select
              value={form.reminder_minutes}
              onChange={e => setForm(f => ({ ...f, reminder_minutes: e.target.value }))}
              className="w-full bg-white border border-slate-200 rounded-sm px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-1 focus:ring-primary transition-all shadow-sm"
            >
              {reminderOptions.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="p-6 pt-0 flex gap-2">
          <Button
            variant="outline"
            onClick={onClose}
            className="flex-1 rounded-sm h-9 text-sm font-medium border-slate-300 text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={loading}
            className="flex-1 rounded-sm h-9 bg-primary hover:bg-blue-600 text-white text-sm font-medium shadow-sm transition-colors"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Schedule'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// Modal Component for Assignment
const AssignModal = ({ isOpen, onClose, onAssign, lead, members }) => {
  const [selectedMember, setSelectedMember] = useState('');

  useEffect(() => {
    if (isOpen) {
      setSelectedMember(lead?.assigned_to?._id || lead?.assigned_to || '');
    }
  }, [isOpen, lead]);

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px] p-0 overflow-hidden rounded-sm border-slate-200 shadow-lg">
        <DialogHeader className="p-6 pb-0">
          <div className="flex items-center gap-4">
            <div className="p-2.5 rounded-sm bg-slate-50 border border-slate-200">
              <UserPlus className="w-5 h-5 text-slate-700" />
            </div>
            <div>
              <DialogTitle className="text-slate-900 font-semibold text-lg">Assign lead</DialogTitle>
              <p className="text-slate-500 text-sm mt-0.5">For: <span className="text-slate-900 font-medium">{lead?.name || lead?.phone}</span></p>
            </div>
          </div>
        </DialogHeader>

        <div className="p-6 space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-700">Team member</label>
            <select
              value={selectedMember}
              onChange={(e) => setSelectedMember(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-sm px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-1 focus:ring-primary transition-all shadow-sm"
            >
              <option value="">Select a member...</option>
              {members.map(member => (
                <option key={member.user_id} value={member.user_id}>
                  {member.name}
                </option>
              ))}
            </select>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed font-medium">
            Assigning this lead will transfer ownership and notify the selected team member.
          </p>
        </div>

        <div className="p-6 pt-0 flex gap-2">
          <Button
            variant="outline"
            onClick={onClose}
            className="flex-1 rounded-sm h-9 text-sm font-medium border-slate-300 hover:bg-slate-50 text-slate-700"
          >
            Cancel
          </Button>
          <Button
            onClick={() => onAssign(lead.id, selectedMember)}
            className="flex-1 rounded-sm h-9 bg-primary hover:bg-blue-600 text-white text-sm font-medium shadow-sm transition-colors"
          >
            {selectedMember ? 'Assign' : 'Unassign'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// Stats Card Component
const StatsCard = ({ title, value, icon: Icon, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.3, delay }}
    className="bg-white border border-slate-200 rounded-sm p-4 shadow-sm hover:shadow-md transition-shadow group"
  >
    <div className="flex items-center gap-4">
      <div className="h-10 w-10 rounded-sm bg-slate-50 flex items-center justify-center text-primary group-hover:bg-blue-50 transition-colors duration-300 border border-slate-100">
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="text-xs font-semibold text-slate-500 mb-0.5 uppercase tracking-wider">{title}</p>
        <p className="text-xl font-bold text-slate-900">{value}</p>
      </div>
    </div>
  </motion.div>
);

// Lead Card Component
const LeadCard = ({ lead, onEdit, onDelete, onView, onStatusChange, onAssign, canEdit, index }) => {
  const isMetaLead = lead.source === 'Facebook Ads' || (lead.tags && lead.tags.includes('Meta'));

  const handleStageChange = async (e) => {
    e.stopPropagation();
    if (!canEdit) {
      toast.error("You don't have permission to edit this lead");
      return;
    }
    const newStage = e.target.value;
    const defaultStatus = stageStatusMapping[newStage][0];
    onStatusChange(lead, defaultStatus, newStage);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-sm p-5 hover:border-primary/20 shadow-sm transition-all group relative">
      <div className="flex flex-col sm:flex-row justify-between items-start mb-4 gap-4 relative z-10">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-sm bg-slate-50 flex items-center justify-center border border-slate-200 text-slate-700 font-semibold text-base group-hover:bg-white transition-all flex-shrink-0">
            {lead.name?.charAt(0)?.toUpperCase() || '?'}
          </div>
          <div className="min-w-0">
            <h4 className="text-slate-900 font-semibold text-sm truncate max-w-[180px]" title={lead.name}>{lead.name || 'Anonymous lead'}</h4>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              {isMetaLead && (
                <span className="flex items-center gap-1.5 text-[9px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-sm border border-blue-100 uppercase tracking-tighter">
                  Meta ads
                </span>
              )}
              <select
                value={lead.stage || 'Screening'}
                onChange={handleStageChange}
                onClick={(e) => e.stopPropagation()}
                disabled={!canEdit}
                className="inline-flex items-center px-2 py-0.5 rounded-sm text-[9px] font-semibold border bg-slate-50 border-slate-200 text-slate-600 cursor-pointer focus:outline-none focus:border-primary transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm uppercase tracking-tighter"
              >
                {Object.keys(stageStatusMapping).map(stage => (
                  <option key={stage} value={stage}>
                    {stage}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
        <div className="sm:opacity-0 group-hover:opacity-100 transition-all duration-300 flex gap-1 bg-white p-1 rounded-sm border border-slate-200 self-end sm:self-auto shadow-sm">
          <button onClick={() => onAssign(lead)} className="p-1.5 text-slate-400 hover:text-primary hover:bg-slate-50 rounded-sm transition-all" title="Assign lead">
            <UserPlus className="h-3.5 w-3.5" />
          </button>
          {canEdit && (
            <button onClick={() => onEdit(lead)} className="p-1.5 text-slate-400 hover:text-primary hover:bg-slate-50 rounded-sm transition-all">
              <Pencil className="h-3.5 w-3.5" />
            </button>
          )}
          <button onClick={() => onDelete(lead)} className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-slate-50 rounded-sm transition-all">
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="space-y-3 pt-4 border-t border-slate-100 relative z-10">
        <div className="flex items-center text-xs font-medium text-slate-600 hover:text-primary transition-colors cursor-pointer group/phone">
          <div className="w-7 h-7 rounded-sm bg-slate-50 flex items-center justify-center mr-3 border border-slate-200 group-hover/phone:bg-white transition-all">
            <Phone className="h-3.5 w-3.5" />
          </div>
          {lead.phone || 'No phone'}
        </div>
        <div className="flex items-center text-xs font-medium text-slate-400">
          <div className="w-7 h-7 rounded-sm bg-slate-50 flex items-center justify-center mr-3 border border-slate-200 text-slate-400">
            <MapPin className="h-3.5 w-3.5" />
          </div>
          <span className="truncate">{lead.location || 'Location not set'}</span>
        </div>
        {lead.assigned_to && (
          <div className="flex items-center text-[10px] font-semibold uppercase tracking-wider text-primary mt-2 bg-blue-50/50 p-2 rounded-sm border border-blue-100/50">
            <Users className="h-3.5 w-3.5 mr-2.5" />
            Assigned: {lead.assigned_to.name || 'Team member'}
          </div>
        )}

        <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">
          <span className="text-[10px] text-slate-400 font-semibold flex items-center gap-2 uppercase tracking-wider">
            <Calendar className="h-3.5 w-3.5" />
            {(lead.created_at || lead.createdAt) ? format(new Date(lead.created_at || lead.createdAt), 'MMM dd, yyyy') : 'N/A'}
          </span>
          <Button onClick={onView} variant="ghost" className="h-8 px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-700 hover:bg-slate-50 rounded-sm transition-all border border-slate-200 hover:border-slate-300">
            Details <Eye className="h-3.5 w-3.5 ml-2" />
          </Button>
        </div>
      </div>
    </div>
  );
};

// --- NEW DESIGN COMPONENTS ---

const CommunicationButton = ({ icon: Icon, label, color, onClick, sublabel }) => (
  <button
    onClick={onClick}
    className={`flex flex-col items-center justify-center p-3 sm:p-4 rounded-sm border border-slate-200 bg-white hover:bg-slate-50 transition-all active:scale-[0.98] group relative overflow-hidden shadow-sm hover:shadow-md h-full w-full`}
  >
    <div className="relative z-10 flex flex-col items-center w-full">
      <div className={`p-2 sm:p-3 rounded-sm bg-slate-50 mb-3 group-hover:bg-white border border-slate-100 transition-all duration-300 ${color?.split(' ')[1] || 'text-slate-700'}`}>
        <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
      </div>
      <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-center leading-none text-slate-700">{label}</span>
      {sublabel && <span className="text-[8px] sm:text-[9px] text-slate-400 mt-2 font-bold uppercase tracking-tight">{sublabel}</span>}
    </div>
  </button>
);

const LeadListItem = ({ lead, isSelected, onClick }) => {
  const score = lead.ai_score || lead.lead_score || 0;
  const createdAt = lead.created_at || lead.createdAt;
  const createdDisplay = createdAt ? format(new Date(createdAt), 'dd MMM yyyy, hh:mm a') : 'N/A';
  const campaignDisplay = lead.campaign_name || 'N/A';

  const scoreStyles = score > 80
    ? { text: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-100' }
    : score > 50
      ? { text: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-100' }
      : { text: 'text-rose-700', bg: 'bg-rose-50', border: 'border-rose-100' };

  return (
    <motion.div
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -1 }}
      onClick={onClick}
      className={`group relative flex flex-col lg:flex-row lg:items-center p-3 rounded-sm border transition-all cursor-pointer select-none ${isSelected
        ? 'bg-slate-50 border-primary/20 shadow-sm'
        : 'bg-white border-transparent hover:bg-slate-50 hover:border-slate-200 hover:shadow-sm'
        }`}
    >
      <div className="lg:w-[30%] flex items-center gap-3 mb-2 lg:mb-0">
        {isSelected && (
          <div className="absolute left-0 top-2 bottom-2 w-1 bg-primary rounded-r-sm" />
        )}

        <div className={`relative flex-shrink-0 w-8 h-8 rounded-sm flex items-center justify-center font-semibold text-sm transition-all ${isSelected ? 'bg-primary text-white shadow-sm' : 'bg-slate-100 text-slate-500 border border-slate-200 group-hover:bg-white group-hover:text-slate-900'
          }`}>
          {lead.name?.charAt(0)?.toUpperCase() || '?'}
        </div>

        <div className="flex-1 min-w-0">
          <h4 className={`text-xs font-semibold truncate tracking-tight ${isSelected ? 'text-slate-900' : 'text-slate-700 group-hover:text-slate-900'
            }`}>
            {lead.name || 'Anonymous lead'}
          </h4>
          <p className="text-[10px] text-slate-400 font-semibold mt-0.5 truncate">
            {lead.phone || 'No phone'}
          </p>
        </div>
      </div>

      <div className="lg:w-[18%] flex flex-col mb-2 lg:mb-0 lg:px-4 text-left">
        <span className="lg:hidden text-[9px] text-slate-400 font-semibold uppercase tracking-wider mb-1">Campaign</span>
        <span className="text-[10px] text-slate-600 font-semibold tracking-wide truncate">{campaignDisplay}</span>
      </div>

      <div className="lg:w-[18%] flex flex-col mb-2 lg:mb-0 lg:px-4 text-left">
        <span className="lg:hidden text-[9px] text-slate-400 font-semibold uppercase tracking-wider mb-1">Created</span>
        <span className="text-[10px] text-slate-400 font-semibold tracking-wide">{createdDisplay}</span>
      </div>

      <div className="lg:w-[12%] flex flex-col mb-2 lg:mb-0 lg:px-4">
        <span className="lg:hidden text-[9px] text-slate-400 font-semibold uppercase tracking-wider mb-1">Stage</span>
        <span className={`text-[9px] font-semibold uppercase tracking-tight px-2 py-0.5 rounded-sm border w-fit ${stageColors[lead.stage] || 'bg-slate-50 text-slate-500 border-slate-200'}`}>
          {lead.stage || 'Screening'}
        </span>
      </div>

      <div className="lg:w-[12%] flex flex-col mb-2 lg:mb-0 lg:px-4 text-left">
        <span className="lg:hidden text-[9px] text-slate-400 font-semibold uppercase tracking-wider mb-1">Status</span>
        <span className="text-[9px] text-slate-400 font-semibold uppercase tracking-tight truncate">{lead.status || 'Uncontacted'}</span>
      </div>

      <div className="lg:w-[10%] flex flex-col mb-2 lg:mb-0 lg:px-4">
        <span className="lg:hidden text-[9px] text-slate-400 font-semibold uppercase tracking-wider mb-1">Score</span>
        <div className="flex items-center">
          <div className={`px-1.5 py-0.5 rounded-sm border text-[9px] font-bold tracking-tight shadow-sm ${scoreStyles.bg} ${scoreStyles.text} ${scoreStyles.border}`}>
            {score}
          </div>
        </div>
      </div>

      <div className="lg:w-[6%] flex justify-end items-center mt-2 lg:mt-0">
        <div className={`p-1 rounded-sm transition-all ${isSelected ? 'bg-primary/10 text-primary' : 'bg-slate-100 text-slate-400 group-hover:bg-primary/10 group-hover:text-primary'}`}>
          <ChevronRight className="h-3.5 w-3.5" />
        </div>
      </div>
    </motion.div>
  );
};

const LeadDetailPane = ({ lead, onEdit, onStatusChange, teamMembers, onAssign, onScheduleFollowUp, canEdit, onUpdate }) => {
  if (!lead) return (
    <div className="h-full flex flex-col items-center justify-center text-slate-400">
      <Users className="h-12 w-12 mb-4 opacity-20" />
      <p className="text-sm font-semibold uppercase tracking-wider">Select a lead to view details</p>
    </div>
  );

  const score = lead.ai_score || lead.lead_score || 0;
  const isMetaLead = lead.source === 'Facebook Ads' || (lead.tags && lead.tags.includes('Meta'));

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    phone: '',
    email: '',
    location: '',
    budget_min: '',
    budget_max: '',
    property_type: '',
    status: '',
    stage: '',
    form_name: '',
    campaign_name: ''
  });
  const [noteContent, setNoteContent] = useState('');

  const handleAddNote = async () => {
    if (!noteContent.trim()) return;
    try {
      const content = noteContent;
      setNoteContent('');
      await leadsAPI.addNote(lead.id, content);
      toast.success('Note added');
      const res = await leadsAPI.getLead(lead.id);
      if (res.data?.success && onUpdate) {
        onUpdate(res.data.data);
      }
    } catch (err) {
      toast.error('Failed to add note');
      console.error(err);
    }
  };

  useEffect(() => {
    if (lead) {
      setEditForm({
        name: lead.name || '',
        phone: lead.phone || '',
        email: lead.email || '',
        location: lead.location || '',
        budget_min: lead.budget_min || 0,
        budget_max: lead.budget_max || 0,
        property_type: lead.property_type || lead.custom_fields?.p_type || 'Residential',
        status: lead.status || 'Uncontacted',
        stage: lead.stage || 'Screening',
        form_name: lead.form_name || '',
        campaign_name: lead.campaign_name || ''
      });
      setIsEditing(false);
    }
  }, [lead?.id]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const res = await leadsAPI.updateLead(lead.id, editForm);
      if (res.data?.success) {
        toast.success("Lead details updated");
        const freshLead = await leadsAPI.getLead(lead.id);
        if (freshLead.data?.success) {
          setIsEditing(false);
          if (onUpdate) {
            onUpdate(freshLead.data.data);
          } else {
            onStatusChange(lead, lead.status, lead.stage);
          }
        }
      }
    } catch (err) {
      toast.error("Failed to update lead");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="h-full flex flex-col animate-in fade-in duration-300">
      <div className="flex flex-col gap-6 mb-8 pb-8 border-b border-slate-100">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            {onUpdate && (
              <Button
                variant="outline"
                onClick={() => onUpdate({ isListCollapsed: false })}
                className="h-9 w-9 p-0 rounded-sm bg-white border border-slate-200 text-slate-400 hover:text-primary transition-all shadow-sm"
                title="Back to list"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
            )}

            <div className="h-14 w-14 rounded-sm bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-700 font-semibold text-xl shadow-sm">
              {lead.name?.charAt(0)?.toUpperCase() || '?'}
            </div>

            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-3">
                {isEditing ? (
                  <input
                    type="text"
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    className="bg-muted border border-border rounded-lg px-3 py-1 text-xl font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 w-full sm:w-auto"
                  />
                ) : (
                  <h2 className="text-xl font-semibold text-slate-900 tracking-tight">{lead.name || 'Anonymous lead'}</h2>
                )}

                <div className={`px-2 py-0.5 rounded-sm border text-[10px] font-bold tracking-tight uppercase flex items-center gap-1.5 shadow-sm ${score > 80 ? 'bg-emerald-50 border-emerald-100 text-emerald-700' :
                  score > 50 ? 'bg-amber-50 border-amber-100 text-amber-700' :
                    'bg-rose-50 border-rose-100 text-rose-700'
                  }`}>
                  <Sparkles className="h-3 w-3 opacity-50" />
                  Score: {score}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-2">
                <span className="text-sm text-slate-500 font-medium flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-primary" />
                  {isEditing ? (
                    <input
                      type="text"
                      value={editForm.location}
                      onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                      className="bg-white border border-slate-200 rounded-sm px-2 py-0.5 text-sm font-medium text-slate-900 outline-none focus:border-primary w-[140px]"
                    />
                  ) : (
                    lead.location || 'No location'
                  )}
                </span>

                <div className="w-px h-3 bg-slate-200" />

                <span className={`px-2 py-0.5 rounded-sm text-[9px] font-bold uppercase tracking-wider border flex items-center gap-2 ${statusColors[lead.status] || 'bg-slate-50 text-slate-500 border-slate-200'}`}>
                  <div className="w-1 h-1 rounded-full bg-current" />
                  {lead.status}
                </span>

                <div className="w-px h-3 bg-slate-200" />

                <span className="px-2 py-0.5 rounded-sm text-[9px] font-bold uppercase tracking-wider bg-slate-50 text-slate-400 border border-slate-200 flex items-center gap-2">
                  {lead.source?.includes('Facebook') ? <Facebook className="h-3 w-3" /> : <Globe className="h-3 w-3" />}
                  {lead.source || 'Direct'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 p-1 rounded-sm border border-slate-200 bg-white shadow-sm flex-wrap">
            {canEdit && (
              <div className="flex items-center gap-2 bg-slate-50 px-2 py-0.5 rounded-sm border border-slate-200 mr-2">
                <select
                  value={isEditing ? editForm.stage : lead.stage}
                  onChange={async (e) => {
                    const newStage = e.target.value;
                    const newStatus = stageStatusMapping[newStage][0];
                    if (isEditing) {
                      setEditForm({ ...editForm, stage: newStage, status: newStatus });
                    } else {
                      if (onUpdate) onUpdate({ ...lead, stage: newStage, status: newStatus });
                      try {
                        await leadsAPI.updateLead(lead.id, { stage: newStage, status: newStatus });
                        toast.success('Stage updated');
                      } catch (error) {
                        toast.error('Failed to update stage');
                        if (onUpdate) onUpdate(lead);
                      }
                    }
                  }}
                  className="bg-transparent border-0 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-700 focus:outline-none cursor-pointer"
                >
                  {Object.keys(stageStatusMapping).map(stg => (
                    <option key={stg} value={stg}>{stg}</option>
                  ))}
                </select>

                <span className="text-[10px] text-slate-300">/</span>

                <select
                  value={isEditing ? editForm.status : lead.status}
                  onChange={async (e) => {
                    const newStatus = e.target.value;
                    if (isEditing) {
                      setEditForm({ ...editForm, status: newStatus });
                    } else {
                      if (onUpdate) onUpdate({ ...lead, status: newStatus });
                      try {
                        await leadsAPI.updateLead(lead.id, { status: newStatus });
                        toast.success('Status updated');
                      } catch (error) {
                        toast.error('Failed to update status');
                        if (onUpdate) onUpdate(lead);
                      }
                    }
                  }}
                  className={`bg-transparent border-0 py-1 text-[10px] font-bold uppercase tracking-wider focus:outline-none cursor-pointer ${statusColors[lead.status] ? (statusColors[lead.status].split(' ')[1] || 'text-slate-700') : 'text-slate-700'}`}
                >
                  {(stageStatusMapping[isEditing ? editForm.stage : lead.stage] || ["Screening"]).map(stt => (
                    <option key={stt} value={stt}>{stt}</option>
                  ))}
                </select>
              </div>
            )}
            {canEdit && (
              <>
                {isEditing ? (
                  <div className="flex items-center gap-2">
                    <Button
                      onClick={() => setIsEditing(false)}
                      variant="ghost"
                      className="h-8 text-[10px] font-semibold uppercase tracking-wider px-3 hover:bg-slate-50 text-slate-400"
                    >
                      <X className="h-3.5 w-3.5 mr-2" /> Cancel
                    </Button>
                    <Button
                      onClick={handleSave}
                      disabled={isSaving}
                      className="h-8 bg-primary hover:bg-blue-600 text-white text-[10px] font-semibold uppercase tracking-wider px-4 rounded-sm shadow-sm transition-all border-0"
                    >
                      {isSaving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5 mr-2" />}
                      Save
                    </Button>
                  </div>
                ) : (
                  <Button
                    onClick={() => setIsEditing(true)}
                    variant="ghost"
                    className="h-8 text-[10px] font-semibold uppercase tracking-wider px-3 hover:bg-slate-50 text-slate-600 rounded-sm"
                  >
                    <Pencil className="h-3.5 w-3.5 mr-2 text-primary" /> Edit
                  </Button>
                )}
              </>
            )}

            <div className="w-px h-5 bg-slate-200 mx-1" />

            <Button
              onClick={() => onScheduleFollowUp && onScheduleFollowUp(lead)}
              className="h-8 bg-primary hover:bg-blue-600 text-white text-[10px] font-semibold uppercase tracking-wider px-4 rounded-sm shadow-sm transition-all flex items-center gap-2 border-0"
            >
              <BellRing className="h-3.5 w-3.5" /> Schedule
            </Button>
          </div>
        </div>
      </div>


      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 overflow-y-auto pr-2 custom-scrollbar pb-10">
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-sm p-6 relative overflow-hidden group/card shadow-sm">
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-6 flex items-center gap-2">
              <Building2 className="h-4 w-4" />
              Property requirements
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 sm:gap-6 relative z-10">
              <div className="space-y-1.5 min-w-0">
                <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Interest</p>
                {isEditing ? (
                  <div className="flex flex-col gap-2 mt-1">
                    <select
                      value={editForm.property_type}
                      onChange={(e) => setEditForm({ ...editForm, property_type: e.target.value })}
                      className="bg-white border border-slate-200 rounded-sm px-3 py-2 text-sm font-medium text-slate-900 focus:outline-none focus:border-primary"
                    >
                      <option value="Residential">Residential</option>
                      <option value="Commercial">Commercial</option>
                      <option value="Industrial">Industrial</option>
                      <option value="Plot">Plot</option>
                    </select>
                  </div>
                ) : (
                  <p className="text-sm font-semibold text-slate-900 leading-tight">
                    {lead.location || 'Not specified'} <br /><span className="text-primary font-medium">{lead.property_type || lead.custom_fields?.p_type || 'Residential'}</span>
                  </p>
                )}
              </div>
              <div className="space-y-1.5 sm:text-right min-w-0">
                <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Budget</p>
                {isEditing ? (
                  <div className="flex flex-col sm:flex-row gap-2 sm:justify-end mt-1">
                    <input
                      type="number"
                      value={editForm.budget_min}
                      onChange={(e) => setEditForm({ ...editForm, budget_min: e.target.value })}
                      className="bg-white border border-slate-200 rounded-sm px-3 py-2 text-sm font-medium text-slate-900 focus:outline-none focus:border-primary w-full sm:w-28 sm:text-right"
                      placeholder="Min"
                    />
                    <span className="text-slate-400 self-center hidden sm:inline">-</span>
                    <input
                      type="number"
                      value={editForm.budget_max}
                      onChange={(e) => setEditForm({ ...editForm, budget_max: e.target.value })}
                      className="bg-white border border-slate-200 rounded-sm px-3 py-2 text-sm font-medium text-slate-900 focus:outline-none focus:border-primary w-full sm:w-28 sm:text-right"
                      placeholder="Max"
                    />
                  </div>
                ) : (
                  <p className="text-lg font-bold text-slate-900 tracking-tight">
                    ₹{lead.budget_min?.toLocaleString() || '0'} - ₹{lead.budget_max?.toLocaleString() || 'Ask'}
                  </p>
                )}
              </div>
              <div className="space-y-1.5 min-w-0">
                <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Source</p>
                <div className="flex flex-col gap-1.5 mt-1">
                  <div className="flex items-center gap-2">
                    <div className="h-6 w-6 rounded-sm bg-slate-100 flex items-center justify-center border border-slate-200">
                      <Globe className="h-3.5 w-3.5 text-slate-500" />
                    </div>
                    <span className="text-[10px] font-bold text-slate-700 uppercase tracking-wider">{lead.source || 'Direct'}</span>
                  </div>
                  {lead.form_name && (
                    <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-sm px-2 py-0.5 w-fit max-w-full">
                      <FileText className="h-3 w-3 text-primary shrink-0" />
                      <span className="text-[9px] text-slate-600 font-bold uppercase tracking-wider truncate">
                        {lead.form_name}
                      </span>
                    </div>
                  )}
                </div>
              </div>
              <div className="space-y-1.5 sm:text-right min-w-0">
                <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Priority</p>
                <div className="flex items-center sm:justify-end gap-2 mt-1">
                  <span className={`px-2 py-0.5 rounded-sm text-[9px] font-bold uppercase tracking-wider border shadow-sm ${score > 70 ? 'bg-orange-50 border-orange-100 text-orange-600' : 'bg-slate-50 border-slate-200 text-slate-400'
                    }`}>
                    {score > 70 ? 'High intent' : 'Normal'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-sm p-5 shadow-sm hover:border-slate-300/50 transition-colors relative overflow-hidden group/comm text-left">
            <h4 className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-5 flex items-center gap-2">
              <PhoneCall className="h-4 w-4" />
              Communication
            </h4>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 relative z-10">
              {[
                { icon: MessageSquare, label: 'WhatsApp', sub: 'Chat', color: 'bg-emerald-50 text-emerald-600 border-emerald-100', action: () => window.open(`https://wa.me/${lead.phone}`, '_blank') },
                { icon: Phone, label: 'Call', sub: 'Dialer', color: 'bg-blue-50 text-blue-600 border-blue-100', action: () => window.location.href = `tel:${lead.phone}` },
                { icon: MessageCircle, label: 'SMS', sub: 'Message', color: 'bg-amber-50 text-amber-600 border-amber-100', action: () => toast.success('Opening SMS...') },
                { icon: Mail, label: 'Email', sub: 'External', color: 'bg-slate-50 text-slate-600 border-slate-200', action: () => window.location.href = `mailto:${lead.email}` },
              ].map((btn, i) => (
                <button
                  key={i}
                  onClick={btn.action}
                  className={`flex flex-col items-center justify-center p-3 rounded-sm border border-slate-200 bg-white hover:bg-slate-50 transition-all active:scale-[0.98] group/btn shadow-sm`}
                >
                  <div className={`p-2 rounded-sm bg-slate-50 mb-2 group-hover/btn:scale-110 transition-transform duration-300 ${btn.color.split(' ')[1]}`}>
                    <btn.icon className="h-4 w-4" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-center text-slate-700">{btn.label}</span>
                  <span className="text-[8px] text-slate-400 mt-1 font-bold uppercase tracking-tight">{btn.sub}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-sm p-6 space-y-4 shadow-sm text-left">
            <h4 className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
              <UserCheck className="h-4 w-4" />
              Contact details
            </h4>
            <div className="grid grid-cols-1 gap-2">
              <div className="flex items-center justify-between p-3 bg-slate-50/50 rounded-sm border border-slate-100 group/row">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-8 w-8 shrink-0 rounded-sm bg-white border border-slate-200 flex items-center justify-center text-slate-400">
                    <User className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider leading-none mb-1">Name</p>
                    <p className="text-xs font-bold text-slate-700 truncate">{lead.name || 'Anonymous'}</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between p-3 bg-slate-50/50 rounded-sm border border-slate-100 group/row">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-8 w-8 shrink-0 rounded-sm bg-white border border-slate-200 flex items-center justify-center text-slate-400">
                    <Phone className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider leading-none mb-1">Phone</p>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editForm.phone}
                        onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                        className="bg-white border border-slate-200 rounded-sm px-2 py-0.5 text-xs font-semibold text-slate-700 focus:outline-none focus:border-primary w-full"
                      />
                    ) : (
                      <p className="text-xs font-bold text-slate-700 truncate">{lead.phone || 'No phone'}</p>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between p-3 bg-slate-50/50 rounded-sm border border-slate-100 group/row">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-8 w-8 shrink-0 rounded-sm bg-white border border-slate-200 flex items-center justify-center text-slate-400">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider leading-none mb-1">Email</p>
                    {isEditing ? (
                      <input
                        type="email"
                        value={editForm.email}
                        onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                        className="bg-white border border-slate-200 rounded-sm px-2 py-0.5 text-xs font-semibold text-slate-700 focus:outline-none focus:border-primary w-full"
                      />
                    ) : (
                      <p className="text-xs font-bold text-slate-700 truncate">{lead.email || 'No email'}</p>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between p-3 bg-slate-50/50 rounded-sm border border-slate-100 group/row">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-8 w-8 shrink-0 rounded-sm bg-white border border-slate-200 flex items-center justify-center text-slate-400">
                    <Megaphone className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider leading-none mb-1">Attribution</p>
                    {isEditing ? (
                      <div className="flex flex-col gap-2 mt-1">
                        <input
                          type="text"
                          value={editForm.form_name}
                          onChange={(e) => setEditForm({ ...editForm, form_name: e.target.value })}
                          className="bg-white border border-slate-200 rounded-sm px-2 py-0.5 text-[10px] font-bold text-slate-700 focus:outline-none focus:border-primary w-full"
                        />
                      </div>
                    ) : (
                      <div className="flex flex-col min-w-0">
                        <p className="text-xs font-bold text-slate-700 truncate">{lead.form_name || 'Direct / Organic'}</p>
                        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tight truncate">{lead.campaign_name || 'General'}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-sm p-5 shadow-sm hover:border-slate-300/50 transition-colors text-left">
            <h4 className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-5 flex items-center gap-2">
              <Building2 className="h-4 w-4" />
              Property analysis
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="bg-slate-50 p-3 rounded-sm border border-slate-100">
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <Globe className="h-3 w-3" /> Location interest
                  </p>
                  <p className="text-xs font-bold text-slate-700 flex items-center gap-2">
                    {lead.location_interest || 'Not specified'}
                  </p>
                </div>

                <div className="bg-slate-50 p-3 rounded-sm border border-slate-100">
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <FileText className="h-3 w-3" /> Configuration
                  </p>
                  <p className="text-xs font-bold text-slate-700">
                    {lead.configuration_interest || 'Not specified'}
                  </p>
                </div>
              </div>

              <div className="flex flex-col justify-center items-center bg-blue-50/30 rounded-sm border border-blue-100/50 p-4 border-dashed relative overflow-hidden">
                <div className="relative z-10 text-center">
                  <p className="text-[9px] text-primary font-bold uppercase tracking-wider mb-2">Budget range</p>
                  <div className="flex items-baseline gap-1">
                    <span className="text-xs font-medium text-primary/60">₹</span>
                    <span className="text-3xl font-bold text-slate-900 tracking-tight">
                      {lead.budget_range || '0.00'}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center gap-2 bg-white px-3 py-1 rounded-sm border border-slate-200 shadow-sm">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Market alignment: High</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-sm p-5 shadow-sm hover:border-slate-300/50 transition-colors text-left">
            <h4 className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-5 flex items-center gap-2">
              <Users className="h-4 w-4" />
              Ownership
            </h4>

            <div className="grid grid-cols-1 gap-4">
              <div className="flex flex-col p-5 bg-slate-50/50 rounded-sm border border-slate-100 group/row hover:bg-slate-50 transition-all gap-5 justify-between h-full">
                <div className="flex items-start gap-4 flex-1">
                  <div className="h-10 w-10 shrink-0 rounded-sm bg-white border border-slate-200 flex items-center justify-center text-slate-400 group-hover/row:text-primary transition-colors">
                    <Users className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider leading-none mb-2 truncate">Assigned to</p>
                    <p className="text-[14px] font-bold text-slate-900 tracking-tight truncate">
                      {lead.assigned_to?.name || 'Unassigned'}
                    </p>
                  </div>
                </div>
                <Button
                  onClick={() => onAssign(lead)}
                  variant="outline"
                  className="h-10 w-full text-[10px] font-bold uppercase tracking-wider bg-white hover:bg-slate-50 text-slate-700 border-slate-200 rounded-sm transition-all flex items-center justify-center gap-2 shadow-sm"
                >
                  {lead.assigned_to ? 'Change owner' : 'Assign owner'}
                </Button>
              </div>
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-sm p-6 flex flex-col h-[650px] shadow-sm group/sync overflow-hidden text-left">
            <div className="flex items-center justify-between mb-8">
              <h4 className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-2.5">
                <div className="h-2 w-2 rounded-full bg-primary" />
                Activity stream
              </h4>
              <span className="bg-slate-50 text-slate-400 px-2.5 py-1 rounded-sm border border-slate-100 text-[8px] font-bold uppercase tracking-wider">
                Live updates
              </span>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-6 relative z-10">
              {lead.activity_logs && lead.activity_logs.length > 0 ? (
                lead.activity_logs.slice().reverse().map((log, index) => (
                  <div key={index} className="relative pl-10 group/log">
                    <div className="absolute left-[13px] top-0 bottom-0 w-px bg-slate-100 group-hover/log:bg-primary/20 transition-all duration-500" />
                    <div className={`absolute left-0 top-0 h-[26px] w-[26px] rounded-sm bg-white border border-slate-200 flex items-center justify-center z-10 shadow-sm transition-all duration-300 group-hover/log:scale-105 ${log.type === 'note' ? 'text-primary' :
                      log.type === 'status_change' ? 'text-emerald-600' :
                        'text-slate-400'
                      }`}>
                      {log.type === 'note' ? <Pencil className="h-3 w-3" /> :
                        log.type === 'status_change' ? <TrendingUp className="h-3 w-3" /> :
                          <User className="h-3 w-3" />}
                    </div>
                    <div className="bg-slate-50/50 border border-slate-100 rounded-sm p-4 group-hover/log:bg-slate-50 transition-all shadow-sm">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[9px] font-bold text-slate-700 uppercase tracking-wider leading-none">
                          {log.user_id?.name || 'System'}
                        </span>
                        <span className="text-[8px] text-slate-400 font-bold uppercase tracking-tighter">
                          {format(new Date(log.created_at), 'MMM dd | HH:mm')}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 leading-relaxed font-normal">
                        {log.content}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="h-full flex flex-col items-center justify-center opacity-30">
                  <Activity className="h-12 w-12 mb-4 text-slate-400" />
                  <p className="text-[9px] uppercase font-bold tracking-wider text-slate-400">No activity recorded</p>
                </div>
              )}
            </div>

            <div className="mt-8">
              <div className="relative group/input">
                <input
                  type="text"
                  placeholder="Type a note or activity log..."
                  className="w-full bg-white border border-slate-200 rounded-sm pl-5 pr-14 py-4 text-sm text-slate-900 placeholder-slate-300 focus:outline-none focus:border-primary transition-all shadow-sm"
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleAddNote();
                    }
                  }}
                />
                <button
                  onClick={handleAddNote}
                  className="absolute right-2 top-2 h-10 w-10 bg-primary text-white rounded-sm hover:bg-blue-600 transition-all shadow-sm flex items-center justify-center active:scale-95"
                >
                  <SendHorizontal className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default function Leads() {
  const [leads, setLeads] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    screening: 0,
    sourcing: 0,
    walkin: 0,
    closure: 0
  });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [stageFilter, setStageFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sourceFilter, setSourceFilter] = useState('all');
  const [formNameFilter, setFormNameFilter] = useState('all');
  const [campaignFilter, setCampaignFilter] = useState('all');
  const [assignedFilter, setAssignedFilter] = useState('all');
  const [budgetMinFilter, setBudgetMinFilter] = useState('');
  const [budgetMaxFilter, setBudgetMaxFilter] = useState('');
  const [aiScoreMinFilter, setAiScoreMinFilter] = useState('');
  const [aiScoreMaxFilter, setAiScoreMaxFilter] = useState('');
  const [startDateFilter, setStartDateFilter] = useState('');
  const [endDateFilter, setEndDateFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [viewMode, setViewMode] = useState('table');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [sortField, setSortField] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('DESC');
  const [exporting, setExporting] = useState(false);

  // Assignment State
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [selectedLeadForAssign, setSelectedLeadForAssign] = useState(null);
  const [teamMembers, setTeamMembers] = useState([]);

  // Follow-Up Scheduling State
  const [isFollowUpModalOpen, setIsFollowUpModalOpen] = useState(false);
  const [selectedLeadForFollowUp, setSelectedLeadForFollowUp] = useState(null);

  // Quick Update Modal State
  const [selectedLeadForUpdate, setSelectedLeadForUpdate] = useState(null);
  const [quickUpdateForm, setQuickUpdateForm] = useState({
    name: '',
    phone: '',
    email: '',
    campaign_name: '',
    source: '',
    budget_min: '',
    budget_max: '',
    notes: '',
    stage: 'Screening',
    status: 'Uncontacted'
  });
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  const [selectedLead, setSelectedLead] = useState(null);
  const [isSelectionLoading, setIsSelectionLoading] = useState(false);
  const [isListCollapsed, setIsListCollapsed] = useState(false);
  const [mobileSubView, setMobileSubView] = useState('list'); // 'list' or 'detail'
  // Dynamic Filter Options
  const [filterOptions, setFilterOptions] = useState({
    form_names: [],
    campaign_names: [],
    sources: [],
    stages: [],
    statuses: [],
    assigned_users: [],
    budget_range: { min: 0, max: 0 },
    ai_score_range: { min: 0, max: 100 }
  });

  const [quickUpdateStatus, setQuickUpdateStatus] = useState('');

  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  // Derived permissions
  const isSuperAdmin = user?.is_super_admin;
  const isClientAdminOrManager = user?.client?.role === 'admin' || user?.client?.role === 'manager';

  // Helper check for edit permission
  const canEditLead = (lead) => {
    // If super admin or client admin/manager, allow
    if (isSuperAdmin || isClientAdminOrManager) return true;
    // If assigned, only allow if assigned to current user
    if (lead.assigned_to) {
      return user && (lead.assigned_to._id === user.id || lead.assigned_to === user.id);
    }
    // If unassigned, allow all (or restriction policy can be applied here)
    return true;
  };

  useEffect(() => {
    console.log('[LEADS-FRONTEND] User authenticated, fetching data');
    fetchLeads();
    fetchStats();
    fetchTeamMembers();

    // Real-time polling
    const pollInterval = setInterval(() => {
      fetchLeads(false); // Silent refresh
    }, 10000);

    return () => clearInterval(pollInterval);
  }, [user, authLoading, searchTerm, stageFilter, statusFilter, sourceFilter, formNameFilter, campaignFilter, assignedFilter, budgetMinFilter, budgetMaxFilter, aiScoreMinFilter, aiScoreMaxFilter, startDateFilter, endDateFilter, currentPage, sortField, sortOrder, router.query.refresh]);

  // Fetch Filters when Advanced Menu is opened
  useEffect(() => {
    if (showAdvancedFilters) {
      fetchFilters();
    }
  }, [showAdvancedFilters]);

  const fetchFilters = async () => {
    try {
      const res = await leadsAPI.getFilters();
      if (res.data?.success) {
        setFilterOptions(res.data.data);
      }
    } catch (err) {
      console.error("Failed to fetch filters", err);
    }
  };



  const fetchTeamMembers = async () => {
    try {
      const res = await teamAPI.getTeam();
      if (res.data?.success) {
        setTeamMembers(res.data.data);
      }
    } catch (err) {
      console.error("Failed to fetch team", err);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await leadsAPI.getStats();
      if (response.data?.success) {
        const data = response.data.data;

        const stageCounts = {};
        data.by_stage.forEach(item => {
          stageCounts[item.stage] = parseInt(item.count);
        });

        const total = data.by_stage.reduce((acc, item) => acc + parseInt(item.count), 0);

        setStats({
          total: total,
          screening: stageCounts['Screening'] || 0,
          sourcing: stageCounts['Sourcing'] || 0,
          walkin: stageCounts['Walk-in'] || 0,
          closure: stageCounts['Closure'] || 0
        });
      }
    } catch (error) {
      console.error("Failed to fetch stats:", error);
    }
  };

  const fetchLeads = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const params = {
        page: currentPage,
        limit: 50,
        search: searchTerm,
        stage: stageFilter === 'all' ? '' : stageFilter,
        status: statusFilter === 'all' ? '' : statusFilter,
        source: sourceFilter === 'all' ? '' : sourceFilter,
        form_name: formNameFilter === 'all' ? '' : formNameFilter,
        campaign_name: campaignFilter === 'all' ? '' : campaignFilter,
        assigned_to: assignedFilter === 'all' ? '' : assignedFilter,
        budget_min: budgetMinFilter || '',
        budget_max: budgetMaxFilter || '',
        ai_score_min: aiScoreMinFilter || '',
        ai_score_max: aiScoreMaxFilter || '',
        start_date: startDateFilter || '',
        end_date: endDateFilter || '',
        sort: sortField,
        order: sortOrder
        // TODO: Add back when filters are implemented
        // tags: tagsFilter || '',
        // location: locationFilter || '',
        // last_contact_start_date: lastContactStartDateFilter || '',
        // last_contact_end_date: lastContactEndDateFilter || '',
        // facebook_lead_id: facebookLeadIdFilter || ''
      };

      console.log('[LEADS-FRONTEND] Fetching leads with params:', params);
      const response = await leadsAPI.getLeads(params);
      console.log('[LEADS-FRONTEND] API Response:', response);
      const data = response.data;
      console.log('[LEADS-FRONTEND] Setting leads data:', data.data || []);
      const leadsArray = data.data || [];
      setLeads(leadsArray);

      // Auto-select removed to keep the default view as a pure table list
      // if (leadsArray.length > 0 && !selectedLead && currentPage === 1) {
      //   onSelectLead(leadsArray[0]);
      // }

      setTotalPages(data.pagination?.totalPages || 1);
      setTotalRecords(data.pagination?.total || 0);
    } catch (error) {
      console.error('Failed to fetch leads:', error);
      setLeads([]);
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  const handleExport = async (formatType = 'csv') => {
    try {
      setExporting(true);
      const params = {
        search: searchTerm,
        stage: stageFilter === 'all' ? '' : stageFilter,
        status: statusFilter === 'all' ? '' : statusFilter,
        source: sourceFilter === 'all' ? '' : sourceFilter,
        form_name: formNameFilter === 'all' ? '' : formNameFilter,
        campaign_name: campaignFilter === 'all' ? '' : campaignFilter,
        assigned_to: assignedFilter === 'all' ? '' : assignedFilter,
        budget_min: budgetMinFilter || '',
        budget_max: budgetMaxFilter || '',
        ai_score_min: aiScoreMinFilter || '',
        ai_score_max: aiScoreMaxFilter || '',
        start_date: startDateFilter || '',
        end_date: endDateFilter || '',
        sort: sortField,
        order: sortOrder,
        format: formatType
      };
      const res = await leadsAPI.exportLeads(params);
      const blob = new Blob([res.data], {
        type: formatType === 'pdf' ? 'application/pdf' : 'text/csv;charset=utf-8;'
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      const ext = formatType === 'pdf' ? 'pdf' : 'csv';
      a.href = url;
      a.download = `leads-export-${Date.now()}.${ext}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast.success(`Leads exported as ${formatType.toUpperCase()}`);
    } catch (error) {
      toast.error('Failed to export leads');
      console.error(error);
    } finally {
      setExporting(false);
    }
  };

  const onSelectLead = async (lead) => {
    if (!lead) {
      setSelectedLead(null);
      setIsListCollapsed(false);
      return;
    }

    setIsSelectionLoading(true);
    setSelectedLead(lead);
    setIsListCollapsed(true); // Automatically collapse for immersive view
    setMobileSubView('detail');

    try {
      const res = await leadsAPI.getLead(lead.id);
      if (res.data?.success) {
        setSelectedLead(res.data.data);
      }
    } catch (err) {
      console.error("Failed to fetch lead details", err);
    } finally {
      setIsSelectionLoading(false);
    }
  };

  const handleDelete = async (lead) => {
    if (!confirm(`Are you sure you want to delete lead "${lead.name || lead.phone}"?`)) return;

    // Optimistic Update: Remove immediately from UI
    setLeads(prev => prev.filter(l => l.id !== lead.id));

    try {
      await leadsAPI.deleteLead(lead.id);
      toast.success('Lead deleted');

      // Silent refresh to keep stats and pagination in sync
      fetchLeads(false);
      fetchStats();
    } catch (error) {
      toast.error('Failed to delete');
      // Revert/Refetch if failed
      fetchLeads(false);
    }
  };

  const handleAssignClick = (lead) => {
    setSelectedLeadForAssign(lead);
    setIsAssignModalOpen(true);
  };

  const handleScheduleFollowUpClick = (lead) => {
    setSelectedLeadForFollowUp(lead);
    setIsFollowUpModalOpen(true);
  };

  const handleScheduleFollowUpSubmit = async (lead, form) => {
    try {
      const payload = {
        lead_id: lead.id || lead._id,
        follow_up_date: form.follow_up_date,
        follow_up_time: form.follow_up_time,
        notes: form.notes || '',
        reminder_minutes: form.reminder_minutes ? parseInt(form.reminder_minutes) : null,
      };
      const res = await followupsAPI.createFollowUp(payload);
      if (res.data?.success) {
        toast.success('Follow-up scheduled!');
        setIsFollowUpModalOpen(false);
      }
    } catch (error) {
      toast.error('Failed to schedule follow-up');
      console.error(error);
      throw error; // re-throw so modal knows it failed
    }
  };

  const handleAssignSubmit = async (leadId, userId) => {
    try {
      const res = await leadsAPI.assignLead(leadId, { user_id: userId });
      if (res.data?.success) {
        const updatedLead = res.data.data;
        toast.success(userId ? "Lead assigned successfully" : "Lead unassigned");
        setIsAssignModalOpen(false);
        // Silent local update — use the full object from response to get activity logs
        setSelectedLead(updatedLead);
        setLeads(prev => prev.map(l => (l.id === leadId || l._id === leadId) ? updatedLead : l));
      }
    } catch (error) {
      toast.error("Failed to assign lead");
      console.error(error);
    }
  };

  const handleStatusChange = async (lead, newStatus, newStage = null) => {
    if (!canEditLead(lead)) {
      toast.error("You don't have permission to edit this lead");
      return;
    }
    try {
      const updateData = { status: newStatus };
      if (newStage) updateData.stage = newStage;

      const res = await leadsAPI.updateLead(lead.id, updateData);
      toast.success(`Updated to ${newStage || lead.stage} - ${newStatus}`);
      // Real-time local update — use the full object from response to get activity logs
      const updatedLead = res.data?.data || { ...lead, ...updateData };
      setSelectedLead(prev => prev?.id === lead.id ? updatedLead : prev);
      setLeads(prev => prev.map(l => (l.id === lead.id || l._id === lead._id) ? updatedLead : l));
    } catch (error) {
      toast.error('Failed to update status');
      console.error(error);
    }
  };

  const handleRowDoubleClick = (lead) => {
    if (!canEditLead(lead)) return;
    setSelectedLeadForUpdate(lead);
    setQuickUpdateForm({
      name: lead.name || '',
      phone: lead.phone || '',
      email: lead.email || '',
      campaign_name: lead.campaign_name || '',
      source: lead.source || '',
      form_name: lead.form_name || '',
      budget_min: lead.budget_min || '',
      budget_max: lead.budget_max || '',
      notes: lead.notes || '',
      stage: lead.stage || 'Screening',
      status: lead.status || 'Uncontacted'
    });
    setIsUpdateModalOpen(true);
  };

  const handleQuickUpdate = async () => {
    if (!selectedLeadForUpdate) return;

    try {
      const res = await leadsAPI.updateLead(selectedLeadForUpdate.id, quickUpdateForm);
      toast.success('Lead updated successfully');
      const updatedLead = res.data?.data || { ...selectedLeadForUpdate, ...quickUpdateForm };
      // Real-time local update — use the full object from response to get activity logs
      setSelectedLead(prev => prev?.id === selectedLeadForUpdate.id ? updatedLead : prev);
      setLeads(prev => prev.map(l => (l.id === selectedLeadForUpdate.id || l._id === selectedLeadForUpdate._id) ? updatedLead : l));
      setIsUpdateModalOpen(false);
      setSelectedLeadForUpdate(null);
    } catch (error) {
      toast.error('Failed to update lead');
      console.error(error);
    }
  };


  return (
    <Layout>
      <div className="min-h-screen bg-slate-50 p-4 md:p-8 space-y-8 w-full mx-auto pb-24">

        <AssignModal
          isOpen={isAssignModalOpen}
          onClose={() => setIsAssignModalOpen(false)}
          onAssign={handleAssignSubmit}
          lead={selectedLeadForAssign}
          members={teamMembers}
        />

        <ScheduleFollowUpModal
          isOpen={isFollowUpModalOpen}
          onClose={() => setIsFollowUpModalOpen(false)}
          onSchedule={handleScheduleFollowUpSubmit}
          lead={selectedLeadForFollowUp}
        />

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <motion.div
            initial={{ y: -10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="space-y-1"
          >
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Lead Center</h1>
            <p className="text-slate-500 text-sm font-medium">
              Manage and track your leads across all channels.
            </p>
          </motion.div>

          <motion.div
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="flex items-center gap-3"
          >
            <Button
              onClick={() => setIsImportModalOpen(true)}
              variant="outline"
              className="bg-white border-slate-200 text-slate-700 h-10 px-6 font-semibold rounded-sm active:scale-95 transition-all text-xs uppercase tracking-wider shadow-sm"
            >
              <Download className="w-4 h-4 mr-2" /> Import
            </Button>
            <Button
              onClick={() => router.push('/lms/leads/new')}
              className="bg-primary hover:bg-blue-600 text-white h-10 px-6 font-semibold rounded-sm active:scale-95 transition-all shadow-md text-xs uppercase tracking-wider border-0"
            >
              <Plus className="w-4 h-4 mr-2" /> Create lead
            </Button>
          </motion.div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <StatsCard title="Pipeline" value={stats.total} icon={Zap} delay={0.1} />
          <StatsCard title="Screening" value={stats.screening} icon={Users} delay={0.2} />
          <StatsCard title="Sourcing" value={stats.sourcing} icon={Search} delay={0.3} />
          <StatsCard title="Walk-in" value={stats.walkin} icon={MapPin} delay={0.4} />
          <StatsCard title="Closure" value={stats.closure} icon={CheckCircle2} delay={0.5} />
        </div>

        <div className="bg-white border border-slate-200 rounded-sm p-3 flex flex-col xl:flex-row justify-between items-center gap-4 shadow-sm relative z-20">
          <div className="flex flex-col sm:flex-row items-center gap-3 w-full xl:w-auto">
            <div className="flex w-full sm:w-auto bg-slate-50 rounded-sm p-1 border border-slate-200 items-center shadow-sm">
              <span className="px-3 text-xs font-bold text-slate-400 uppercase tracking-wider">Stage</span>
              <select
                value={stageFilter}
                onChange={(e) => { setStageFilter(e.target.value); setStatusFilter('all'); setCurrentPage(1); }}
                className="bg-transparent text-slate-700 text-xs font-bold py-1.5 pl-2 pr-8 focus:outline-none cursor-pointer appearance-none uppercase tracking-tight"
              >
                <option value="all">All stages</option>
                {Object.keys(stageStatusMapping).map(stage => (
                  <option key={stage} value={stage}>{stage}</option>
                ))}
              </select>
            </div>

            <div className="flex w-full sm:w-auto bg-slate-50 rounded-sm p-1 border border-slate-200 items-center shadow-sm">
              <span className="px-3 text-xs font-bold text-slate-400 uppercase tracking-wider">Status</span>
              <select
                value={statusFilter}
                onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
                className="bg-transparent text-slate-700 text-xs font-bold py-1.5 pl-2 pr-8 focus:outline-none cursor-pointer appearance-none uppercase tracking-tight"
              >
                <option value="all">All statuses</option>
                {(stageFilter === 'all'
                  ? Array.from(new Set(Object.values(stageStatusMapping).flat()))
                  : stageStatusMapping[stageFilter]
                ).map(status => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex-1 max-w-full xl:max-w-md w-full relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search leads..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              className="w-full bg-slate-50 border border-slate-200 rounded-sm py-2 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-primary transition-all shadow-sm"
            />
          </div>

          <div className="flex items-center justify-between xl:justify-end gap-3 w-full xl:w-auto">
            <div className="flex bg-slate-100/50 rounded-sm p-1 border border-slate-200 shadow-sm">
              <button
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-sm transition-all ${viewMode === 'table' ? 'bg-white text-primary shadow-sm border border-slate-200' : 'text-slate-400 hover:text-slate-600'}`}
              >
                <List className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode('card')}
                className={`p-1.5 rounded-sm transition-all ${viewMode === 'card' ? 'bg-white text-primary shadow-sm border border-slate-200' : 'text-slate-400 hover:text-slate-600'}`}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <Button
                onClick={() => handleExport('csv')}
                disabled={exporting}
                variant="outline"
                className="h-9 text-[10px] font-bold uppercase tracking-wider px-4 rounded-sm border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm transition-all"
              >
                {exporting ? <Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" /> : <Download className="w-3.5 h-3.5 mr-2" />}
                Export
              </Button>

              <Button
                onClick={() => {
                  fetchLeads(false);
                  fetchStats();
                  toast.success('Refreshed');
                }}
                variant="outline"
                className="p-2 w-9 h-9 rounded-sm border-slate-200 text-slate-400 hover:text-primary hover:bg-slate-50 flex items-center justify-center shadow-sm transition-all"
              >
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              </Button>

              <Button
                onClick={() => setShowAdvancedFilters(true)}
                className="bg-primary hover:bg-blue-600 text-white h-9 px-4 font-bold rounded-sm text-[10px] uppercase tracking-wider shadow-sm flex items-center border-0 transition-all"
              >
                <Filter className="w-3.5 h-3.5 mr-2" /> Filters
              </Button>
            </div>
          </div>
        </div>

        {/* Advanced Filters Sidebar */}
        <AnimatePresence>
          {showAdvancedFilters && (
            <>
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40"
                onClick={() => setShowAdvancedFilters(false)}
              />

              {/* Sidebar */}
              <motion.div
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'tween', duration: 0.3 }}
                className="fixed top-0 right-0 h-full w-full max-w-md bg-white border-l border-slate-200 shadow-2xl z-50 overflow-y-auto"
              >
                <div className="p-8">
                  {/* Header */}
                  <div className="flex items-center justify-between mb-8 pb-6 border-b border-slate-100">
                    <div>
                      <h3 className="text-xl font-bold text-slate-900 tracking-tight">Advanced Filters</h3>
                      <p className="text-slate-500 text-xs font-medium mt-1 uppercase tracking-wider">Multi-dimensional Filtering</p>
                    </div>
                    <button
                      onClick={() => setShowAdvancedFilters(false)}
                      className="p-2 rounded-sm bg-slate-50 text-slate-400 border border-slate-200 hover:text-slate-900 hover:bg-slate-100 transition-colors shadow-sm"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  {/* Filters Grid */}
                  <div className="space-y-8">
                    <div className="space-y-6">
                      <div className="space-y-2 text-left">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Form source</label>
                        <select
                          value={formNameFilter}
                          onChange={(e) => { setFormNameFilter(e.target.value); setCurrentPage(1); }}
                          className="w-full bg-slate-50 border border-slate-200 rounded-sm px-4 py-2 text-sm text-slate-700 font-medium focus:outline-none focus:border-primary shadow-sm appearance-none"
                        >
                          <option value="all">All forms</option>
                          {(filterOptions?.form_names || []).map(name => (
                            <option key={name} value={name}>{name}</option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-2 text-left">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Campaign</label>
                        <select
                          value={campaignFilter}
                          onChange={(e) => { setCampaignFilter(e.target.value); setCurrentPage(1); }}
                          className="w-full bg-slate-50 border border-slate-200 rounded-sm px-4 py-2 text-sm text-slate-700 font-medium focus:outline-none focus:border-primary shadow-sm appearance-none"
                        >
                          <option value="all">All campaigns</option>
                          {(filterOptions?.campaign_names || []).map(name => (
                            <option key={name} value={name}>{name}</option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-2 text-left">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Assigned to</label>
                        <select
                          value={assignedFilter}
                          onChange={(e) => { setAssignedFilter(e.target.value); setCurrentPage(1); }}
                          className="w-full bg-slate-50 border border-slate-200 rounded-sm px-4 py-2 text-sm text-slate-700 font-medium focus:outline-none focus:border-primary shadow-sm appearance-none"
                        >
                          <option value="all">Entire team</option>
                          {(filterOptions?.assigned_users || []).length > 0 ? (
                            (filterOptions?.assigned_users || []).map(user => (
                              <option key={user._id} value={user._id}>{user.name}</option>
                            ))
                          ) : (
                            teamMembers.map(member => (
                              <option key={member.id} value={member.id}>{member.name}</option>
                            ))
                          )}
                        </select>
                      </div>

                      <div className="space-y-2 text-left">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Budget range</label>
                        <div className="flex gap-2">
                          <input
                            type="number"
                            placeholder="Min"
                            value={budgetMinFilter}
                            onChange={(e) => { setBudgetMinFilter(e.target.value); setCurrentPage(1); }}
                            className="w-full bg-slate-50 border border-slate-200 rounded-sm py-2 px-3 text-sm text-slate-700 font-medium focus:outline-none focus:border-primary shadow-sm"
                          />
                          <input
                            type="number"
                            placeholder="Max"
                            value={budgetMaxFilter}
                            onChange={(e) => { setBudgetMaxFilter(e.target.value); setCurrentPage(1); }}
                            className="w-full bg-slate-50 border border-slate-200 rounded-sm py-2 px-3 text-sm text-slate-700 font-medium focus:outline-none focus:border-primary shadow-sm"
                          />
                        </div>
                      </div>

                      <div className="space-y-2 text-left">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">AI score (0-100)</label>
                        <div className="flex gap-2">
                          <input
                            type="number"
                            placeholder="Min"
                            min="0"
                            max="100"
                            value={aiScoreMinFilter}
                            onChange={(e) => { setAiScoreMinFilter(e.target.value); setCurrentPage(1); }}
                            className="flex-1 bg-slate-50 border border-slate-200 rounded-sm px-3 py-2 text-sm text-slate-700 font-medium focus:outline-none focus:border-primary shadow-sm"
                          />
                          <input
                            type="number"
                            placeholder="Max"
                            min="0"
                            max="100"
                            value={aiScoreMaxFilter}
                            onChange={(e) => { setAiScoreMaxFilter(e.target.value); setCurrentPage(1); }}
                            className="flex-1 bg-slate-50 border border-slate-200 rounded-sm px-3 py-2 text-sm text-slate-700 font-medium focus:outline-none focus:border-primary shadow-sm"
                          />
                        </div>
                      </div>

                      <div className="space-y-4">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Date range</label>
                        <div className="flex gap-2">
                          <input
                            type="date"
                            value={startDateFilter}
                            onChange={(e) => { setStartDateFilter(e.target.value); setCurrentPage(1); }}
                            className="flex-1 bg-slate-50 border border-slate-200 rounded-sm px-3 py-2 text-sm text-slate-700 font-medium focus:outline-none focus:border-primary shadow-sm"
                          />
                          <input
                            type="date"
                            value={endDateFilter}
                            onChange={(e) => { setEndDateFilter(e.target.value); setCurrentPage(1); }}
                            className="flex-1 bg-slate-50 border border-slate-200 rounded-sm px-3 py-2 text-sm text-slate-700 font-medium focus:outline-none focus:border-primary shadow-sm"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col gap-3 pt-6 pb-10">
                        <Button
                          onClick={() => setShowAdvancedFilters(false)}
                          className="w-full h-9 bg-primary hover:bg-blue-600 text-white font-medium rounded-sm shadow-sm"
                        >
                          Apply filters
                        </Button>
                        <Button
                          onClick={() => {
                            setStageFilter('all');
                            setFormNameFilter('all');
                            setCampaignFilter('all');
                            setAssignedFilter('all');
                            setSourceFilter('all');
                            setBudgetMinFilter('');
                            setBudgetMaxFilter('');
                            setAiScoreMinFilter('');
                            setAiScoreMaxFilter('');
                            setStartDateFilter('');
                            setEndDateFilter('');
                            setStatusFilter('all');
                            setCurrentPage(1);
                          }}
                          variant="ghost"
                          className="w-full h-9 text-slate-500 hover:text-slate-900 font-medium text-sm hover:bg-slate-50 rounded-sm"
                        >
                          Reset to defaults
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Main Content Area */}
        <div className="relative">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-40 gap-4"
              >
                <Loader2 className="h-10 w-10 text-primary animate-spin" />
                <p className="text-slate-400 font-bold uppercase tracking-wider text-[9px] mt-4">Loading leads...</p>
              </motion.div>
            ) : (
              <motion.div
                key="content"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="w-full"
              >
                {leads.length > 0 ? (
                  viewMode === 'table' ? (
                    <div className="relative min-h-[800px]">
                      <AnimatePresence mode="wait">
                        {!isListCollapsed ? (
                          <motion.div
                            key="master-index"
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.98 }}
                            transition={{ duration: 0.4, ease: "easeOut" }}
                            className="w-full flex flex-col gap-8"
                          >
                            <div className="bg-white border border-slate-200 rounded-sm p-6 flex flex-col shadow-sm relative group/index min-h-[600px] overflow-hidden">
                              <div className="flex items-center justify-between mb-6 relative z-10 px-2 border-b border-slate-100 pb-4">
                                <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
                                  <div className="w-2 h-2 rounded-full bg-primary" />
                                  Lead index
                                </h3>
                                <div className="px-3 py-1 bg-slate-50 rounded-sm border border-slate-200">
                                  <span className="text-xs font-semibold text-slate-700">{totalRecords} Records</span>
                                </div>
                              </div>

                              <div className="overflow-x-auto lg:overflow-visible focus:outline-none relative z-10">
                                {/* Table Header Row */}
                                <div className="hidden lg:flex items-center px-4 py-3 mb-4 rounded-sm bg-slate-50 border border-slate-200 min-w-[900px]">
                                  <div className="w-[30%] text-xs font-semibold text-slate-500 pl-2">Lead profile</div>
                                  <div className="w-[18%] text-xs font-semibold text-slate-500 pl-2">Marketing</div>
                                  <div className="w-[18%] text-xs font-semibold text-slate-500 pl-2">Timestamp</div>
                                  <div className="w-[12%] text-xs font-semibold text-slate-500 pl-2">Stage</div>
                                  <div className="w-[12%] text-xs font-semibold text-slate-500 pl-2">Status</div>
                                  <div className="w-[10%] text-right text-xs font-semibold text-slate-500 pr-2">Quality</div>
                                </div>

                                <div className="flex flex-col gap-4 min-w-[300px] lg:min-w-[900px]">
                                  {leads.map((lead) => (
                                    <LeadListItem
                                      key={lead.id}
                                      lead={lead}
                                      isSelected={selectedLead?.id === lead.id}
                                      onClick={() => onSelectLead(lead)}
                                    />
                                  ))}
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        ) : (
                          <motion.div
                            key="detail-pane"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.98 }}
                            transition={{ duration: 0.4 }}
                            className="w-full flex-1 min-w-0"
                          >
                            <div className="bg-white border border-slate-200 rounded-sm p-6 lg:p-8 shadow-xl min-h-full">
                              {isSelectionLoading ? (
                                <div className="h-full flex flex-col items-center justify-center space-y-4 py-40">
                                  <Loader2 className="h-12 w-12 text-primary animate-spin" />
                                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 animate-pulse mt-6">Initializing details...</p>
                                </div>
                              ) : (
                                <LeadDetailPane
                                  lead={selectedLead}
                                  onStatusChange={handleStatusChange}
                                  teamMembers={teamMembers}
                                  onAssign={handleAssignClick}
                                  onScheduleFollowUp={handleScheduleFollowUpClick}
                                  canEdit={selectedLead ? canEditLead(selectedLead) : false}
                                  onUpdate={(data) => {
                                    if (!data) return;

                                    // If data has an id, it's a lead update
                                    if (data.id || data._id) {
                                      const updatedLead = data;
                                      setSelectedLead(updatedLead);
                                      setLeads(prev => prev.map(l => (l.id === updatedLead.id || l._id === updatedLead._id) ? updatedLead : l));
                                    }
                                    // Handle layout/collapsed state updates
                                    else if (data.hasOwnProperty('isListCollapsed')) {
                                      setIsListCollapsed(data.isListCollapsed);
                                      if (data.isListCollapsed === false) {
                                        // Clear selection entirely when returning to master index
                                        setSelectedLead(null);
                                      }
                                    }
                                  }}
                                />
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                      {leads.map((lead, idx) => (
                        <LeadCard
                          key={lead.id}
                          lead={lead}
                          index={idx}
                          canEdit={canEditLead(lead)}
                          onView={() => {
                            setSelectedLead(lead);
                            setViewMode('table');
                            setIsListCollapsed(true);
                            onSelectLead(lead);
                          }}
                          onEdit={() => router.push(`/lms/leads/${lead.id}/edit`)}
                          onDelete={() => handleDelete(lead)}
                          onAssign={() => handleAssignClick(lead)}
                          onStatusChange={handleStatusChange}
                        />
                      ))}
                    </div>
                  )
                ) : (
                  <div className="col-span-full py-40 text-center bg-white rounded-sm border border-slate-200 shadow-sm">
                    <div className="h-20 w-20 bg-slate-50 rounded-sm flex items-center justify-center mx-auto mb-6 border border-slate-200">
                      <Users className="h-8 w-8 text-slate-400" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900">No leads found</h3>
                    <p className="text-slate-500 mt-2 max-w-sm mx-auto text-sm">Try adjusting your filters or search terms to find what you're looking for.</p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Pagination */}
        {
          totalPages > 1 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-center items-center gap-6 mt-12 pt-8 border-t border-slate-200"
            >
              <Button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                variant="outline"
                className="px-4 h-9 rounded-sm border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-50 text-sm font-medium"
              >
                Previous
              </Button>
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-slate-500">Page</span>
                <div className="h-8 w-8 rounded-sm bg-primary text-white flex items-center justify-center font-semibold text-sm shadow-sm">
                  {currentPage}
                </div>
                <span className="text-xs font-medium text-slate-500">of {totalPages}</span>
              </div>
              <Button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                variant="outline"
                className="px-4 h-9 rounded-sm border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-50 text-sm font-medium"
              >
                Next
              </Button>
            </motion.div>
          )
        }
      </div>
      <Dialog open={isUpdateModalOpen} onOpenChange={setIsUpdateModalOpen}>
        <DialogContent className="sm:max-w-[600px] bg-white border-slate-200 rounded-sm shadow-lg text-slate-900">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold text-slate-900">Quick update lead</DialogTitle>
          </DialogHeader>
          <div className="grid gap-6 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-700">Name</label>
                <input
                  value={quickUpdateForm.name}
                  onChange={(e) => setQuickUpdateForm({ ...quickUpdateForm, name: e.target.value })}
                  className="flex h-9 w-full rounded-sm border border-slate-200 bg-white px-3 py-1 text-sm text-slate-900 focus:outline-none focus:ring-1 focus:ring-primary shadow-sm"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-700">Phone</label>
                <input
                  value={quickUpdateForm.phone}
                  onChange={(e) => setQuickUpdateForm({ ...quickUpdateForm, phone: e.target.value })}
                  className="flex h-9 w-full rounded-sm border border-slate-200 bg-white px-3 py-1 text-sm text-slate-900 focus:outline-none focus:ring-1 focus:ring-primary shadow-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-700">Email</label>
                <input
                  value={quickUpdateForm.email}
                  onChange={(e) => setQuickUpdateForm({ ...quickUpdateForm, email: e.target.value })}
                  className="flex h-9 w-full rounded-sm border border-slate-200 bg-white px-3 py-1 text-sm text-slate-900 focus:outline-none focus:ring-1 focus:ring-primary shadow-sm"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-700">Form name</label>
                <input
                  value={quickUpdateForm.form_name}
                  onChange={(e) => setQuickUpdateForm({ ...quickUpdateForm, form_name: e.target.value })}
                  className="flex h-9 w-full rounded-sm border border-slate-200 bg-white px-3 py-1 text-sm text-slate-900 focus:outline-none focus:ring-1 focus:ring-primary shadow-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-700">Source</label>
                <input
                  value={quickUpdateForm.source}
                  onChange={(e) => setQuickUpdateForm({ ...quickUpdateForm, source: e.target.value })}
                  className="flex h-9 w-full rounded-sm border border-slate-200 bg-white px-3 py-1 text-sm text-slate-900 focus:outline-none focus:ring-1 focus:ring-primary shadow-sm"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-700">Min budget</label>
                <input
                  type="number"
                  value={quickUpdateForm.budget_min}
                  onChange={(e) => setQuickUpdateForm({ ...quickUpdateForm, budget_min: e.target.value })}
                  className="flex h-9 w-full rounded-sm border border-slate-200 bg-white px-3 py-1 text-sm text-slate-900 focus:outline-none focus:ring-1 focus:ring-primary shadow-sm"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-700">Max budget</label>
                <input
                  type="number"
                  value={quickUpdateForm.budget_max}
                  onChange={(e) => setQuickUpdateForm({ ...quickUpdateForm, budget_max: e.target.value })}
                  className="flex h-9 w-full rounded-sm border border-slate-200 bg-white px-3 py-1 text-sm text-slate-900 focus:outline-none focus:ring-1 focus:ring-primary shadow-sm"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700">Notes</label>
              <textarea
                value={quickUpdateForm.notes}
                onChange={(e) => setQuickUpdateForm({ ...quickUpdateForm, notes: e.target.value })}
                className="flex min-h-[80px] w-full rounded-sm border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-primary resize-none shadow-sm"
                placeholder="Add a quick note..."
              />
            </div>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-200">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-700">Stage</label>
                <select
                  value={quickUpdateForm.stage}
                  onChange={(e) => setQuickUpdateForm({ ...quickUpdateForm, stage: e.target.value })}
                  className="flex h-9 w-full rounded-sm border border-slate-200 bg-white px-3 py-1 text-sm text-slate-900 focus:outline-none focus:ring-1 focus:ring-primary shadow-sm"
                >
                  {Object.keys(stageStatusMapping).map((stage) => (
                    <option key={stage} value={stage}>{stage}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-700">Status</label>
                <select
                  value={quickUpdateForm.status}
                  onChange={(e) => setQuickUpdateForm({ ...quickUpdateForm, status: e.target.value })}
                  className="flex h-9 w-full rounded-sm border border-slate-200 bg-white px-3 py-1 text-sm text-slate-900 focus:outline-none focus:ring-1 focus:ring-primary shadow-sm"
                >
                  {(stageStatusMapping[quickUpdateForm.stage] || stageStatusMapping['Screening']).map((status) => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Button
              variant="outline"
              onClick={() => setIsUpdateModalOpen(false)}
              className="px-4 h-9 rounded-sm border-slate-300 text-slate-700 hover:bg-slate-50 text-sm font-medium"
            >
              Cancel
            </Button>
            <Button onClick={handleQuickUpdate} className="px-4 h-9 bg-primary text-white hover:bg-blue-600 rounded-sm shadow-sm text-sm font-medium transition-colors">
              Save changes
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      <ImportLeadsModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onSuccess={() => {
          fetchLeads();
          fetchStats();
        }}
      />
    </Layout>
  );
}
