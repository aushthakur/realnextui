import Link from 'next/link';
import { motion } from 'framer-motion';
import { CheckCircleIcon, FunnelIcon, BoltIcon, CpuChipIcon, ChatBubbleLeftRightIcon, MegaphoneIcon } from '@heroicons/react/24/outline';
import { Button } from '../../components/ui/Button';
import LandingLayout from '../../components/layout/LandingLayout';

const fade = { initial: { opacity: 0, y: 20 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { duration: 0.55 } };

function Check({ items }) {
    return (
        <ul className="space-y-3 mt-5">
            {items.map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-slate-700">
                    <CheckCircleIcon className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                    <span className="font-medium">{item}</span>
                </li>
            ))}
        </ul>
    );
}

export default function ActivityLeadGeneration() {
    return (
        <LandingLayout>
            {/* HERO */}
            <section className="py-28 px-6 bg-slate-950 text-white relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-amber-900/30 via-slate-950 to-slate-950 pointer-events-none" />
                <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center relative">
                    <motion.div {...fade}>
                        <div className="inline-flex items-center gap-2 text-amber-400 bg-amber-400/10 border border-amber-400/20 px-4 py-1.5 rounded-full text-sm font-bold mb-6">
                            <FunnelIcon className="h-4 w-4" /> Lead Generation
                        </div>
                        <h1 className="text-5xl lg:text-6xl font-black leading-[1.05] mb-6 tracking-tight">
                            Capture leads instantly.<br />
                            <span className="text-amber-400">From ads to WhatsApp.</span>
                        </h1>
                        <p className="text-slate-300 text-lg leading-relaxed mb-10">
                            Every ad click becomes a WhatsApp conversation in under 60 seconds — automatically. AI qualifies, routes, and nurtures every lead so your team only speaks to prospects who are genuinely ready to buy.
                        </p>
                        <div className="flex flex-wrap gap-4">
                            <Link href="/auth/register">
                                <Button className="bg-amber-500 hover:bg-amber-400 text-slate-900 px-8 py-4 rounded-xl font-black text-lg shadow-lg shadow-amber-500/30 transition-transform hover:-translate-y-1">Start Free Trial</Button>
                            </Link>
                            <Button variant="outline" className="px-8 py-4 rounded-xl font-bold text-lg border-white/20 text-white hover:bg-white/10">Book a Demo</Button>
                        </div>
                    </motion.div>

                    {/* Live Lead Feed Mockup */}
                    <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, delay: 0.2 }}>
                        <div className="bg-white/5 border border-white/10 rounded-3xl p-6 backdrop-blur-sm">
                            <div className="flex items-center justify-between mb-5">
                                <div className="text-xs font-black text-slate-400 uppercase tracking-widest">Live Lead Feed</div>
                                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-400">
                                    <span className="h-2 w-2 bg-amber-400 rounded-full inline-block animate-pulse"></span>
                                    Live
                                </div>
                            </div>
                            <div className="space-y-3 mb-5">
                                {[
                                    { source: "Facebook Ad", name: "Priya Sharma", time: "Just now", action: "WhatsApp sent", hot: true },
                                    { source: "Google Ad", name: "Arun Mehta", time: "2 min ago", action: "AI qualifying", hot: true },
                                    { source: "Landing Page", name: "Sneha Patel", time: "5 min ago", action: "Flow active", hot: false },
                                    { source: "Instagram Ad", name: "Rohit Verma", time: "8 min ago", action: "Rep assigned", hot: false },
                                    { source: "LinkedIn Ad", name: "Kavita Nair", time: "12 min ago", action: "Qualified", hot: true },
                                ].map((l, i) => (
                                    <div key={i} className="flex items-center justify-between bg-white/8 border border-white/5 rounded-2xl px-4 py-3">
                                        <div>
                                            <div className="font-bold text-white text-sm">{l.name}</div>
                                            <div className="text-xs text-slate-400">{l.source} · {l.time}</div>
                                        </div>
                                        <span className={`text-xs font-bold px-3 py-1 rounded-full ${l.hot ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'bg-white/10 text-slate-400 border border-white/10'}`}>
                                            {l.action}
                                        </span>
                                    </div>
                                ))}
                            </div>
                            <div className="grid grid-cols-3 gap-3 text-center border-t border-white/10 pt-4">
                                {[{ v: "412", l: "Leads Today" }, { v: "47s", l: "Avg Response" }, { v: "0", l: "Missed" }].map((s, i) => (
                                    <div key={i}>
                                        <div className="text-xl font-black text-amber-400">{s.v}</div>
                                        <div className="text-xs text-slate-400 mt-0.5">{s.l}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* STATS */}
            <section className="py-12 bg-amber-500">
                <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center text-slate-900">
                    {[
                        { v: "60s", l: "Max Lead Response Time" },
                        { v: "7x", l: "Higher Conversion — First Minute Contact" },
                        { v: "100%", l: "Lead Capture Rate" },
                        { v: "Zero", l: "Leads Lost to Slow Follow-Up" },
                    ].map((s, i) => (
                        <div key={i}>
                            <div className="text-3xl font-black">{s.v}</div>
                            <div className="text-sm text-amber-900 mt-1 font-medium">{s.l}</div>
                        </div>
                    ))}
                </div>
            </section>

            {/* FEATURE 1: Ad-to-WhatsApp */}
            <section className="py-24 px-6 bg-white">
                <div className="max-w-7xl mx-auto">
                    <div className="grid lg:grid-cols-5 gap-16 items-start">
                        <div className="lg:col-span-3">
                            <motion.div {...fade}>
                                <div className="inline-flex items-center gap-2 text-amber-700 bg-amber-50 border border-amber-200 px-4 py-1.5 rounded-full text-sm font-bold mb-6">
                                    <BoltIcon className="h-4 w-4" /> Instant Ad Response
                                </div>
                                <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-5 leading-tight">
                                    From ad click<br />
                                    <span className="text-amber-500">to WhatsApp in 60 seconds.</span>
                                </h2>
                                <p className="text-slate-600 text-lg leading-relaxed mb-4">
                                    The #1 reason leads go cold is slow response. Research shows that leads contacted within the first minute convert at 7x the rate of those contacted 5 minutes later. RealNext closes this window permanently — the moment your ad is clicked, an AI-personalized WhatsApp message fires automatically with zero human involvement.
                                </p>
                                <p className="text-slate-600 text-lg leading-relaxed mb-6">
                                    Connect Facebook, Instagram, Google, and LinkedIn ads in minutes. Every form submission, click-to-WhatsApp action, and landing page inquiry triggers the same instant response — personalized with the lead's name, the property, product, or offer they clicked on, and a direct CTA to continue the conversation.
                                </p>
                                <Check items={[
                                    "Native integration with Meta Ads, Google Ads, LinkedIn Lead Gen Forms",
                                    "Click-to-WhatsApp campaign setup with one-click configuration",
                                    "AI-personalized first message uses ad campaign and form data",
                                    "Lead auto-created in CRM with source, campaign, and ad attribution",
                                    "Works 24/7 — no rep needed to fire the first response",
                                ]} />
                            </motion.div>
                        </div>
                        <div className="lg:col-span-2 lg:sticky lg:top-28 space-y-4">
                            <motion.div {...fade} className="bg-slate-950 rounded-3xl p-6">
                                <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Response Timeline</div>
                                <div className="space-y-3">
                                    {[
                                        { time: "0:00", event: "Lead submits Facebook form", active: true },
                                        { time: "0:04", event: "Lead received by RealNext", active: true },
                                        { time: "0:18", event: "AI personalizes first message", active: true },
                                        { time: "0:47", event: "WhatsApp delivered to lead", active: true },
                                        { time: "0:52", event: "Lead replies — conversation begins", active: false },
                                    ].map((e, i) => (
                                        <div key={i} className={`flex items-center gap-3 p-3 rounded-xl ${e.active ? 'border border-amber-500/30 bg-amber-500/10' : 'border border-white/5 bg-white/5'}`}>
                                            <div className="font-black text-amber-400 text-xs w-10 shrink-0">{e.time}</div>
                                            <div className={`text-sm font-medium ${e.active ? 'text-white' : 'text-slate-500'}`}>{e.event}</div>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                            <motion.div {...fade} className="bg-amber-500 p-6 rounded-2xl text-slate-900">
                                <div className="text-4xl font-black mb-2">7x</div>
                                <div className="font-medium text-sm leading-relaxed">higher conversion when contacted within the first 60 seconds vs. 5 minutes later</div>
                            </motion.div>
                        </div>
                    </div>
                </div>
            </section>

            {/* FEATURE 2: AI Qualification */}
            <section className="py-24 px-6 bg-slate-50">
                <div className="max-w-7xl mx-auto">
                    <div className="grid lg:grid-cols-5 gap-16 items-start">
                        <div className="lg:col-span-2 lg:sticky lg:top-28 space-y-4 order-2 lg:order-1">
                            <motion.div {...fade} className="bg-white rounded-3xl p-6 border border-slate-200 shadow-lg">
                                <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">AI Qualification — Priya S.</div>
                                <div className="space-y-3 text-sm">
                                    <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                                        <div className="text-xs font-bold text-slate-400 mb-1">AI Agent</div>
                                        <p>Hi Priya! Thanks for your interest. What is your budget range for the property?</p>
                                    </div>
                                    <div className="bg-amber-50 rounded-xl p-3 border border-amber-100 text-right">
                                        <div className="text-xs font-bold text-amber-500 mb-1">Priya</div>
                                        <p>Around 2–2.5 crore</p>
                                    </div>
                                    <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                                        <div className="text-xs font-bold text-slate-400 mb-1">AI Agent</div>
                                        <p>Perfect! Are you looking for ready possession or under-construction?</p>
                                    </div>
                                    <div className="bg-amber-50 rounded-xl p-3 border border-amber-100 text-right">
                                        <div className="text-xs font-bold text-amber-500 mb-1">Priya</div>
                                        <p>Ready possession, preferably</p>
                                    </div>
                                    <div className="bg-slate-900 rounded-xl p-3 text-white text-center font-bold text-xs">
                                        Lead qualified — Score: 91 — Routing to senior rep
                                    </div>
                                </div>
                            </motion.div>
                        </div>
                        <div className="lg:col-span-3 order-1 lg:order-2">
                            <motion.div {...fade}>
                                <div className="inline-flex items-center gap-2 text-amber-700 bg-amber-50 border border-amber-200 px-4 py-1.5 rounded-full text-sm font-bold mb-6">
                                    <CpuChipIcon className="h-4 w-4" /> AI Qualification
                                </div>
                                <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-5 leading-tight">
                                    AI qualifies every lead.<br />
                                    <span className="text-amber-500">Humans close the best ones.</span>
                                </h2>
                                <p className="text-slate-600 text-lg leading-relaxed mb-4">
                                    RealNext's AI agent conducts a natural, conversational qualification interview via WhatsApp — asking about budget, timeline, property type, location, and decision readiness — and produces a scored, classified lead record without any human involvement.
                                </p>
                                <p className="text-slate-600 text-lg leading-relaxed mb-6">
                                    Hot leads above your score threshold are routed instantly to the right rep with a full briefing summary. Cold leads enter targeted nurture sequences automatically. Your team focuses 100% of their time on conversations that will actually close.
                                </p>
                                <Check items={[
                                    "Custom qualification criteria per campaign, product, or segment",
                                    "Multi-turn AI conversation — not just a form replacement",
                                    "Hot leads routed to right rep with full AI briefing notes",
                                    "Cold leads auto-enter nurture sequences — nothing is wasted",
                                    "Full audit log of every AI qualification conversation",
                                ]} />
                            </motion.div>
                        </div>
                    </div>
                </div>
            </section>

            {/* FEATURE 3: Attribution */}
            <section className="py-24 px-6 bg-white">
                <div className="max-w-7xl mx-auto">
                    <div className="grid lg:grid-cols-5 gap-16 items-start">
                        <div className="lg:col-span-3">
                            <motion.div {...fade}>
                                <div className="inline-flex items-center gap-2 text-amber-700 bg-amber-50 border border-amber-200 px-4 py-1.5 rounded-full text-sm font-bold mb-6">
                                    <MegaphoneIcon className="h-4 w-4" /> Attribution & ROI
                                </div>
                                <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-5 leading-tight">
                                    Know which ads<br />
                                    <span className="text-amber-500">actually close deals.</span>
                                </h2>
                                <p className="text-slate-600 text-lg leading-relaxed mb-4">
                                    Most marketers measure cost-per-lead. RealNext measures cost-per-closed-deal. Full closed-loop attribution links every ad spend back to final revenue — so you know definitively which campaigns, ad sets, and creatives are generating your highest-value customers.
                                </p>
                                <p className="text-slate-600 text-lg leading-relaxed mb-6">
                                    Stop optimizing for the cheapest leads. Start optimizing for the leads most likely to become customers. RealNext's attribution data lets you reallocate budget to what actually works in days, not quarters.
                                </p>
                                <Check items={[
                                    "First-touch and multi-touch attribution across all lead sources",
                                    "Cost-per-qualified-lead and cost-per-closed-deal by campaign",
                                    "Channel comparison: which source drives best close rate",
                                    "Weekly ROI report per ad campaign delivered automatically",
                                    "Integrate with Meta Ads Manager and Google Analytics for full picture",
                                ]} />
                            </motion.div>
                        </div>
                        <div className="lg:col-span-2 lg:sticky lg:top-28 space-y-4">
                            <motion.div {...fade} className="bg-slate-50 rounded-3xl p-6 border border-slate-200">
                                <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Lead Source ROI · This Month</div>
                                <div className="space-y-4">
                                    {[
                                        { source: "Facebook Ads", leads: 284, qualified: 156, closed: 22, rev: "Rs. 4.1Cr" },
                                        { source: "Google Ads", leads: 198, qualified: 94, closed: 14, rev: "Rs. 2.6Cr" },
                                        { source: "Instagram Ads", leads: 142, qualified: 61, closed: 8, rev: "Rs. 1.5Cr" },
                                        { source: "LinkedIn Ads", leads: 68, qualified: 42, closed: 9, rev: "Rs. 1.9Cr" },
                                    ].map((row, i) => (
                                        <div key={i} className="bg-white border border-slate-100 rounded-xl p-3">
                                            <div className="flex justify-between items-center mb-2">
                                                <span className="font-bold text-slate-900 text-sm">{row.source}</span>
                                                <span className="font-black text-amber-600 text-sm">{row.rev}</span>
                                            </div>
                                            <div className="flex gap-3 text-xs text-slate-500">
                                                <span>{row.leads} leads</span>
                                                <span>·</span>
                                                <span>{row.qualified} qualified</span>
                                                <span>·</span>
                                                <span className="font-bold text-slate-700">{row.closed} closed</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                        </div>
                    </div>
                </div>
            </section>

            {/* HOW IT WORKS */}
            <section className="py-24 px-6 bg-slate-50">
                <div className="max-w-5xl mx-auto">
                    <motion.div {...fade} className="text-center mb-16">
                        <h2 className="text-4xl font-black text-slate-900 mb-4">Up and running in 10 minutes.</h2>
                        <p className="text-slate-500 max-w-xl mx-auto">Connect your ad accounts, set your qualification rules, and let RealNext handle every lead from first click to qualified handoff.</p>
                    </motion.div>
                    <div className="grid md:grid-cols-4 gap-8">
                        {[
                            { step: "01", title: "Connect your ad accounts", desc: "Link Meta Ads, Google Ads, and LinkedIn in minutes. All lead sources feed into one central inbox automatically." },
                            { step: "02", title: "Set qualification rules", desc: "Define your ideal lead criteria — budget, timeline, intent. The AI uses your rules to qualify every conversation." },
                            { step: "03", title: "Go live instantly", desc: "Every new ad lead triggers an instant WhatsApp conversation. AI qualifies and routes without any human input." },
                            { step: "04", title: "Close more deals", desc: "Your team focuses entirely on qualified, ready-to-buy leads. Watch conversion rates and revenue climb." },
                        ].map((step, i) => (
                            <motion.div key={i} {...fade} transition={{ delay: i * 0.1 }} className="text-center">
                                <div className="h-14 w-14 bg-amber-50 border-2 border-amber-300 text-amber-600 font-black text-lg rounded-2xl flex items-center justify-center mx-auto mb-4">{step.step}</div>
                                <h3 className="font-bold text-slate-900 mb-2">{step.title}</h3>
                                <p className="text-slate-500 text-sm leading-relaxed">{step.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="py-20 px-6 bg-slate-950 text-white text-center">
                <div className="max-w-3xl mx-auto">
                    <motion.div {...fade}>
                        <div className="text-5xl font-black text-amber-400 mb-4">Zero</div>
                        <p className="text-xl font-bold mb-3">"We haven't missed a single lead since switching to RealNext."</p>
                        <p className="text-slate-400 mb-10">Real estate agency, 8 reps — 400+ leads per day from Meta Ads</p>
                        <Link href="/auth/register">
                            <Button className="bg-amber-500 hover:bg-amber-400 text-slate-900 px-10 py-4 rounded-xl font-black text-lg shadow-lg">Start Free — No Card Needed</Button>
                        </Link>
                    </motion.div>
                </div>
            </section>
        </LandingLayout>
    );
}
