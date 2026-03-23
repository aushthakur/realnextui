import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
    CheckCircleIcon,
    XMarkIcon,
    CheckIcon,
    MinusIcon,
    ShieldCheckIcon,
    BoltIcon,
    UsersIcon,
    ChatBubbleOvalLeftIcon,
    ArrowRightIcon,
    ChevronDownIcon
} from '@heroicons/react/24/outline';
import LandingLayout from '../components/layout/LandingLayout';

const fade = { initial: { opacity: 0, y: 16 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { duration: 0.5 } };

const plans = [
    {
        name: 'Starter',
        monthlyPrice: 4999,
        annualPrice: 3999,
        tagline: 'For small teams getting started.',
        highlight: false,
        features: [
            'Up to 3 users',
            '5,000 WhatsApp messages / month',
            '500 leads in pipeline',
            'AI lead scoring — basic',
            'Flow Builder (5 active flows)',
            'Bulk messaging campaigns',
            'Smart catalog (50 listings)',
            'Email support',
        ],
    },
    {
        name: 'Growth',
        monthlyPrice: 12999,
        annualPrice: 9999,
        tagline: 'For teams scaling their pipeline.',
        highlight: true,
        features: [
            'Up to 15 users',
            '25,000 WhatsApp messages / month',
            'Unlimited leads in pipeline',
            'AI lead scoring — 50+ signals',
            'Flow Builder — unlimited flows',
            'AI Agents for qualification',
            'AI-suggested message templates',
            'Smart catalog — unlimited listings',
            'CRM integrations (HubSpot, Salesforce, Zoho)',
            'Analytics & custom reports',
            'Priority email and chat support',
        ],
    },
    {
        name: 'Enterprise',
        monthlyPrice: null,
        annualPrice: null,
        tagline: 'Custom pricing for large teams.',
        highlight: false,
        features: [
            'Unlimited users',
            'Unlimited messages',
            'Custom AI model fine-tuning',
            'Multi-brand and multi-project',
            'Dedicated account manager',
            'SLA-backed 24/7 support',
            'SAML SSO and audit logs',
            'Custom REST API integrations',
            'Custom onboarding and training',
        ],
    },
];

const tableRows = [
    { label: 'Users', starter: '3', growth: '15', enterprise: 'Unlimited' },
    { label: 'Messages / month', starter: '5,000', growth: '25,000', enterprise: 'Unlimited' },
    { label: 'Leads in pipeline', starter: '500', growth: 'Unlimited', enterprise: 'Unlimited' },
    { label: 'Flow Builder', starter: '5 flows', growth: 'Unlimited', enterprise: 'Unlimited' },
    { label: 'AI lead scoring', starter: 'Basic', growth: 'Advanced', enterprise: 'Custom model' },
    { label: 'AI qualification agents', starter: false, growth: true, enterprise: true },
    { label: 'AI template suggestions', starter: false, growth: true, enterprise: true },
    { label: 'CRM integrations', starter: false, growth: true, enterprise: true },
    { label: 'Custom API access', starter: false, growth: false, enterprise: true },
    { label: 'Dedicated account manager', starter: false, growth: false, enterprise: true },
    { label: 'SLA support', starter: false, growth: false, enterprise: true },
    { label: 'SSO and audit logs', starter: false, growth: false, enterprise: true },
];

const faqs = [
    { q: 'Is there a free trial?', a: 'Yes — all plans start with a 14-day free trial with full Growth plan access. No credit card required.' },
    { q: 'Can I switch plans?', a: 'Yes. Upgrade or downgrade anytime from account settings. Upgrades take effect immediately; downgrades apply at the next billing cycle.' },
    { q: 'What counts as a message?', a: 'Each message sent from RealNext counts as one — automated or manual. Inbound replies from your leads do not count toward your limit.' },
    { q: 'Do you use the official WhatsApp Business API?', a: 'Yes. RealNext exclusively uses the Official Meta WhatsApp Business API. Your number is fully compliant and protected from being flagged or banned.' },
    { q: 'What integrations are available?', a: 'Growth and Enterprise plans include HubSpot, Salesforce, Zoho, Google Sheets, Zapier, Make.com, and Facebook Ads. Enterprise plans also get full REST API access for custom integrations.' },
    { q: 'How does annual billing work?', a: 'Annual plans are billed upfront once per year and come with a 30% discount vs. monthly. We accept credit cards, UPI, and bank transfer for Enterprise.' },
    { q: 'Is my data secure?', a: 'All data is encrypted in transit and at rest. We are SOC 2 Type II compliant and GDPR-aware. Enterprise plans include audit logs and custom data retention policies.' },
];

function Cell({ val }) {
    if (val === true) return <CheckIcon className="h-4 w-4 text-blue-600 mx-auto" strokeWidth={2.5} />;
    if (val === false) return <XMarkIcon className="h-4 w-4 text-red-400 mx-auto" strokeWidth={2.5} />;
    return <span className="text-sm text-slate-700">{val}</span>;
}

function FAQ({ q, a }) {
    const [open, setOpen] = useState(false);
    return (
        <div className="border border-slate-200 rounded-xl overflow-hidden">
            <button
                onClick={() => setOpen(!open)}
                className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-slate-50 transition-colors"
            >
                <span className="font-semibold text-slate-800 text-sm">{q}</span>
                <ChevronDownIcon className={`h-4 w-4 text-slate-400 shrink-0 ml-4 transition-transform ${open ? 'rotate-180' : ''}`} />
            </button>
            {open && (
                <div className="px-5 pb-4 text-sm text-slate-500 leading-relaxed border-t border-slate-100">{a}</div>
            )}
        </div>
    );
}

export default function Pricing() {
    const [annual, setAnnual] = useState(true);

    return (
        <LandingLayout>
            {/* HERO */}
            <section className="py-16 px-6 text-center border-b border-slate-100">
                <motion.div {...fade} className="max-w-2xl mx-auto">
                    <h1 className="text-4xl md:text-5xl font-black text-slate-900 leading-tight mb-4 tracking-tight">
                        Simple, honest pricing.
                    </h1>
                    <p className="text-slate-500 mb-8 text-base leading-relaxed">
                        14-day free trial on every plan. No credit card required. Cancel anytime.
                    </p>
                    <div className="inline-flex items-center gap-1 bg-slate-100 rounded-lg p-1">
                        <button
                            onClick={() => setAnnual(false)}
                            className={`px-4 py-2 rounded-md text-sm font-semibold transition-all ${!annual ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}
                        >
                            Monthly
                        </button>
                        <button
                            onClick={() => setAnnual(true)}
                            className={`px-4 py-2 rounded-md text-sm font-semibold transition-all flex items-center gap-2 ${annual ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}
                        >
                            Annual
                            <span className="text-xs font-bold text-green-600 bg-green-50 px-1.5 py-0.5 rounded">-30%</span>
                        </button>
                    </div>
                </motion.div>
            </section>

            {/* PLANS */}
            <section className="py-12 px-6 bg-white">
                <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-5 items-start">
                    {plans.map((plan, i) => (
                        <motion.div
                            key={i}
                            {...fade}
                            transition={{ delay: i * 0.06 }}
                            className={`rounded-2xl border p-7 relative ${plan.highlight
                                ? 'border-blue-500 ring-1 ring-blue-500 shadow-lg shadow-blue-100'
                                : 'border-slate-200'
                                }`}
                        >
                            {plan.highlight && (
                                <div className="absolute -top-3 left-6">
                                    <span className="bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-full">Most Popular</span>
                                </div>
                            )}

                            <div className="mb-5">
                                <div className="font-black text-slate-900 text-lg mb-1">{plan.name}</div>
                                <div className="text-slate-500 text-sm">{plan.tagline}</div>
                            </div>

                            <div className="mb-6">
                                {plan.monthlyPrice ? (
                                    <>
                                        <div className="flex items-baseline gap-1">
                                            <span className="text-3xl font-black text-slate-900">
                                                Rs.{(annual ? plan.annualPrice : plan.monthlyPrice).toLocaleString('en-IN')}
                                            </span>
                                            <span className="text-slate-400 text-sm">/mo</span>
                                        </div>
                                        {annual && (
                                            <p className="text-xs text-slate-400 mt-1">
                                                Billed annually · <span className="text-green-600 font-semibold">
                                                    Save Rs.{((plan.monthlyPrice - plan.annualPrice) * 12).toLocaleString('en-IN')}/yr
                                                </span>
                                            </p>
                                        )}
                                    </>
                                ) : (
                                    <div className="text-3xl font-black text-slate-900">Custom</div>
                                )}
                            </div>

                            <Link href={plan.name === 'Enterprise' ? '/contact' : '/auth/register'}>
                                <button className={`w-full py-3 rounded-xl text-sm font-bold mb-6 transition-all ${plan.highlight
                                    ? 'bg-blue-600 hover:bg-blue-700 text-white'
                                    : 'border border-slate-200 hover:border-slate-300 text-slate-700 hover:bg-slate-50'
                                    }`}>
                                    {plan.name === 'Enterprise' ? 'Contact Sales' : 'Start Free Trial'}
                                </button>
                            </Link>

                            <ul className="space-y-2.5">
                                {plan.features.map((f, j) => (
                                    <li key={j} className="flex items-start gap-2.5 text-sm text-slate-600">
                                        <CheckCircleIcon className={`h-4 w-4 shrink-0 mt-0.5 ${plan.highlight ? 'text-blue-500' : 'text-slate-400'}`} />
                                        {f}
                                    </li>
                                ))}
                            </ul>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* TRUST STRIP */}
            <section className="py-8 px-6 bg-slate-50 border-y border-slate-100">
                <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                    {[
                        { icon: BoltIcon, label: '14-day free trial', sub: 'No card required' },
                        { icon: ShieldCheckIcon, label: 'Official Meta API', sub: '100% compliant' },
                        { icon: UsersIcon, label: '500+ teams', sub: 'Across India & MENA' },
                        { icon: ChatBubbleOvalLeftIcon, label: 'Setup in 10 min', sub: 'No IT team needed' },
                    ].map((t, i) => (
                        <div key={i} className="flex flex-col items-center gap-1.5">
                            <t.icon className="h-5 w-5 text-blue-500" />
                            <div className="text-sm font-semibold text-slate-800">{t.label}</div>
                            <div className="text-xs text-slate-400">{t.sub}</div>
                        </div>
                    ))}
                </div>
            </section>

            {/* COMPARISON TABLE */}
            <section className="py-14 px-6 bg-white">
                <div className="max-w-4xl mx-auto">
                    <h2 className="text-2xl font-black text-slate-900 mb-8 text-center">Full feature comparison</h2>
                    <div className="rounded-2xl border border-slate-200 overflow-hidden text-sm">
                        {/* Header */}
                        <div className="grid grid-cols-4 bg-slate-900 text-white">
                            <div className="px-5 py-3.5 font-semibold text-slate-400 text-xs uppercase tracking-wider">Feature</div>
                            <div className="px-4 py-3.5 text-center font-bold text-sm">Starter</div>
                            <div className="px-4 py-3.5 text-center font-bold text-sm text-blue-400">Growth</div>
                            <div className="px-4 py-3.5 text-center font-bold text-sm">Enterprise</div>
                        </div>
                        {tableRows.map((row, i) => (
                            <div
                                key={i}
                                className={`grid grid-cols-4 border-t border-slate-100 ${i % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}`}
                            >
                                <div className="px-5 py-3.5 font-medium text-slate-700">{row.label}</div>
                                <div className="px-4 py-3.5 text-center"><Cell val={row.starter} /></div>
                                <div className="px-4 py-3.5 text-center bg-blue-50/40"><Cell val={row.growth} /></div>
                                <div className="px-4 py-3.5 text-center"><Cell val={row.enterprise} /></div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* FAQ */}
            <section className="py-14 px-6 bg-slate-50 border-t border-slate-100">
                <div className="max-w-2xl mx-auto">
                    <h2 className="text-2xl font-black text-slate-900 mb-8 text-center">Common questions</h2>
                    <div className="space-y-2">
                        {faqs.map((faq, i) => <FAQ key={i} {...faq} />)}
                    </div>
                </div>
            </section>

            {/* ENTERPRISE + CTA */}
            <section className="py-14 px-6 bg-white border-t border-slate-100">
                <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-8">
                    {/* Enterprise */}
                    <div className="bg-slate-900 rounded-2xl p-8 text-white">
                        <div className="font-black text-lg mb-2">Enterprise</div>
                        <p className="text-slate-400 text-sm leading-relaxed mb-5">
                            Custom message volumes, multiple brands, white-label, SAML SSO, and a dedicated team. We build a plan around your requirements.
                        </p>
                        <ul className="space-y-2 mb-6">
                            {['Unlimited users and messages', 'Custom AI model training', 'Dedicated account manager', 'SLA-backed priority support', 'Compliance and audit logs'].map((item, i) => (
                                <li key={i} className="flex items-center gap-2 text-sm text-slate-300">
                                    <CheckIcon className="h-3.5 w-3.5 text-blue-400 shrink-0" strokeWidth={2.5} />
                                    {item}
                                </li>
                            ))}
                        </ul>
                        <Link href="/contact">
                            <button className="flex items-center gap-2 text-sm font-bold text-blue-400 hover:text-blue-300 transition-colors">
                                Contact Sales <ArrowRightIcon className="h-4 w-4" />
                            </button>
                        </Link>
                    </div>
                    {/* CTA */}
                    <div className="bg-blue-600 rounded-2xl p-8 text-white flex flex-col justify-between">
                        <div>
                            <div className="font-black text-lg mb-2">Start your free trial</div>
                            <p className="text-blue-100 text-sm leading-relaxed mb-6">
                                14 days free. All Growth features. No credit card. Cancel anytime. Up and running in under 10 minutes.
                            </p>
                        </div>
                        <div className="space-y-3">
                            <Link href="/auth/register">
                                <button className="w-full bg-white text-blue-700 hover:bg-blue-50 py-3 rounded-xl font-bold text-sm transition-colors">
                                    Get Started Free
                                </button>
                            </Link>
                            <Link href="/contact">
                                <button className="w-full border border-blue-400/40 text-white hover:bg-blue-500 py-3 rounded-xl font-bold text-sm transition-colors mt-2">
                                    Talk to Sales
                                </button>
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </LandingLayout>
    );
}
