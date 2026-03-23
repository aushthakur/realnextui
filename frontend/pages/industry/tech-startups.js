import Link from 'next/link';
import { motion } from 'framer-motion';
import { CheckCircleIcon, RocketLaunchIcon, CpuChipIcon, BoltIcon, ChartBarIcon, UsersIcon, CodeBracketIcon } from '@heroicons/react/24/outline';
import { Button } from '../../components/ui/Button';
import LandingLayout from '../../components/layout/LandingLayout';

const fade = { initial: { opacity: 0, y: 20 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { duration: 0.55 } };

function Check({ items }) {
    return (
        <ul className="space-y-3 mt-5">
            {items.map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-slate-700">
                    <CheckCircleIcon className="h-5 w-5 text-violet-600 shrink-0 mt-0.5" />
                    <span className="font-medium">{item}</span>
                </li>
            ))}
        </ul>
    );
}

export default function TechStartups() {
    return (
        <LandingLayout>
            {/* HERO */}
            <section className="py-28 px-6 bg-white border-b border-slate-100">
                <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
                    <motion.div {...fade}>
                        <div className="inline-flex items-center gap-2 text-violet-700 bg-violet-50 border border-violet-200 px-4 py-1.5 rounded-full text-sm font-bold mb-6">
                            <RocketLaunchIcon className="h-4 w-4" /> Tech Startups
                        </div>
                        <h1 className="text-5xl lg:text-6xl font-black text-slate-900 leading-[1.05] mb-6 tracking-tight">
                            Ship sales automation.<br />
                            <span className="text-violet-600">Not spreadsheets.</span>
                        </h1>
                        <p className="text-slate-600 text-lg leading-relaxed mb-10">
                            RealNext gives fast-growing tech companies a complete AI sales engine — instant lead response, trial-to-paid conversion flows, and intelligent pipeline management. Your engineering team stays focused on the product. Revenue takes care of itself.
                        </p>
                        <div className="flex flex-wrap gap-4">
                            <Link href="/auth/register">
                                <Button className="bg-violet-600 hover:bg-violet-700 text-white px-8 py-4 rounded-xl font-bold text-lg shadow-lg shadow-violet-600/20 transition-transform hover:-translate-y-1">Start Free Trial</Button>
                            </Link>
                            <Button variant="outline" className="px-8 py-4 rounded-xl font-bold text-lg border-slate-200 hover:border-violet-400 hover:text-violet-700">See the Demo</Button>
                        </div>
                        <div className="mt-8 flex flex-wrap gap-5 text-sm text-slate-500">
                            <div className="flex items-center gap-2"><CheckCircleIcon className="h-4 w-4 text-violet-500" />No code setup</div>
                            <div className="flex items-center gap-2"><CheckCircleIcon className="h-4 w-4 text-violet-500" />Integrates with HubSpot, Salesforce</div>
                            <div className="flex items-center gap-2"><CheckCircleIcon className="h-4 w-4 text-violet-500" />API-first architecture</div>
                        </div>
                    </motion.div>

                    <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.2 }}>
                        <div className="bg-slate-950 rounded-3xl p-6 text-sm font-mono">
                            <div className="flex gap-2 mb-4">
                                <span className="h-3 w-3 rounded-full bg-red-500"></span>
                                <span className="h-3 w-3 rounded-full bg-yellow-500"></span>
                                <span className="h-3 w-3 rounded-full bg-green-500"></span>
                            </div>
                            <div className="space-y-1.5 text-slate-400">
                                <div><span className="text-violet-400">const</span> <span className="text-blue-300">lead</span> = <span className="text-green-400">await</span> RealNext.capture(adLead);</div>
                                <div className="ml-4 text-slate-500">// Score: 89 | Source: LinkedIn Ad</div>
                                <div className="mt-2"><span className="text-violet-400">if</span> (lead.score <span className="text-orange-400">&gt; 80</span>) {'{'}</div>
                                <div className="ml-4"><span className="text-green-400">await</span> flow.send(<span className="text-yellow-300">"trial_welcome"</span>, lead);</div>
                                <div className="ml-4"><span className="text-green-400">await</span> crm.assign(lead, team.ae);</div>
                                <div>{'}'}</div>
                                <div className="mt-2 text-slate-500">// WhatsApp delivered in 47ms</div>
                                <div className="mt-2"><span className="text-green-300">✓ Lead qualified and routed in &lt;60s</span></div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* STATS */}
            <section className="py-12 bg-violet-600">
                <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center text-white">
                    {[{ v: "60s", l: "Avg Lead Response Time" }, { v: "3.2x", l: "Trial-to-Paid Lift" }, { v: "82%", l: "Leads Auto-Qualified" }, { v: "40%", l: "Less Time on Lead Admin" }].map((s, i) => (
                        <div key={i}><div className="text-3xl font-black">{s.v}</div><div className="text-sm text-violet-100 mt-1">{s.l}</div></div>
                    ))}
                </div>
            </section>

            {/* FEATURES */}
            <section className="py-24 px-6 bg-slate-50">
                <div className="max-w-7xl mx-auto">
                    <motion.div {...fade} className="text-center mb-16">
                        <h2 className="text-4xl font-black text-slate-900 mb-4">The GTM stack for high-velocity startups.</h2>
                        <p className="text-slate-500 max-w-2xl mx-auto">From first touchpoint to closed deal and beyond — automated, intelligent, and built for scale.</p>
                    </motion.div>
                    <div className="grid md:grid-cols-2 gap-8">
                        {[
                            { icon: BoltIcon, title: "Instant Lead Response — Under 60 Seconds", desc: "Speed is your competitive edge. The moment a prospect submits a form, requests a demo, or clicks an ad, RealNext fires a personalized WhatsApp message within 60 seconds. Leads contacted within the first minute convert at 7x the rate.", points: ["Connect any lead source: ads, website forms, Product Hunt, AppSumo", "AI-personalized first message with company name and use case", "Instant CRM record created with lead score and routing in parallel"] },
                            { icon: CodeBracketIcon, title: "Trial-to-Paid Conversion Flows", desc: "Build WhatsApp drip sequences that guide free trial users toward activation and payment — automatically. Trigger flow entry based on in-app events (user signed up, feature not used, trial expiring in 3 days) via our webhook API.", points: ["Webhook-triggered flows based on in-app behavior", "Multi-step WhatsApp sequences with conditional branching", "In-trial nudges: feature adoption tips, case studies, ROI calculators"] },
                            { icon: CpuChipIcon, title: "AI-Powered Lead Qualification", desc: "Not every demo request is qualified. RealNext's AI agent conducts a brief WhatsApp qualification conversation — company size, use case, budget, timeline — then auto routes hot leads to your AEs and cold leads to nurture sequences.", points: ["Custom qualification criteria per product tier or segment", "AI agent handles screening — AEs talk only to qualified leads", "Full briefing notes delivered to rep before the first call"] },
                            { icon: ChartBarIcon, title: "Sales Analytics for Founders & VPs", desc: "Track every metric your board wants to see: CAC, MQL to SQL rate, pipeline velocity, conversion by lead source, and rep performance. Updated in real time. No analyst required.", points: ["Live pipeline health dashboard with daily digest emails", "Lead source attribution: know exactly which channels close", "Rep-level performance with quota tracking and coaching flags"] },
                        ].map((f, i) => (
                            <motion.div key={i} {...fade} transition={{ delay: i * 0.05 }} className="bg-white p-8 rounded-3xl border border-slate-100 hover:border-violet-200 hover:shadow-lg transition-all">
                                <div className="h-12 w-12 bg-violet-600 text-white rounded-2xl flex items-center justify-center mb-5"><f.icon className="h-6 w-6" /></div>
                                <h3 className="text-xl font-bold text-slate-900 mb-3">{f.title}</h3>
                                <p className="text-slate-600 text-sm leading-relaxed mb-4">{f.desc}</p>
                                <Check items={f.points} />
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="py-20 px-6 bg-violet-600 text-white text-center">
                <div className="max-w-3xl mx-auto">
                    <motion.div {...fade}>
                        <div className="text-5xl font-black mb-4">3.2x</div>
                        <p className="text-xl font-bold mb-3">"Trial-to-paid conversion tripled in 6 weeks."</p>
                        <p className="text-violet-200 mb-10">B2B SaaS startup, 12-person team — automated WhatsApp nurture post-trial signup</p>
                        <Link href="/auth/register">
                            <Button className="bg-white text-violet-700 hover:bg-violet-50 px-10 py-4 rounded-xl font-bold text-lg shadow-lg">Start Free — No Card Needed</Button>
                        </Link>
                    </motion.div>
                </div>
            </section>
        </LandingLayout>
    );
}
