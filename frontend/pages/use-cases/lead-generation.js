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

export default function LeadGeneration() {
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
                            Capture every lead.<br />
                            <span className="text-amber-400">Miss none.</span>
                        </h1>
                        <p className="text-slate-300 text-lg leading-relaxed mb-10">
                            Connect your ads directly to WhatsApp and respond to every lead in under 60 seconds — automatically. No more losing leads to slow follow-up or missed form fills.
                        </p>
                        <div className="flex flex-wrap gap-4">
                            <Link href="/auth/register">
                                <Button className="bg-amber-500 hover:bg-amber-400 text-slate-900 px-8 py-4 rounded-xl font-black text-lg shadow-lg shadow-amber-500/30 transition-transform hover:-translate-y-1">Start Free Trial</Button>
                            </Link>
                            <Button variant="outline" className="px-8 py-4 rounded-xl font-bold text-lg border-white/20 text-white hover:bg-white/10">Book a Demo</Button>
                        </div>
                    </motion.div>

                    <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, delay: 0.2 }}>
                        <div className="bg-white/5 border border-white/10 rounded-3xl p-6">
                            <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-5">Live Lead Feed</div>
                            <div className="space-y-3">
                                {[
                                    { source: "Facebook Ad", name: "Priya Sharma", time: "Just now", action: "WhatsApp sent", hot: true },
                                    { source: "Google Ad", name: "Arun Mehta", time: "2 min ago", action: "AI qualifying", hot: true },
                                    { source: "Landing Page", name: "Sneha Patel", time: "5 min ago", action: "Flow active", hot: false },
                                    { source: "LinkedIn Ad", name: "Vikram Singh", time: "9 min ago", action: "Rep assigned", hot: false },
                                ].map((l, i) => (
                                    <div key={i} className="flex items-center justify-between bg-white/8 border border-white/5 rounded-2xl px-4 py-3">
                                        <div>
                                            <div className="font-bold text-white text-sm">{l.name}</div>
                                            <div className="text-xs text-slate-400">{l.source} · {l.time}</div>
                                        </div>
                                        <span className={`text-xs font-bold px-3 py-1 rounded-full ${l.hot ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'bg-white/10 text-slate-400 border border-white/10'}`}>{l.action}</span>
                                    </div>
                                ))}
                            </div>
                            <div className="mt-5 pt-4 border-t border-white/10 grid grid-cols-3 gap-3 text-center">
                                {[{ v: "412", l: "Leads Today" }, { v: "47s", l: "Avg Response" }, { v: "0", l: "Missed Leads" }].map((s, i) => (
                                    <div key={i}><div className="text-xl font-black text-amber-400">{s.v}</div><div className="text-xs text-slate-400 mt-0.5">{s.l}</div></div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* STATS */}
            <section className="py-12 bg-amber-500">
                <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center text-slate-900">
                    {[{ v: "60s", l: "Max Lead Response Time" }, { v: "7x", l: "Higher Conversion — First Minute Contact" }, { v: "100%", l: "Lead Capture Rate" }, { v: "Zero", l: "Leads Lost to Slow Follow-Up" }].map((s, i) => (
                        <div key={i}><div className="text-3xl font-black">{s.v}</div><div className="text-sm text-amber-900 mt-1 font-medium">{s.l}</div></div>
                    ))}
                </div>
            </section>

            {/* FEATURES */}
            <section className="py-24 px-6 bg-white">
                <div className="max-w-7xl mx-auto">
                    <motion.div {...fade} className="text-center mb-16">
                        <h2 className="text-4xl font-black text-slate-900 mb-4">From ad click to qualified lead, in 60 seconds.</h2>
                        <p className="text-slate-500 max-w-2xl mx-auto">Every lead source, every channel — captured instantly into WhatsApp and your CRM, with zero manual work.</p>
                    </motion.div>
                    <div className="grid md:grid-cols-2 gap-8">
                        {[
                            { icon: BoltIcon, title: "Ad-to-WhatsApp in Under 60 Seconds", desc: "Connect Facebook, Instagram, Google, and LinkedIn ads to RealNext. Every form submission or click-to-WhatsApp ad fires an automated, personalized first message in under 60 seconds — while the lead's intent is at its peak.", points: ["Native integration with Meta Ads and Google Ads", "Click-to-WhatsApp ad setup in one click", "Personalized first message using ad campaign data"] },
                            { icon: CpuChipIcon, title: "AI Agent Pre-Qualifies Every Lead", desc: "Not every lead deserves your rep's time. RealNext's AI agent conducts a real conversation — qualifying budget, intent, timeline, and use case — without involving a human. Hot leads get routed instantly. Cold leads enter a nurture flow.", points: ["Custom qualification questions per campaign or product", "AI routes hot leads to reps in real time", "Cold leads auto-enter targeted nurture sequences"] },
                            { icon: ChatBubbleLeftRightIcon, title: "WhatsApp as Your Lead Capture Layer", desc: "Replace static landing page forms with WhatsApp conversations. Higher completion rates, richer data, and instant two-way engagement from the first touchpoint. Works on mobile where 90% of your leads live.", points: ["WhatsApp form alternatives with 40%+ higher completion", "Richer data: multiple questions answered conversationally", "Instant opt-in to ongoing WhatsApp nurture"] },
                            { icon: MegaphoneIcon, title: "Lead Source Attribution & ROI Tracking", desc: "Know exactly which ads, campaigns, and channels generate your highest-quality leads — not just the most leads. Track from first click through to closed deal and calculate true CAC and campaign ROI.", points: ["First-touch and multi-touch attribution models", "Cost-per-qualified-lead by channel and campaign", "Close rate and revenue per lead source dashboard"] },
                        ].map((f, i) => (
                            <motion.div key={i} {...fade} transition={{ delay: i * 0.05 }} className="bg-slate-50 p-8 rounded-3xl border border-slate-100 hover:border-amber-300 hover:shadow-lg transition-all">
                                <div className="h-12 w-12 bg-amber-500 text-white rounded-2xl flex items-center justify-center mb-5"><f.icon className="h-6 w-6" /></div>
                                <h3 className="text-xl font-bold text-slate-900 mb-3">{f.title}</h3>
                                <p className="text-slate-600 text-sm leading-relaxed mb-4">{f.desc}</p>
                                <Check items={f.points} />
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="py-20 px-6 bg-slate-950 text-white text-center">
                <div className="max-w-3xl mx-auto">
                    <motion.div {...fade}>
                        <div className="text-5xl font-black text-amber-400 mb-4">Zero</div>
                        <p className="text-xl font-bold mb-3">"We haven't missed a single lead since switching to RealNext."</p>
                        <p className="text-slate-400 mb-10">Real estate agency, 8 reps — 400+ leads/day from Meta Ads</p>
                        <Link href="/auth/register">
                            <Button className="bg-amber-500 hover:bg-amber-400 text-slate-900 px-10 py-4 rounded-xl font-black text-lg shadow-lg">Start Free — No Card Needed</Button>
                        </Link>
                    </motion.div>
                </div>
            </section>
        </LandingLayout>
    );
}
