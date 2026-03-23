import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { adminAPI } from '../../utils/api';
import { ChevronDown, Globe, Search, X } from 'lucide-react';

export default function ClientSelector() {
    const { user, selectedClient, setSelectedClient } = useAuth();
    const [clients, setClients] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState('');

    useEffect(() => {
        if (user?.is_super_admin) {
            fetchClients();
        }
    }, [user]);

    const fetchClients = async () => {
        try {
            setLoading(true);
            const response = await adminAPI.getClients({ limit: 100, status: 'active' });
            const clientList = response.data?.data || response.data?.rows || [];
            setClients(clientList);
        } catch (error) {
            console.error('Failed to fetch clients:', error);
        } finally {
            setLoading(false);
        }
    };

    if (!user?.is_super_admin) return null;

    const filteredClients = clients.filter(c =>
        c.name?.toLowerCase().includes(search.toLowerCase()) ||
        c.slug?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 transition-all duration-200 text-sm font-medium text-white group"
            >
                <Globe size={16} className="text-blue-400 group-hover:scale-110 transition-transform" />
                <span className="max-w-[120px] truncate">
                    {selectedClient ? selectedClient.name : 'All Clients (SA)'}
                </span>
                <ChevronDown size={14} className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {isOpen && (
                <div className="absolute top-full right-0 mt-2 w-64 rounded-xl glass-morphism border border-white/20 shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="p-2 border-b border-white/10">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" size={14} />
                            <input
                                type="text"
                                placeholder="Search clients..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full pl-9 pr-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-1 focus:ring-blue-500/50"
                                autoFocus
                            />
                        </div>
                    </div>

                    <div className="max-h-60 overflow-y-auto custom-scrollbar">
                        <button
                            onClick={() => {
                                setSelectedClient(null);
                                setIsOpen(false);
                            }}
                            className={`w-full px-4 py-2 text-left text-sm hover:bg-white/10 transition-colors ${!selectedClient ? 'text-blue-400 font-bold' : 'text-white/70'}`}
                        >
                            Default (Self)
                        </button>

                        {loading ? (
                            <div className="px-4 py-3 text-xs text-center text-white/40 italic">Loading clients...</div>
                        ) : filteredClients.length > 0 ? (
                            filteredClients.map((client) => (
                                <button
                                    key={client._id || client.id}
                                    onClick={() => {
                                        setSelectedClient({ id: client._id || client.id, name: client.name });
                                        setIsOpen(false);
                                    }}
                                    className={`w-full px-4 py-2 text-left text-sm hover:bg-white/10 transition-colors border-l-2 ${selectedClient?.id === (client._id || client.id)
                                            ? 'border-blue-500 bg-blue-500/10 text-blue-400 font-medium'
                                            : 'border-transparent text-white/70'
                                        }`}
                                >
                                    <div className="font-medium truncate">{client.name}</div>
                                    <div className="text-[10px] text-white/30 truncate">{client.slug || client.email}</div>
                                </button>
                            ))
                        ) : (
                            <div className="px-4 py-3 text-xs text-center text-white/40">No clients found</div>
                        )}
                    </div>

                    {selectedClient && (
                        <div className="p-1 border-t border-white/10 bg-white/5">
                            <button
                                onClick={() => setSelectedClient(null)}
                                className="w-full flex items-center justify-center gap-1.5 py-1 text-[10px] uppercase tracking-wider font-bold text-red-400 hover:text-red-300 transition-colors"
                            >
                                <X size={10} /> Clear Context
                            </button>
                        </div>
                    )}
                </div>
            )}

            {/* Backdrop for closing */}
            {isOpen && (
                <div
                    className="fixed inset-0 z-40"
                    onClick={() => setIsOpen(false)}
                />
            )}

            <style jsx>{`
        .glass-morphism {
          background: rgba(23, 23, 33, 0.95);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.2);
        }
      `}</style>
        </div>
    );
}
