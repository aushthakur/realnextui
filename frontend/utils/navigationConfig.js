
import {
    Home,
    Users,
    MessageSquare,
    Building2,
    FileText,
    Settings,
    BarChart3,
    UserPlus,
    CreditCard,
    ShoppingBag,
    Zap,
    LayoutGrid,
    Megaphone,
    GraduationCap
} from 'lucide-react';

export const USER_NAVIGATION = [
    { id: 'dashboard', label: 'Dashboard', href: '/dashboard', icon: Home },
    {
        id: 'lms',
        label: 'Lead management',
        icon: Users,
        children: [
            { id: 'lms.leads', label: 'Leads', href: '/lms/leads', icon: Users },
            { id: 'lms.followups', label: 'Follow-ups', href: '/lms/followups', icon: LayoutGrid },
            { id: 'lms.lead_center', label: 'Lead center', href: '/lms/lead-center', icon: UserPlus },
            { id: 'lms.lms', label: 'LMS dashboard', href: '/lms', icon: Users },
        ]
    },
    {
        id: 'wa_marketing',
        label: 'WhatsApp marketing',
        icon: MessageSquare,
        children: [
            { id: 'wa_marketing.contacts', label: 'Audience and contacts', href: '/wa-marketing/contacts', icon: Users },
            { id: 'wa_marketing.live_chat', label: 'Shared inbox', href: '/wa-marketing/live-chat', icon: MessageSquare },
            { id: 'wa_marketing.campaigns', label: 'Campaigns', href: '/wa-marketing/campaigns', icon: Megaphone },
            { id: 'wa_marketing.flows', label: 'Flows', href: '/wa-marketing/flows', icon: Zap },
            { id: 'wa_marketing.ai_bots', label: 'AI bots', href: '/wa-marketing/ai-bots', icon: Zap },
            { id: 'wa_marketing.templates', label: 'Templates', href: '/wa-marketing/templates', icon: FileText },
            { id: 'wa_marketing.knowledge_base', label: 'Knowledge base', href: '/wa-marketing/knowledge-base', icon: GraduationCap },
            { id: 'wa_marketing.settings', label: 'Settings', href: '/wa-marketing/settings', icon: Settings },
        ]
    },
    {
        id: 'inventory',
        label: 'Inventory',
        icon: ShoppingBag,
        children: [
            { id: 'inventory.catalog', label: 'Catalog', href: '/inventory', icon: ShoppingBag },
        ]
    },
    { id: 'analytics', label: 'Analytics', href: '/analytics', icon: BarChart3 },
    {
        id: 'team',
        label: 'Team',
        icon: UserPlus,
        children: [
            { id: 'team.members', label: 'Members', href: '/team', icon: Users },
            { id: 'team.roles', label: 'Roles', href: '/team/roles', icon: Settings },
        ]
    },
    { id: 'payments', label: 'Billing and usage', href: '/billing', icon: CreditCard },
    { id: 'settings', label: 'Settings', href: '/settings', icon: Settings },
];

export const ADMIN_NAVIGATION = [
    // Feature modules for Super Admin convenience
    {
        id: 'lms',
        label: 'Lead management',
        icon: Users,
        children: [
            { id: 'lms.leads', label: 'Leads', href: '/lms/leads', icon: Users },
            { id: 'lms.followups', label: 'Follow-ups', href: '/lms/followups', icon: LayoutGrid },
            { id: 'lms.lead_center', label: 'Lead center', href: '/lms/lead-center', icon: UserPlus },
            { id: 'lms.lms', label: 'LMS dashboard', href: '/lms', icon: Users },
        ]
    },
    {
        id: 'wa_marketing',
        label: 'WhatsApp marketing',
        icon: MessageSquare,
        children: [
            { id: 'wa_marketing.contacts', label: 'Audience and contacts', href: '/wa-marketing/contacts', icon: Users },
            { id: 'wa_marketing.live_chat', label: 'Shared inbox', href: '/wa-marketing/live-chat', icon: MessageSquare },
            { id: 'wa_marketing.campaigns', label: 'Campaigns', href: '/wa-marketing/campaigns', icon: Megaphone },
            { id: 'wa_marketing.flows', label: 'Flows', href: '/wa-marketing/flows', icon: Zap },
            { id: 'wa_marketing.ai_bots', label: 'AI bots', href: '/wa-marketing/ai-bots', icon: Zap },
            { id: 'wa_marketing.templates', label: 'Templates', href: '/wa-marketing/templates', icon: FileText },
            { id: 'wa_marketing.knowledge_base', label: 'Knowledge base', href: '/wa-marketing/knowledge-base', icon: GraduationCap },
            { id: 'wa_marketing.settings', label: 'Settings', href: '/wa-marketing/settings', icon: Settings },
        ]
    },
    {
        id: 'inventory',
        label: 'Inventory',
        icon: ShoppingBag,
        children: [
            { id: 'inventory.catalog', label: 'Catalog', href: '/inventory', icon: ShoppingBag },
        ]
    },
];

// Helper to get raw config for mapping
export const getNavigationConfig = () => USER_NAVIGATION;
