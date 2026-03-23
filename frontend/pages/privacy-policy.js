import Link from 'next/link';
import { useState } from 'react';
import { ChatBubbleLeftRightIcon, ArrowLeftIcon, ChevronDownIcon, ShieldCheckIcon, LockClosedIcon, EyeIcon, ServerIcon, GlobeAltIcon, BellAlertIcon, CreditCardIcon, UserGroupIcon, FingerPrintIcon } from '@heroicons/react/24/outline';

const sections = [
    {
        id: 1,
        icon: FingerPrintIcon,
        title: 'Information We Collect',
        content: (
            <div className="space-y-4">
                <p>We collect information you provide directly to us, and data generated as you use the RealNext platform:</p>
                <div className="grid md:grid-cols-2 gap-3">
                    {[
                        'Full name and contact details (email, phone)',
                        'Company name, size, and industry',
                        'Account credentials (username, hashed passwords)',
                        'Profile photo and avatar URL',
                        'Lead and contact records you create or import',
                        'WhatsApp conversation logs and chat data',
                        'Campaign analytics and performance metrics',
                        'Inventory and catalog product data',
                        'Payment and billing information (via Razorpay)',
                        'Subscription and usage data',
                        'AI Bot training content and conversation history',
                        'Meta/Facebook Ads integration token (client-specific)',
                    ].map((item, i) => (
                        <div key={i} className="flex items-start space-x-3 bg-white/5 px-4 py-3 rounded-xl border border-white/5">
                            <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0 shadow-glow-sm" />
                            <span className="text-sm">{item}</span>
                        </div>
                    ))}
                </div>
                <div className="mt-4 p-4 bg-blue-900/20 border border-blue-500/20 rounded-xl">
                    <p className="text-sm text-blue-300 font-medium">🔍 Automatically Collected Data</p>
                    <p className="text-sm text-gray-400 mt-2">We also automatically collect device information, browser type, IP address, session data, and usage analytics via server logs when you access the platform.</p>
                </div>
            </div>
        )
    },
    {
        id: 2,
        icon: GlobeAltIcon,
        title: 'How We Use Your Information',
        content: (
            <div className="space-y-4">
                <p>Your information is used exclusively to deliver, improve, and manage the RealNext platform. Specifically:</p>
                <div className="space-y-3">
                    {[
                        { cat: 'Platform Operations', items: ['Provision and maintain your account and workspace', 'Route leads from Meta/Facebook Ads to the correct tenant', 'Deliver WhatsApp marketing campaigns and automation', 'Sync inventory and catalog data'] },
                        { cat: 'Billing & Subscriptions', items: ['Process payments via Razorpay', 'Track plan usage and enforce feature limits', 'Send invoices, renewal notices, and trial expiry alerts'] },
                        { cat: 'Communication', items: ['Send system notifications and account alerts', 'Respond to support requests', 'Deliver platform update notices'] },
                        { cat: 'Analytics & Improvement', items: ['Analyze usage patterns to improve features', 'Monitor system health and performance', 'Detect and prevent fraud or abuse'] },
                    ].map((group, i) => (
                        <div key={i} className="border border-white/5 rounded-xl overflow-hidden">
                            <div className="bg-white/5 px-4 py-2">
                                <span className="text-xs font-black text-primary uppercase tracking-widest">{group.cat}</span>
                            </div>
                            <ul className="px-4 py-3 space-y-1.5">
                                {group.items.map((item, j) => (
                                    <li key={j} className="flex items-start space-x-2 text-sm text-gray-400">
                                        <span className="text-primary mt-0.5 flex-shrink-0">→</span>
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </div>
        )
    },
    {
        id: 3,
        icon: UserGroupIcon,
        title: 'Multi-Tenant Data Isolation',
        content: (
            <div className="space-y-4">
                <p>RealNext operates as a <strong className="text-white">multi-tenant SaaS platform</strong>. Each tenant (client organization) has a unique <code className="text-primary bg-primary/10 px-1.5 py-0.5 rounded text-xs">client_id</code> and all data — leads, contacts, campaigns, conversations — is strictly isolated per tenant.</p>
                <div className="grid md:grid-cols-3 gap-4 mt-4">
                    {[
                        { icon: '🔒', label: 'Data Isolation', desc: 'Your data is never accessible to other tenants. Every query is scoped to your client_id.' },
                        { icon: '👤', label: 'Role-Based Access', desc: 'Admin, Manager, and User roles control what each team member can see and do.' },
                        { icon: '🛡️', label: 'Feature Flags', desc: 'Each client\'s plan controls which features and modules are accessible.' },
                    ].map((item, i) => (
                        <div key={i} className="bg-white/5 rounded-xl p-5 border border-white/5">
                            <div className="text-2xl mb-3">{item.icon}</div>
                            <p className="text-sm font-bold text-white mb-1">{item.label}</p>
                            <p className="text-xs text-gray-500">{item.desc}</p>
                        </div>
                    ))}
                </div>
                <p className="text-sm text-gray-400 mt-2">Super Admins (Synditech) can access all tenant data for support and platform management purposes only, and such access is logged.</p>
            </div>
        )
    },
    {
        id: 4,
        icon: ChatBubbleLeftRightIcon,
        title: 'WhatsApp & Messaging Data',
        content: (
            <div className="space-y-4">
                <p>RealNext integrates with WhatsApp Business APIs to enable messaging, automation, and campaigns. When you use this module:</p>
                <ul className="space-y-2">
                    {[
                        'WhatsApp conversation history is stored securely in our database and is only accessible to authorized team members of your organization.',
                        'Contact numbers and chat metadata are processed solely to deliver the requested messaging automation.',
                        'Campaign analytics (open rates, click-through, delivery status) are retained for reporting purposes.',
                        'We do not access or store the content of private WhatsApp conversations that occur outside the platform.',
                        'Auto-responder rules and AI Bot conversation trees are stored per tenant and not shared.',
                    ].map((item, i) => (
                        <li key={i} className="flex items-start space-x-3 text-sm text-gray-400">
                            <span className="text-primary mt-0.5 flex-shrink-0">•</span>
                            <span>{item}</span>
                        </li>
                    ))}
                </ul>
            </div>
        )
    },
    {
        id: 5,
        icon: GlobeAltIcon,
        title: 'Meta / Facebook Ads Integration',
        content: (
            <div className="space-y-4">
                <div className="relative overflow-hidden p-6 rounded-2xl bg-gradient-to-br from-indigo-900/20 to-purple-900/20 border border-indigo-500/20">
                    <p className="text-gray-200">When you connect your Facebook / Meta account or submit leads through Meta Lead Ads, we collect the information from those forms (name, email, phone, ad campaign details). This data is processed according to both our Privacy Policy and <a href="https://www.facebook.com/privacy/policy" target="_blank" rel="noopener noreferrer" className="text-primary underline">Meta's Data Policy</a>.</p>
                </div>
                <ul className="space-y-2">
                    {[
                        'Each client tenant connects their own Facebook Page and User Access Token — Synditech\'s global token handles webhook setup only.',
                        'Lead data from Facebook forms is routed to the correct tenant using webhook signatures and client identifiers.',
                        'No Meta user data is shared between different tenant organizations.',
                        'You can disconnect your Meta integration at any time via the LMS Settings page.',
                        'Facebook access tokens are stored encrypted and are only used to sync leads.',
                    ].map((item, i) => (
                        <li key={i} className="flex items-start space-x-3 text-sm text-gray-400">
                            <span className="text-blue-400 mt-0.5 flex-shrink-0">▸</span>
                            <span>{item}</span>
                        </li>
                    ))}
                </ul>
            </div>
        )
    },
    {
        id: 6,
        icon: CreditCardIcon,
        title: 'Payments & Billing Data',
        content: (
            <div className="space-y-4">
                <p>All payment processing is handled by <strong className="text-white">Razorpay</strong>, a PCI DSS compliant payment gateway. We do not store your full credit/debit card numbers on our servers.</p>
                <div className="grid sm:grid-cols-2 gap-4">
                    {[
                        { label: 'What We Store', items: ['Razorpay Customer ID', 'Subscription plan and status', 'Payment history and invoice records', 'GST/Tax computation records'] },
                        { label: 'What Razorpay Handles', items: ['Card numbers and CVV', 'Bank account details', 'UPI transaction processing', 'Payment encryption'] },
                    ].map((col, i) => (
                        <div key={i} className="bg-white/5 rounded-xl p-4 border border-white/5">
                            <p className="text-xs font-black text-primary uppercase tracking-widest mb-3">{col.label}</p>
                            <ul className="space-y-1.5">
                                {col.items.map((item, j) => (
                                    <li key={j} className="text-sm text-gray-400 flex items-center space-x-2">
                                        <span className="w-1 h-1 rounded-full bg-gray-600" />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
                <p className="text-sm text-gray-500">Trial, active, and cancelled subscription events are tracked to manage plan limits, grace periods, and account restrictions automatically.</p>
            </div>
        )
    },
    {
        id: 7,
        icon: ShieldCheckIcon,
        title: 'Data Security',
        content: (
            <div className="space-y-4">
                <p>We implement layered technical and organizational safeguards to protect your personal information:</p>
                <div className="grid sm:grid-cols-2 gap-3">
                    {[
                        { icon: '🔐', label: 'JWT Authentication', desc: 'All sessions use time-limited signed JWTs with automatic refresh token rotation.' },
                        { icon: '🔑', label: 'Password Hashing', desc: 'All passwords are hashed with bcrypt (cost factor 12) — never stored in plain text.' },
                        { icon: '🛡️', label: 'HTTPS Everywhere', desc: 'All data in transit is encrypted using TLS 1.2+.' },
                        { icon: '🔒', label: 'Mongo Auth', desc: 'Database access is protected with strong credentials and IP whitelisting.' },
                        { icon: '🔍', label: 'Audit Logs', desc: 'All sensitive actions (create, update, delete, login) are logged with timestamps and user IDs.' },
                        { icon: '🚧', label: 'Rate Limiting', desc: 'All API endpoints are protected from brute force and DDoS via rate limiting.' },
                    ].map((item, i) => (
                        <div key={i} className="flex items-start space-x-3 bg-white/5 rounded-xl p-4 border border-white/5">
                            <span className="text-2xl">{item.icon}</span>
                            <div>
                                <p className="text-sm font-bold text-white">{item.label}</p>
                                <p className="text-xs text-gray-500 mt-0.5">{item.desc}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        )
    },
    {
        id: 8,
        icon: EyeIcon,
        title: 'Information Sharing & Disclosure',
        content: (
            <div className="space-y-4">
                <p className="text-white font-semibold">We do not sell, trade, or rent your personal information to third parties.</p>
                <p>We may share your information only in these limited circumstances:</p>
                {[
                    { label: 'Service Providers', desc: 'Razorpay (payments), Nodemailer/SMTP (email), WhatsApp Business API providers — only to the extent needed to deliver the service.' },
                    { label: 'Legal Requirements', desc: 'If required by law, court order, or government authority, we may disclose data after verifying the request.' },
                    { label: 'Business Transfer', desc: 'In the event of a merger, acquisition, or asset sale, your data may be transferred with advance notice.' },
                    { label: 'With Your Consent', desc: 'We will share data with third parties only when you have explicitly authorized us to do so.' },
                ].map((item, i) => (
                    <div key={i} className="border-l-2 border-primary/30 pl-4 py-1">
                        <p className="text-sm font-bold text-white">{item.label}</p>
                        <p className="text-sm text-gray-400">{item.desc}</p>
                    </div>
                ))}
            </div>
        )
    },
    {
        id: 9,
        icon: ServerIcon,
        title: 'Cookies & Tracking',
        content: (
            <div className="space-y-4">
                <p>RealNext uses minimal cookies and local storage for essential platform functionality:</p>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm border-collapse">
                        <thead>
                            <tr className="border-b border-white/10">
                                <th className="text-left py-2 pr-8 text-gray-500 font-semibold">Cookie / Key</th>
                                <th className="text-left py-2 pr-8 text-gray-500 font-semibold">Purpose</th>
                                <th className="text-left py-2 text-gray-500 font-semibold">Expiry</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {[
                                ['access_token', 'JWT access token for API authentication', '24 hours'],
                                ['refresh_token', 'Used to silently refresh expired sessions', '7 days'],
                                ['client_context', 'Stores the active tenant workspace', 'Session'],
                                ['theme_preference', 'Stores UI theme preference', '30 days'],
                            ].map(([name, purpose, expiry], i) => (
                                <tr key={i}>
                                    <td className="py-2 pr-8"><code className="text-primary bg-primary/10 px-1.5 py-0.5 rounded text-xs">{name}</code></td>
                                    <td className="py-2 pr-8 text-gray-400">{purpose}</td>
                                    <td className="py-2 text-gray-500">{expiry}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p className="text-sm text-gray-500">We do not use third-party advertising cookies or cross-site tracking pixels.</p>
            </div>
        )
    },
    {
        id: 10,
        icon: BellAlertIcon,
        title: 'Your Rights',
        content: (
            <div className="grid md:grid-cols-2 gap-4">
                {[
                    { right: 'Access', desc: 'Request a copy of all personal data we hold about you.' },
                    { right: 'Correction', desc: 'Request correction of any inaccurate or incomplete data.' },
                    { right: 'Deletion', desc: 'Request permanent deletion of your account and all associated data.' },
                    { right: 'Portability', desc: 'Receive your data in a structured, machine-readable format.' },
                    { right: 'Restriction', desc: 'Request that we limit how we process your personal data.' },
                    { right: 'Objection', desc: 'Object to processing where we rely on legitimate interests.' },
                    { right: 'Withdraw Consent', desc: 'Withdraw consent at any time for processing based on consent.' },
                    { right: 'Complain', desc: 'Lodge a complaint with your local data protection authority.' },
                ].map((item, i) => (
                    <div key={i} className="flex items-start space-x-3">
                        <div className="mt-1 w-2 h-2 rounded-sm bg-primary flex-shrink-0" />
                        <div>
                            <span className="text-sm font-bold text-white">{item.right}: </span>
                            <span className="text-sm text-gray-400">{item.desc}</span>
                        </div>
                    </div>
                ))}
                <div className="md:col-span-2 mt-4 p-4 bg-primary/5 border border-primary/20 rounded-xl">
                    <p className="text-sm text-gray-300">To exercise any of your rights, contact us at <a href="mailto:info@niveshsarthi.com" className="text-primary underline">info@niveshsarthi.com</a>. We will respond within 30 days.</p>
                </div>
            </div>
        )
    },
    {
        id: 11,
        icon: LockClosedIcon,
        title: 'Data Retention',
        content: (
            <div className="space-y-4">
                <p>We retain your personal data for as long as your account is active or as required to provide our services:</p>
                {[
                    { type: 'Account Data', retention: 'Until account deletion + 30 days grace period' },
                    { type: 'Lead & CRM Data', retention: 'Until explicitly deleted by the client admin' },
                    { type: 'Billing Records & Invoices', retention: '7 years (legal and tax compliance)' },
                    { type: 'WhatsApp Message Logs', retention: 'Until deleted by client, max 2 years' },
                    { type: 'Audit Logs', retention: '1 year for standard, 3 years for financial events' },
                    { type: 'Backup Data', retention: 'Up to 30 days in encrypted backup storage' },
                ].map((item, i) => (
                    <div key={i} className="flex items-center justify-between py-2 border-b border-white/5">
                        <span className="text-sm font-medium text-white">{item.type}</span>
                        <span className="text-sm text-gray-500 text-right ml-4">{item.retention}</span>
                    </div>
                ))}
            </div>
        )
    },
];

function PolicySection({ section }) {
    const [open, setOpen] = useState(true);
    const Icon = section.icon;
    return (
        <div className="bg-[#161B22]/60 border border-white/5 rounded-2xl overflow-hidden hover:border-primary/20 transition-all duration-300">
            <button
                onClick={() => setOpen(o => !o)}
                className="w-full flex items-center justify-between p-6 md:p-8 text-left group"
            >
                <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
                        <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                        <span className="text-[10px] text-gray-600 font-black uppercase tracking-widest">Section {section.id}</span>
                        <h2 className="text-lg font-bold text-white">{section.title}</h2>
                    </div>
                </div>
                <ChevronDownIcon className={`h-5 w-5 text-gray-600 flex-shrink-0 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
            </button>
            {open && (
                <div className="px-6 md:px-8 pb-8 text-gray-300 leading-relaxed text-sm border-t border-white/5 pt-6">
                    {section.content}
                </div>
            )}
        </div>
    );
}

export default function PrivacyPolicy() {
    return (
        <div className="min-h-screen bg-[#0E1117] text-white font-sans">
            {/* Background Ambience */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-primary/10 blur-[120px] rounded-full opacity-20" />
                <div className="absolute bottom-0 right-0 w-[800px] h-[600px] bg-purple-500/5 blur-[100px] rounded-full opacity-20" />
            </div>

            {/* Navigation */}
            <nav className="fixed top-0 w-full z-50 bg-[#0E1117]/80 backdrop-blur-xl border-b border-white/5">
                <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
                    <Link href="/" className="flex items-center space-x-3 group">
                        <div className="h-9 w-9 bg-gradient-to-br from-primary to-orange-600 rounded-xl flex items-center justify-center shadow-glow-sm group-hover:scale-105 transition-transform">
                            <ChatBubbleLeftRightIcon className="h-5 w-5 text-black" />
                        </div>
                        <div className="flex flex-col leading-none">
                            <span className="text-lg font-bold tracking-tight text-white flex items-center">
                                RealNex<span className="text-2xl text-primary -ml-0.5">T</span>
                            </span>
                            <span className="text-[9px] text-gray-500 font-medium tracking-wide uppercase -mt-1 ml-0.5">By Synditech</span>
                        </div>
                    </Link>
                    <Link href="/" className="flex items-center space-x-2 text-xs font-bold text-gray-500 hover:text-white transition-colors border border-white/5 hover:border-white/15 rounded-lg px-4 py-2">
                        <ArrowLeftIcon className="h-3.5 w-3.5" />
                        <span>Back to App</span>
                    </Link>
                </div>
            </nav>

            {/* Main Content */}
            <main className="relative pt-28 pb-20 px-6 z-10">
                <div className="max-w-5xl mx-auto">

                    {/* Header */}
                    <div className="mb-12 text-center">
                        <div className="inline-flex items-center space-x-2 bg-primary/10 border border-primary/20 rounded-full px-4 py-1.5 mb-6">
                            <ShieldCheckIcon className="h-4 w-4 text-primary" />
                            <span className="text-xs font-black text-primary uppercase tracking-widest">Your Privacy Matters</span>
                        </div>
                        <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4 tracking-tight">Privacy Policy</h1>
                        <p className="text-gray-500 font-medium max-w-xl mx-auto">
                            This policy explains how RealNext (operated by Synditech / Nivesh Sarthi) collects, uses, and protects your information across all platform modules.
                        </p>
                        <div className="mt-4 flex items-center justify-center space-x-6 text-xs text-gray-600">
                            <span>Last updated: <strong className="text-gray-500">February 27, 2026</strong></span>
                            <span className="w-1 h-1 rounded-full bg-gray-700" />
                            <span>Effective: <strong className="text-gray-500">February 27, 2026</strong></span>
                            <span className="w-1 h-1 rounded-full bg-gray-700" />
                            <span>Version: <strong className="text-gray-500">2.0</strong></span>
                        </div>
                    </div>

                    {/* Quick Nav */}
                    <div className="mb-10 p-5 bg-[#161B22]/60 border border-white/5 rounded-2xl">
                        <p className="text-xs font-black text-gray-600 uppercase tracking-widest mb-4">Quick Navigation</p>
                        <div className="flex flex-wrap gap-2">
                            {sections.map(s => (
                                <button
                                    key={s.id}
                                    onClick={() => document.getElementById(`section-${s.id}`)?.scrollIntoView({ behavior: 'smooth' })}
                                    className="text-xs px-3 py-1.5 rounded-lg bg-white/5 hover:bg-primary/10 text-gray-500 hover:text-primary border border-white/5 hover:border-primary/20 transition-all"
                                >
                                    {s.id}. {s.title}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Sections */}
                    <div className="space-y-4">
                        {sections.map(section => (
                            <div id={`section-${section.id}`} key={section.id}>
                                <PolicySection section={section} />
                            </div>
                        ))}
                    </div>

                    {/* Contact */}
                    <div className="mt-12 bg-[#161B22] border border-white/10 rounded-2xl p-8 md:p-12 relative overflow-hidden group">
                        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <h2 className="text-2xl font-bold text-white mb-4">Questions? Contact Us</h2>
                        <p className="text-gray-400 mb-6 text-sm">If you have any questions about this Privacy Policy or wish to exercise your data rights, please reach out:</p>
                        <div className="grid md:grid-cols-3 gap-6">
                            {[
                                { label: 'Email', value: 'info@niveshsarthi.com', href: 'mailto:info@niveshsarthi.com' },
                                { label: 'Website', value: 'realnext.in', href: 'https://realnext.in' },
                                { label: 'Address', value: 'Synditech / Nivesh Sarthi, India', href: null },
                            ].map((item, i) => (
                                <div key={i} className="space-y-1">
                                    <p className="text-[10px] uppercase font-black text-primary tracking-widest">{item.label}</p>
                                    {item.href ? (
                                        <a href={item.href} className="text-white font-bold hover:text-primary transition-colors">{item.value}</a>
                                    ) : (
                                        <p className="text-gray-300 font-medium">{item.value}</p>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="mt-12 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center text-sm text-gray-600">
                        <p>&copy; 2026 RealNext CRM by Synditech. All rights reserved.</p>
                        <div className="flex items-center space-x-6 mt-4 md:mt-0 text-xs">
                            <Link href="/" className="hover:text-primary transition-colors">Home</Link>
                            <Link href="/auth/login" className="hover:text-primary transition-colors">Login</Link>
                            <Link href="/auth/register" className="hover:text-primary transition-colors">Register</Link>
                            <span className="text-primary font-bold">Privacy Policy</span>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
