import Link from 'next/link';
import {
    LayoutDashboard,
    Building2,
    CreditCard,
    Briefcase,
    Activity,
    Users,
    ShieldCheck,
    Settings2
} from 'lucide-react';

const AdminTabs = ({ currentPath }) => {
    const tabs = [
        { label: 'Overview', href: '/admin', icon: LayoutDashboard },
        { label: 'Clients', href: '/admin/clients', icon: Building2 },
        { label: 'Plans', href: '/admin/plans', icon: CreditCard },
        { label: 'Billing', href: '/admin/billing', icon: Briefcase },
        { label: 'Analytics', href: '/admin/analytics', icon: Activity },
        { label: 'Team', href: '/admin/team', icon: Users },
        { label: 'Roles', href: '/admin/roles', icon: ShieldCheck },
        { label: 'Settings', href: '/admin/settings', icon: Settings2 },
    ];

    return (
        <div className="flex items-center space-x-0 border-b border-slate-200 mb-8 bg-white sticky top-0 lg:top-14 z-20 overflow-x-auto no-scrollbar">
            {tabs.map((tab) => {
                // Handle sub-pages or exact matches
                const isActive = currentPath === tab.href ||
                    (tab.href === '/admin' && (currentPath === '/admin/dashboard' || currentPath === '/admin/index'));

                return (
                    <Link
                        key={tab.href}
                        href={tab.href}
                        className={`flex items-center px-6 py-4 text-xs font-bold uppercase tracking-wider transition-all border-b-2 gap-2 whitespace-nowrap ${isActive
                            ? 'border-blue-600 text-blue-600 bg-blue-50/30'
                            : 'border-transparent text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                            }`}
                    >
                        <tab.icon className={`h-4 w-4 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                        {tab.label}
                    </Link>
                );
            })}
        </div>
    );
};

export default AdminTabs;
