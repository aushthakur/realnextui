import { useState, useEffect, useRef } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Layout from '../../../components/Layout';
import { Button } from '../../../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/Card';
import { Input } from '../../../components/ui/Input';
import { conversationsAPI } from '../../../utils/api';
import { toast } from 'react-hot-toast';
import {
    ChatBubbleLeftIcon,
    ArrowLeftIcon,
    PaperAirplaneIcon,
    UserCircleIcon,
    XMarkIcon,
    MagnifyingGlassIcon,
    FunnelIcon,
    BoltIcon,
    ChatBubbleOvalLeftEllipsisIcon,
    ChevronRightIcon,
    ClockIcon,
    CheckCircleIcon,
    HashtagIcon,
    EllipsisHorizontalIcon
} from '@heroicons/react/24/outline';
import { motion, AnimatePresence } from 'framer-motion';

export default function LiveChatInbox() {
    const router = useRouter();
    const returnTo = typeof router.query?.returnTo === 'string'
        ? decodeURIComponent(router.query.returnTo)
        : '';
    const [conversations, setConversations] = useState([]);
    const [loadingConvos, setLoadingConvos] = useState(true);
    const [activeChat, setActiveChat] = useState(null);
    const [messages, setMessages] = useState([]);
    const [loadingMessages, setLoadingMessages] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    // New message form
    const [messageText, setMessageText] = useState('');
    const [sending, setSending] = useState(false);
    const messagesEndRef = useRef(null);

    // Initial Load & Polling for Conversations
    useEffect(() => {
        fetchConversations();
        const interval = setInterval(fetchConversations, 10000); // Poll every 10s
        return () => clearInterval(interval);
    }, []);

    // Polling active chat messages
    useEffect(() => {
        let interval;
        if (activeChat) {
            fetchMessages(activeChat.phone_number);
            interval = setInterval(() => fetchMessages(activeChat.phone_number, true), 5000); // Poll active chat every 5s
        }
        return () => {
            if (interval) clearInterval(interval);
        };
    }, [activeChat?.phone_number]);

    // Deep-link support: /wa-marketing/live-chat?number=...
    // Opens that conversation automatically from analytics page clicks.
    useEffect(() => {
        if (!router.isReady) return;
        const queryNumber = (router.query?.number || '').toString().trim();
        if (!queryNumber || conversations.length === 0) return;

        const normalize = (value) => (value || '').toString().replace(/\D/g, '');
        const queryNorm = normalize(queryNumber);

        const found = conversations.find((c) => {
            const n = normalize(c.phone_number);
            return n === queryNorm || n.endsWith(queryNorm.slice(-10)) || queryNorm.endsWith(n.slice(-10));
        });

        if (found) {
            if (!activeChat || activeChat.phone_number !== found.phone_number) {
                setActiveChat(found);
            }
            return;
        }

        // If not in sidebar list yet, still open a temporary chat shell and try loading messages.
        if (!activeChat || normalize(activeChat.phone_number) !== queryNorm) {
            setActiveChat({
                _id: `query-${queryNumber}`,
                phone_number: queryNumber,
                contact_name: queryNumber,
                unread_count: 0
            });
            fetchMessages(queryNumber);
        }
    }, [router.isReady, router.query?.number, conversations]);

    // Scroll to bottom on new messages
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    useEffect(() => {
        const searchFromFilters = typeof router.query?.flt_search === 'string' ? router.query.flt_search : '';
        if (searchFromFilters !== searchTerm) {
            setSearchTerm(searchFromFilters);
        }
    }, [router.query?.flt_search]);

    const fetchConversations = async () => {
        try {
            const first = await conversationsAPI.getConversations({ page: 1, limit: 500 });
            const firstData = first.data?.data || {};
            const firstBatch = Array.isArray(firstData) ? firstData : (firstData.data || []);
            const pagination = firstData.pagination || {};
            const totalPages = Math.max(Number(pagination.total_pages || 1), 1);

            if (totalPages <= 1) {
                const sortedSingle = [...firstBatch].sort((a, b) => new Date(b.last_timestamp) - new Date(a.last_timestamp));
                setConversations(sortedSingle);
                return;
            }

            const remainingPages = Array.from({ length: totalPages - 1 }, (_, idx) => idx + 2);
            const remainingResponses = await Promise.all(
                remainingPages.map((p) => conversationsAPI.getConversations({ page: p, limit: 500 }))
            );
            const remaining = remainingResponses.flatMap((res) => {
                const d = res.data?.data || {};
                return Array.isArray(d) ? d : (d.data || []);
            });

            const combined = [...firstBatch, ...remaining];
            const uniqueByConversation = [];
            const seen = new Set();
            combined.forEach((c) => {
                const key = c?._id || c?.id || c?.phone_number;
                if (!key || seen.has(key)) return;
                seen.add(key);
                uniqueByConversation.push(c);
            });

            const sorted = uniqueByConversation.sort((a, b) => new Date(b.last_timestamp) - new Date(a.last_timestamp));
            setConversations(sorted);
        } catch (error) {
            console.error('Failed to fetch conversations:', error);
            toast.error('Failed to load conversations');
        } finally {
            setLoadingConvos(false);
        }
    };

    const fetchMessages = async (number, silent = false) => {
        if (!silent) setLoadingMessages(true);
        try {
            const res = await conversationsAPI.getMessages(number);
            const msgs = res.data?.data || [];
            setMessages((Array.isArray(msgs) ? msgs : msgs.data || []).sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp)));
        } catch (error) {
            console.error('Failed to fetch messages:', error);
            if (!silent) toast.error('Failed to load chat history');
        } finally {
            if (!silent) setLoadingMessages(false);
        }
    };

    const handleSend = async (e) => {
        e.preventDefault();
        if (!messageText.trim() || !activeChat) return;

        const val = messageText;
        setMessageText(''); // Optimistic clear
        setSending(true);

        try {
            const tempMsg = {
                _id: Date.now().toString(),
                number: activeChat.phone_number,
                body: val,
                direction: 'outgoing',
                type: 'text',
                timestamp: new Date().toISOString()
            };
            setMessages(prev => [...prev, tempMsg]);

            await conversationsAPI.sendMessage({
                to: activeChat.phone_number,
                message: val,
                phone_number_id: activeChat.phone_number_id
            });

            fetchMessages(activeChat.phone_number, true);
        } catch (error) {
            console.error('Send failed:', error);
            toast.error(error.response?.data?.message || 'Failed to send message');
            setMessageText(val); // Restore on error
        } finally {
            setSending(false);
        }
    };

    const formatTime = (ts) => {
        if (!ts) return '';
        const date = new Date(ts);
        const isToday = date.toDateString() === new Date().toDateString();
        return isToday
            ? date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            : date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    };

    const unreadFilter = typeof router.query?.flt_unread === 'string' ? router.query.flt_unread : 'all';
    const statusFilter = typeof router.query?.flt_status === 'string' ? router.query.flt_status : 'all';

    const filteredConversations = conversations.filter(c => {
        const matchesSearch =
            (c.contact_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
            (c.phone_number || '').includes(searchTerm);
        const matchesUnread =
            unreadFilter === 'all' ||
            (unreadFilter === 'yes' && (c.unread_count || 0) > 0) ||
            (unreadFilter === 'no' && (c.unread_count || 0) === 0);
        const conversationStatus = (c.status || 'open').toLowerCase();
        const matchesStatus = statusFilter === 'all' || conversationStatus === statusFilter.toLowerCase();

        return matchesSearch && matchesUnread && matchesStatus;
    });

    return (
        <Layout>
            <Head>
                <title>Shared inbox | RealNext</title>
            </Head>

            <div className="relative flex flex-col h-[calc(100vh-140px)] bg-background text-foreground overflow-hidden rounded-2xl border border-border shadow-sm">
                <div className="relative z-10 flex flex-1 overflow-hidden">
                    {/* ─── Sidebar ─────────────────────────────────────────────── */}
                    <div className="w-80 md:w-[400px] border-r border-border flex flex-col bg-card">
                        <div className="p-6 space-y-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h1 className="text-2xl font-semibold text-foreground tracking-tight">
                                        Shared inbox
                                    </h1>
                                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mt-1.5">Active conversations</p>
                                </div>
                                <div className="h-9 w-9 bg-muted border border-border rounded-lg flex items-center justify-center text-muted-foreground font-semibold text-xs transition-all">
                                    {filteredConversations.length}
                                </div>
                            </div>

                            <div className="relative group">
                                <MagnifyingGlassIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                                <input
                                    placeholder="Search conversations..."
                                    className="w-full pl-11 pr-4 h-11 bg-muted/40 border border-border rounded-xl text-sm font-medium text-foreground placeholder:text-muted-foreground/60 focus:ring-2 focus:ring-primary/10 focus:border-primary/40 focus:bg-background transition-all outline-none"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto px-4 pb-8 space-y-2 custom-scrollbar">
                            {loadingConvos && conversations.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-20 gap-3">
                                    <div className="h-8 w-8 border-2 border-muted border-t-primary rounded-full animate-spin" />
                                    <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Syncing Node...</span>
                                </div>
                            ) : filteredConversations.length === 0 ? (
                                <div className="py-20 text-center px-8">
                                    <div className="h-14 w-14 bg-muted border border-border rounded-xl flex items-center justify-center mx-auto mb-5 shadow-sm">
                                        <ChatBubbleOvalLeftEllipsisIcon className="w-7 h-7 text-muted-foreground/40" />
                                    </div>
                                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">No matches found</p>
                                    <p className="text-xs font-medium text-muted-foreground/60 mt-1.5">Try adjusting your search query.</p>
                                </div>
                            ) : (
                                <AnimatePresence mode="popLayout">
                                    {filteredConversations.map((convo) => (
                                        <motion.button
                                            layout
                                            initial={{ opacity: 0, x: -5 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, scale: 0.98 }}
                                            key={convo._id}
                                            onClick={() => setActiveChat(convo)}
                                            className={`w-full p-4 rounded-xl flex gap-4 text-left transition-all relative group ${activeChat?._id === convo._id
                                                ? 'bg-primary/5 border border-primary/20 shadow-sm'
                                                : 'border border-transparent hover:bg-muted/50 active:scale-[0.99]'
                                                }`}
                                        >
                                            <div className="relative flex-shrink-0">
                                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${activeChat?._id === convo._id ? 'bg-primary/10 border border-primary/20' : 'bg-muted border border-border'
                                                    }`}>
                                                    <UserCircleIcon className={`w-8 h-8 ${activeChat?._id === convo._id ? 'text-primary' : 'text-muted-foreground/40'}`} />
                                                </div>
                                                {convo.unread_count > 0 && (
                                                    <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-lg bg-primary text-white text-[10px] font-semibold border-2 border-card shadow-sm">
                                                        {convo.unread_count}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0 flex flex-col justify-center">
                                                <div className="flex justify-between items-center mb-0.5">
                                                    <h3 className={`text-sm font-semibold truncate ${activeChat?._id === convo._id ? 'text-foreground' : 'text-foreground/80'}`}>
                                                        {convo.contact_name || convo.phone_number}
                                                    </h3>
                                                    <span className="text-[9px] font-semibold text-muted-foreground uppercase tracking-wider shrink-0 ml-2">
                                                        {formatTime(convo.last_timestamp)}
                                                    </span>
                                                </div>
                                                <p className={`text-xs font-medium truncate ${activeChat?._id === convo._id ? 'text-primary/70' : 'text-muted-foreground'}`}>
                                                    {convo.last_message || 'Media message...'}
                                                </p>
                                            </div>
                                            {activeChat?._id === convo._id && (
                                                <motion.div
                                                    layoutId="active-indicator"
                                                    className="absolute right-3 top-1/2 -translate-y-1/2 h-8 w-1 bg-primary rounded-full"
                                                />
                                            )}
                                        </motion.button>
                                    ))}
                                </AnimatePresence>
                            )}
                        </div>

                        {/* Sidebar Footer */}
                        <div className="p-4 bg-muted/20 border-t border-border flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="h-2 w-2 rounded-full bg-emerald-500" />
                                <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">System online</span>
                            </div>
                            <button className="p-2 text-muted-foreground/50 hover:text-primary transition-colors">
                                <ClockIcon className="h-4 w-4" />
                            </button>
                        </div>
                    </div>

                    {/* ─── Chat Area ────────────────────────────────────────────── */}
                    <div className="flex-1 flex flex-col bg-background relative">
                        {activeChat ? (
                            <>
                                {/* Chat Header */}
                                <div className="h-20 px-8 border-b border-border bg-card flex items-center justify-between z-10">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-xl bg-muted border border-border flex items-center justify-center">
                                            <UserCircleIcon className="w-8 h-8 text-muted-foreground/40" />
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2.5">
                                                <h2 className="text-base font-semibold text-foreground tracking-tight">
                                                    {activeChat.contact_name || activeChat.phone_number}
                                                </h2>
                                                <div className="px-2 py-0.5 bg-emerald-50 text-emerald-700 text-[9px] font-semibold uppercase rounded-md border border-emerald-100 tracking-wider">Verified contact</div>
                                            </div>
                                            <div className="flex items-center gap-2 mt-1">
                                                <span className="text-[10px] font-medium text-muted-foreground tracking-wider">Number: {activeChat.phone_number}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button className="h-9 w-9 bg-muted border border-border text-muted-foreground rounded-lg flex items-center justify-center hover:bg-muted/80 hover:text-foreground transition-all shadow-sm">
                                            <BoltIcon className="w-4.5 h-4.5" />
                                        </button>
                                        <button
                                            onClick={() => setActiveChat(null)}
                                            className="h-9 w-9 bg-muted border border-border text-muted-foreground rounded-lg flex items-center justify-center hover:bg-rose-50 hover:text-rose-600 transition-all shadow-sm"
                                        >
                                            <XMarkIcon className="w-4.5 h-4.5" />
                                        </button>
                                    </div>
                                </div>

                                {/* Messages Area */}
                                <div className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar relative bg-muted/5">
                                    {loadingMessages && messages.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center h-full gap-3">
                                            <div className="h-8 w-8 border-2 border-muted border-t-primary rounded-full animate-spin" />
                                            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Loading chat history...</p>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col gap-6 relative z-10">
                                            {messages.map((msg, idx) => {
                                                const isOut = msg.direction === 'outgoing';
                                                return (
                                                    <motion.div
                                                        initial={{ opacity: 0, y: 5 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        key={msg._id || idx}
                                                        className={`flex ${isOut ? 'justify-end' : 'justify-start'}`}
                                                    >
                                                        <div className={`max-w-[75%] space-y-1.5`}>
                                                            <div className={`px-4 py-3 shadow-sm transition-all text-sm leading-relaxed ${isOut
                                                                ? 'bg-primary text-white rounded-2xl rounded-tr-none'
                                                                : 'bg-card text-foreground border border-border rounded-2xl rounded-tl-none'
                                                                }`}>
                                                                <p className="whitespace-pre-wrap">{msg.body}</p>
                                                            </div>
                                                            <div className={`flex items-center gap-2 px-1 ${isOut ? 'justify-end' : 'justify-start'}`}>
                                                                <span className="text-[10px] font-medium text-muted-foreground uppercase">{formatTime(msg.timestamp)}</span>
                                                                {isOut && <CheckCircleIcon className="h-3 w-3 text-primary/60" />}
                                                            </div>
                                                        </div>
                                                    </motion.div>
                                                );
                                            })}
                                            <div ref={messagesEndRef} className="h-2" />
                                        </div>
                                    )}
                                </div>

                                {/* Reply Area */}
                                <div className="p-6 bg-card border-t border-border relative z-20">
                                    <form onSubmit={handleSend} className="max-w-4xl mx-auto flex gap-3 items-center">
                                        <div className="flex-1 relative">
                                            <Input
                                                placeholder="Type your message..."
                                                className="bg-muted/40 border-border h-12 rounded-xl px-5 text-sm font-medium text-foreground placeholder:text-muted-foreground/60 focus:ring-2 focus:ring-primary/10 focus:border-primary/40 focus:bg-background transition-all outline-none"
                                                value={messageText}
                                                onChange={(e) => setMessageText(e.target.value)}
                                                disabled={sending}
                                            />
                                        </div>
                                        <Button
                                            type="submit"
                                            className="h-12 w-12 rounded-xl p-0 bg-primary text-white shadow-md flex items-center justify-center transition-all hover:translate-y-[-1px] active:translate-y-0"
                                            disabled={!messageText.trim() || sending}
                                        >
                                            {sending ? (
                                                <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            ) : (
                                                <PaperAirplaneIcon className="w-5 h-5 -rotate-45" />
                                            )}
                                        </Button>
                                    </form>
                                </div>
                            </>
                        ) : (
                            <div className="flex-1 flex flex-col items-center justify-center p-12 text-center bg-muted/5 relative">
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="relative mb-8"
                                >
                                    <div className="bg-card p-10 rounded-3xl border border-border shadow-sm flex items-center justify-center relative z-10 text-primary/10">
                                        <ChatBubbleLeftIcon className="w-20 h-20 stroke-[1.5]" />
                                    </div>
                                    <div className="absolute -bottom-3 -right-3 h-12 w-12 bg-primary text-white rounded-2xl shadow-lg flex items-center justify-center z-20">
                                        <ChatBubbleOvalLeftEllipsisIcon className="h-6 w-6" />
                                    </div>
                                </motion.div>
                                <h3 className="text-2xl font-semibold text-foreground tracking-tight">
                                    Your shared inbox
                                </h3>
                                <p className="mt-3 text-sm font-medium text-muted-foreground max-w-sm mx-auto leading-relaxed">
                                    Select a conversation from the sidebar to start chatting. Your team can view and reply to all synced WhatsApp messages.
                                </p>
                                <div className="mt-10 flex items-center gap-4 justify-center">
                                    <div className="px-3 py-1 bg-muted border border-border rounded-lg text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Sync active</div>
                                    <div className="px-3 py-1 bg-muted border border-border rounded-lg text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Secure channel</div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <style jsx>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 6px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: #f1f5f9;
                    border-radius: 10px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: #e2e8f0;
                }
                .uppercaseLeading {
                    line-height: 0.9;
                }
            `}</style>
        </Layout>
    );
}
