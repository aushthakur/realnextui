import Head from 'next/head';
import { useRouter } from 'next/router';
import Layout from '../../components/Layout';
import {
    Settings,
    Shield,
    Zap,
    Globe,
    Lock,
    Database,
    Bell,
    Cpu,
    ChevronRight,
    Search,
    ExternalLink
} from 'lucide-react';

const SettingsCard = ({ title, description, icon: Icon, children }) => (
    <div className="bg-white border border-slate-200 rounded-none p-8 mb-6 shadow-sm hover:border-blue-300 transition-all group">
        <div className="flex items-start gap-6">
            <div className="p-3 bg-slate-50 border border-slate-100 text-slate-400 group-hover:text-blue-600 transition-colors">
                <Icon className="h-6 w-6 stroke-[1.5]" />
            </div>
            <div className="flex-1">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest">{title}</h3>
                <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-widest">{description}</p>
                <div className="mt-8">
                    {children}
                </div>
            </div>
        </div>
    </div>
);

export default function AdminSettings() {
    const router = useRouter();

    return (
        <Layout>
            <Head>
                <title>Control Nexus | Super Admin</title>
            </Head>


            <div className="min-h-screen bg-white">
                <div className="max-w-[1200px] mx-auto p-8 space-y-10 animate-fade-in pb-20">

                    {/* Header */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-100 pb-8">
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <span className="px-2 py-0.5 bg-blue-600 text-[10px] font-bold text-white uppercase tracking-widest">CONFIGURATION</span>
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Global Directives</span>
                            </div>
                            <h1 className="text-4xl font-bold text-slate-900 tracking-tighter uppercase flex items-center gap-4">
                                Control Nexus
                                <Settings className="h-8 w-8 text-blue-600" />
                            </h1>
                            <p className="text-xs font-bold text-slate-400 mt-2 uppercase tracking-widest">
                                Configure system environment, security policies and global parameters
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-6">
                        <SettingsCard
                            title="ENVIRONMENT ARCHITECTURE"
                            description="Global system operational parameters and node defaults"
                            icon={Globe}
                        >
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-[10px] font-bold uppercase tracking-widest">
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between p-4 bg-slate-50 border-l-4 border-blue-600">
                                        <span className="text-slate-600">SYSTEM PRODUCTION STATUS</span>
                                        <span className="text-blue-600">OPERATIONAL</span>
                                    </div>
                                    <div className="flex items-center justify-between p-4 bg-slate-50 border-l-4 border-slate-200">
                                        <span className="text-slate-600">GLOBAL NODE LIMIT</span>
                                        <span className="text-slate-900">UNLIMITED</span>
                                    </div>
                                </div>
                                <div className="space-y-4 text-center p-12 border border-dashed border-slate-200 bg-slate-50/30">
                                    <p className="text-slate-400">INTERFACE COMING SOON</p>
                                    <button className="text-blue-600 hover:underline">ACCESS REGISTRY ARCHIVE</button>
                                </div>
                            </div>
                        </SettingsCard>

                        <SettingsCard
                            title="SECURITY PROTOCOLS"
                            description="Authentication nexus and authorization gatekeepers"
                            icon={Shield}
                        >
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                {[
                                    { label: 'OAUTH CONTEXT', status: 'ENABLED', icon: Lock },
                                    { label: 'ENCRYPTION NODE', status: 'AES-256', icon: Shield },
                                    { label: 'ACCESS TELEMETRY', status: 'ACTIVE', icon: Zap }
                                ].map(({ label, status, icon: Icon }) => (
                                    <div key={label} className="p-4 border border-slate-100 bg-slate-50 hover:border-blue-200 transition-all cursor-pointer">
                                        <div className="flex items-center gap-3 mb-2">
                                            <Icon className="h-4 w-4 text-slate-400" />
                                            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">{label}</span>
                                        </div>
                                        <p className="text-xs font-bold text-slate-900">{status}</p>
                                    </div>
                                ))}
                            </div>
                        </SettingsCard>

                        <SettingsCard
                            title="DATA PERSISTENCE"
                            description="Database clusters and caching layer topology"
                            icon={Database}
                        >
                            <div className="p-8 border-2 border-dashed border-slate-100 text-center">
                                <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Topology Visualization Pending Deployment</p>
                            </div>
                        </SettingsCard>
                    </div>

                </div>
            </div>
        </Layout>
    );
}
