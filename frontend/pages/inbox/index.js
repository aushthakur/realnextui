import { useState, useEffect, useRef, useCallback } from 'react';
import Layout from '../../components/Layout';
import { useAuth } from '../../contexts/AuthContext';
import { conversationsAPI } from '../../utils/api';
import toast from 'react-hot-toast';
import {
    MagnifyingGlassIcon,
    PaperClipIcon,
    FaceSmileIcon,
    PaperAirplaneIcon,
    PhoneIcon,
    VideoCameraIcon,
    EllipsisHorizontalIcon,
    UserCircleIcon,
    TagIcon,
    ClockIcon,
    CheckCircleIcon,
    BoltIcon,
    ArrowPathIcon,
    ChatBubbleLeftEllipsisIcon
} from '@heroicons/react/24/outline';

// ─── Helper: format relative time ────────────────────────────────────────────
const formatRelativeTime = (dateStr) => {
    if (!dateStr) return '';
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

// ─── Map a WA conversation record to display shape ───────────────────────────
const mapConversation = (conv, idx) => ({
    id: conv._id || conv.id,
    contactName: conv.contact_name || conv.contactName || conv.phone_number || 'Unknown',
    phone: conv.phone_number || conv.phone || '',
    time: formatRelativeTime(conv.last_timestamp || conv.updated_at || conv.created_at),
    unread: conv.unread_count || 0,
    lastMessage: conv.last_message || '',
    tags: conv.tags || [],
    messages: [], // loaded on demand
    avatarColor: [
        'bg-gradient-to-br from-blue-500 to-purple-500',
        'bg-gradient-to-br from-green-500 to-teal-500',
        'bg-gradient-to-br from-orange-500 to-red-500',
        'bg-gradient-to-br from-pink-500 to-rose-500',
        'bg-gradient-to-br from-indigo-500 to-cyan-500',
    ][idx % 5],
});

// ─── Map a WA message record to display shape ─────────────────────────────────
const mapMessage = (msg) => ({
    text: msg.body || msg.text || '',
    time: formatRelativeTime(msg.timestamp || msg.created_at),
    isOwn: msg.direction === 'outgoing',
});

// ─── Conversation List ───────────────────────────────────────────────────────
const ConversationList = ({ conversations, selectedId, onSelect, searchTerm, onSearchChange, loading }) => (
    <div className="w-80 border-r border-border bg-card flex flex-col h-full flex-shrink-0">
        <div className="p-4 border-b border-border">
            <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-display font-semibold text-foreground">Inbox</h2>
                <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">
                    {conversations.filter(c => c.unread > 0).length} unread
                </span>
            </div>
            <div className="relative">
                <MagnifyingGlassIcon className="h-4 w-4 absolute left-3 top-2.5 text-muted-foreground" />
                <input
                    type="text"
                    value={searchTerm}
                    onChange={e => onSearchChange(e.target.value)}
                    placeholder="Search conversations..."
                    className="w-full bg-background/50 border border-border rounded-lg py-2 pl-9 pr-4 text-sm focus:outline-none focus:border-primary/50 text-foreground placeholder:text-muted-foreground transition-colors"
                />
            </div>
        </div>
        <div className="flex-1 overflow-y-auto">
            {loading ? (
                <div className="flex items-center justify-center h-32">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" />
                </div>
            ) : conversations.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground text-sm">
                    <ChatBubbleLeftEllipsisIcon className="h-10 w-10 mx-auto mb-2 opacity-30" />
                    <p className="font-medium text-white/70 mb-1">No conversations yet</p>
                    <p className="text-xs opacity-60">WhatsApp conversations will appear here once synced from your connected number.</p>
                </div>
            ) : (
                conversations.map((conv) => (
                    <div
                        key={conv.id}
                        onClick={() => onSelect(conv.id)}
                        className={`p-4 border-b border-border/50 cursor-pointer transition-colors hover:bg-muted/50 ${selectedId === conv.id ? 'bg-primary/5 border-l-2 border-l-primary' : ''}`}
                    >
                        <div className="flex justify-between items-start mb-1">
                            <div className="flex items-center gap-2">
                                <div className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0 ${conv.avatarColor || 'bg-gradient-to-br from-primary to-orange-400'}`}>
                                    {(conv.contactName || '?').substring(0, 2).toUpperCase()}
                                </div>
                                <span className={`font-medium text-sm ${selectedId === conv.id ? 'text-primary' : 'text-foreground'}`}>
                                    {conv.contactName}
                                </span>
                            </div>
                            <div className="flex items-center gap-1.5 flex-shrink-0">
                                <span className="text-xs text-muted-foreground">{conv.time}</span>
                                {conv.unread > 0 && (
                                    <span className="h-4 w-4 rounded-full bg-primary text-black text-[9px] flex items-center justify-center font-bold">
                                        {conv.unread}
                                    </span>
                                )}
                            </div>
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-1 ml-10">{conv.lastMessage}</p>
                        {conv.tags?.length > 0 && (
                            <div className="flex mt-1.5 gap-1.5 ml-10">
                                {conv.tags.slice(0, 2).map(tag => (
                                    <span key={tag} className="text-[9px] px-1.5 py-0.5 rounded-full bg-muted text-muted-foreground uppercase tracking-wider">
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                ))
            )}
        </div>
    </div>
);

// ─── Chat Area ───────────────────────────────────────────────────────────────
const ChatArea = ({ conversation, onSend, sending, loadingMessages }) => {
    const [draft, setDraft] = useState('');
    const messagesEndRef = useRef(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [conversation?.messages]);

    if (!conversation) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground gap-3">
                <ChatBubbleLeftEllipsisIcon className="h-16 w-16 opacity-20" />
                <p className="text-sm">Select a conversation to start chatting</p>
            </div>
        );
    }

    const handleSend = () => {
        if (!draft.trim()) return;
        onSend(conversation.id, draft.trim());
        setDraft('');
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
    };

    const applyAISuggestion = (text) => setDraft(text.replace(/['"]/g, ''));

    return (
        <div className="flex-1 flex flex-col h-full bg-[#0E1117] relative overflow-hidden">
            {/* Header */}
            <div className="h-16 border-b border-border flex items-center justify-between px-6 bg-card/50 backdrop-blur-sm z-10 flex-shrink-0">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary to-orange-400 flex items-center justify-center text-white font-bold text-sm">
                        {(conversation.contactName || '?').substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                        <h3 className="font-semibold text-foreground text-sm">{conversation.contactName}</h3>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                            Online via WhatsApp · {conversation.phone || ''}
                        </span>
                    </div>
                </div>
                <div className="flex gap-1">
                    {[PhoneIcon, VideoCameraIcon, EllipsisHorizontalIcon].map((Icon, i) => (
                        <button key={i} className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-lg transition-colors">
                            <Icon className="h-5 w-5" />
                        </button>
                    ))}
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {loadingMessages ? (
                    <div className="flex items-center justify-center h-24">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" />
                    </div>
                ) : conversation.messages?.length === 0 ? (
                    <div className="text-center text-muted-foreground text-xs py-8 opacity-50">
                        No messages yet. Send the first message below.
                    </div>
                ) : (
                    conversation.messages?.map((msg, i) => (
                        <div key={i} className={`flex ${msg.isOwn ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[70%] rounded-2xl p-3.5 text-sm shadow-sm ${msg.isOwn
                                ? 'bg-primary text-[#0E1117] rounded-br-sm'
                                : 'bg-card border border-border text-foreground rounded-bl-sm'
                                }`}>
                                <p className="whitespace-pre-wrap">{msg.text}</p>
                                <div className={`text-[10px] mt-1 text-right ${msg.isOwn ? 'text-black/60' : 'text-muted-foreground'}`}>
                                    {msg.time} {msg.isOwn && <CheckCircleIcon className="h-3 w-3 inline ml-1" />}
                                </div>
                            </div>
                        </div>
                    ))
                )}

                {/* AI Suggestion — show when last message is inbound */}
                {!loadingMessages && conversation.messages?.length > 0 && !conversation.messages[conversation.messages.length - 1]?.isOwn && (
                    <div className="flex justify-start">
                        <div className="bg-muted/20 border border-primary/20 rounded-xl p-3 max-w-sm animate-fade-in">
                            <div className="flex items-center gap-2 mb-2 text-xs text-primary font-medium">
                                <BoltIcon className="h-3 w-3" /> AI Suggestion
                            </div>
                            <p className="text-xs text-foreground/80 italic mb-2">
                                &ldquo;Hi! Thank you for your interest. I&apos;d love to help you find the perfect property. Could you tell me your preferred location and budget range?&rdquo;
                            </p>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => applyAISuggestion("Hi! Thank you for your interest. I'd love to help you find the perfect property. Could you tell me your preferred location and budget range?")}
                                    className="text-xs bg-primary/10 text-primary px-3 py-1 rounded hover:bg-primary/20 transition-colors"
                                >Apply</button>
                                <button className="text-xs bg-muted text-muted-foreground px-3 py-1 rounded hover:bg-muted/80 transition-colors">Dismiss</button>
                            </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 border-t border-border bg-card flex-shrink-0">
                <div className="flex items-end gap-2 bg-background border border-border rounded-xl p-2 focus-within:ring-2 focus-within:ring-primary/50 focus-within:border-primary transition-all">
                    <button className="p-2 text-muted-foreground hover:text-primary transition-colors self-end">
                        <PaperClipIcon className="h-5 w-5" />
                    </button>
                    <textarea
                        rows={1}
                        value={draft}
                        onChange={e => setDraft(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Type a message... (Enter to send)"
                        style={{ resize: 'none', minHeight: '36px', maxHeight: '120px' }}
                        className="flex-1 bg-transparent border-none focus:ring-0 text-sm text-foreground placeholder:text-muted-foreground py-1 leading-relaxed"
                    />
                    <button className="p-2 text-muted-foreground hover:text-primary transition-colors self-end">
                        <FaceSmileIcon className="h-5 w-5" />
                    </button>
                    <button
                        onClick={handleSend}
                        disabled={!draft.trim() || sending}
                        className="p-2 bg-primary text-[#0E1117] rounded-lg hover:shadow-[0_0_15px_rgba(249,115,22,0.4)] transition-all self-end disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {sending ? <ArrowPathIcon className="h-5 w-5 animate-spin" /> : <PaperAirplaneIcon className="h-5 w-5" />}
                    </button>
                </div>
            </div>
        </div>
    );
};

// ─── CRM Panel ───────────────────────────────────────────────────────────────
const CRMPanel = ({ conversation }) => {
    if (!conversation) return <div className="w-72 border-l border-border bg-card hidden lg:block" />;
    return (
        <div className="w-72 border-l border-border bg-card hidden lg:flex flex-col h-full overflow-y-auto flex-shrink-0">
            <div className="p-5 border-b border-border text-center">
                <div className="h-16 w-16 mx-auto rounded-full bg-gradient-to-br from-primary to-orange-400 flex items-center justify-center mb-3 text-white font-bold text-xl">
                    {(conversation.contactName || '?').substring(0, 2).toUpperCase()}
                </div>
                <h3 className="text-base font-semibold text-foreground">{conversation.contactName}</h3>
                {conversation.phone && <p className="text-xs text-muted-foreground">{conversation.phone}</p>}
            </div>

            <div className="p-5 space-y-5">
                <div>
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Contact Details</h4>
                    <dl className="space-y-2 text-xs">
                        {[
                            { label: 'Phone', value: conversation.phone },
                            { label: 'Messages', value: conversation.messages?.length ? `${conversation.messages.length} total` : null },
                            { label: 'Last Active', value: conversation.time },
                            { label: 'Unread', value: conversation.unread > 0 ? `${conversation.unread} unread` : null },
                        ].filter(r => r.value).map(row => (
                            <div key={row.label} className="flex justify-between gap-2">
                                <dt className="text-muted-foreground">{row.label}</dt>
                                <dd className="text-foreground text-right truncate">{row.value}</dd>
                            </div>
                        ))}
                    </dl>
                </div>

                {conversation.tags?.length > 0 && (
                    <div>
                        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Tags</h4>
                        <div className="flex flex-wrap gap-1.5">
                            {conversation.tags.map(tag => (
                                <span key={tag} className="text-[9px] px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 uppercase tracking-wider">{tag}</span>
                            ))}
                        </div>
                    </div>
                )}

                <div>
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Quick Actions</h4>
                    <div className="space-y-2">
                        <a
                            href={`/lms/leads?search=${encodeURIComponent(conversation.phone || conversation.contactName)}`}
                            className="block text-center p-2 text-xs bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-gray-300 transition-all"
                        >
                            Search in CRM →
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
};

// ─── Main Page ───────────────────────────────────────────────────────────────
export default function Inbox() {
    const [selectedId, setSelectedId] = useState(null);
    const [conversations, setConversations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadingMessages, setLoadingMessages] = useState(false);
    const [sending, setSending] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const { user } = useAuth();

    // ── Fetch conversations list from WA backend ──────────────────────────────
    useEffect(() => {
        if (!user) return;
        const fetchConversations = async () => {
            setLoading(true);
            try {
                const res = await conversationsAPI.getConversations({ limit: 50 });
                // Backend: { success, data: { data: [...], pagination: {...} } }
                const root = res.data?.data || res.data || {};
                const convList = Array.isArray(root) ? root : (root.data || root.conversations || []);

                if (convList.length > 0) {
                    const mapped = convList.map((conv, i) => mapConversation(conv, i));
                    setConversations(mapped);
                    setSelectedId(mapped[0]?.id);
                    // Auto-load messages for first conversation
                    if (mapped[0]?.phone) {
                        loadMessages(mapped[0].id, mapped[0].phone, mapped);
                    }
                } else {
                    setConversations([]);
                }
            } catch (err) {
                console.error('[Inbox] Failed to load conversations:', err);
                toast.error('Could not load conversations. Check your WhatsApp settings.');
                setConversations([]);
            } finally {
                setLoading(false);
            }
        };
        fetchConversations();
    }, [user]);

    // ── Load messages for a specific conversation ─────────────────────────────
    const loadMessages = useCallback(async (convId, phone, convList) => {
        if (!phone) return;
        setLoadingMessages(true);
        try {
            const res = await conversationsAPI.getMessages(phone);
            // Backend: { success, data: [...] }
            const msgs = res.data?.data || res.data || [];
            const messageList = Array.isArray(msgs) ? msgs : [];
            const mapped = messageList.map(mapMessage);

            const updateList = convList || conversations;
            setConversations(prev => prev.map(c =>
                c.id === convId ? { ...c, messages: mapped, unread: 0 } : c
            ));
        } catch (err) {
            console.warn('[Inbox] Failed to load messages for', phone, err.message);
        } finally {
            setLoadingMessages(false);
        }
    }, [conversations]);

    // ── Handle conversation selection ─────────────────────────────────────────
    const handleSelect = (convId) => {
        setSelectedId(convId);
        const conv = conversations.find(c => c.id === convId);
        if (conv && conv.messages.length === 0 && conv.phone) {
            loadMessages(convId, conv.phone);
        }
    };

    // ── Handle message send ───────────────────────────────────────────────────
    const handleSend = async (convId, text) => {
        const conv = conversations.find(c => c.id === convId);
        if (!conv?.phone) {
            toast.error('Cannot send: no phone number for this conversation');
            return;
        }

        setSending(true);
        const newMsg = {
            text,
            time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
            isOwn: true
        };

        // Optimistic update
        setConversations(prev => prev.map(c =>
            c.id === convId
                ? { ...c, messages: [...(c.messages || []), newMsg], lastMessage: text }
                : c
        ));

        try {
            await conversationsAPI.sendMessage({ to: conv.phone, message: text });
            toast.success('Message sent!', { duration: 2000 });
        } catch (err) {
            console.error('[Inbox] Send failed:', err);
            const errMsg = err.response?.data?.message || 'Failed to send message';
            toast.error(errMsg);
            // Revert optimistic update on failure
            setConversations(prev => prev.map(c =>
                c.id === convId
                    ? { ...c, messages: (c.messages || []).filter(m => m !== newMsg) }
                    : c
            ));
        } finally {
            setSending(false);
        }
    };

    const filtered = conversations.filter(c =>
        c.contactName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.lastMessage?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.phone?.includes(searchTerm)
    );

    const selectedConversation = conversations.find(c => c.id === selectedId);

    return (
        <Layout>
            <div className="h-[calc(100vh-8rem)] bg-card border border-border rounded-xl shadow-soft flex overflow-hidden animate-fade-in -mx-4 sm:mx-0 mt-2">
                <ConversationList
                    conversations={filtered}
                    selectedId={selectedId}
                    onSelect={handleSelect}
                    searchTerm={searchTerm}
                    onSearchChange={setSearchTerm}
                    loading={loading}
                />
                <ChatArea
                    conversation={selectedConversation}
                    onSend={handleSend}
                    sending={sending}
                    loadingMessages={loadingMessages}
                />
                <CRMPanel conversation={selectedConversation} />
            </div>
        </Layout>
    );
}
