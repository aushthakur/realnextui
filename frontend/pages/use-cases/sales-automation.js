import Link from 'next/link';
import { motion } from 'framer-motion';
import { CheckCircleIcon, BoltIcon, CodeBracketIcon, BellIcon, ChartBarIcon, CpuChipIcon } from '@heroicons/react/24/outline';
import { Button } from '../../components/ui/Button';
import LandingLayout from '../../components/layout/LandingLayout';

const fade = { initial: { opacity: 0, y: 20 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { duration: 0.55 } };

function Check({ items }) {
    return (
        <ul className="space-y-3 mt-5">
            {items.map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-slate-700">
                    <CheckCircleIcon className="h-5 w-5 text-sky-600 shrink-0 mt-0.5" />
                    <span className="font-medium">{item}</span>
                </li>
            ))}
        </ul>
    );
}

export default function SalesAutomation() {
    return (
        <LandingLayout>
            {/* HERO */}
            <section className="py-28 px-6 bg-white border-b border-slate-100">
                <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
                    <motion.div {...fade}>
                        <div className="inline-flex items-center gap-2 text-sky-700 bg-sky-50 border border-sky-200 px-4 py-1.5 rounded-full text-sm font-bold mb-6">
                            <BoltIcon className="h-4 w-4" /> Sales Automation
                        </div>
                        <h1 className="text-5xl lg:text-6xl font-black text-slate-900 leading-[1.05] mb-6 tracking-tight">
                            Automate the grind.<br />
                            <span className="text-sky-600">Close the deal.</span>
                        </h1>
                        <p className="text-slate-600 text-lg leading-relaxed mb-10">
                            Build smart WhatsApp follow-up sequences, auto-advance leads through your pipeline, and let AI handle the repetitive work — so your reps spend 100% of their time on live, ready-to-buy conversations.
                        </p>
                        <div className="flex flex-wrap gap-4">
                            <Link href="/auth/register">
                                <Button className="bg-sky-600 hover:bg-sky-700 text-white px-8 py-4 rounded-xl font-bold text-lg shadow-lg shadow-sky-600/20 transition-transform hover:-translate-y-1">Start Free Trial</Button>
                            </Link>
                            <Button variant="outline" className="px-8 py-4 rounded-xl font-bold text-lg border-slate-200 hover:border-sky-400 hover:text-sky-700">Book a Demo</Button>
                        </div>
                    </motion.div>

                    <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.2 }}>
                        <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6">
                            <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-5">Automation Pipeline · Live</div>
                            <div className="space-y-3">
                                {[
                                    { name: "New Lead Intake", runs: "412 today", status: "active", triggers: "Ad form submit" },
                                    { name: "AI Qualification Flow", runs: "286 today", status: "active", triggers: "Lead score >= 50" },
                                    { name: "Site Visit Drip", runs: "94 today", status: "active", triggers: "Visit confirmed" },
                                    { name: "Cold Lead Re-engage", runs: "138 today", status: "active", triggers: "No reply >7 days" },
                                    { name: "Proposal Follow-up", runs: "23 today", status: "paused", triggers: "Proposal sent" },
                                ].map((flow, i) => (
                                    <div key={i} className="flex items-center justify-between bg-white rounded-xl px-4 py-3 border border-slate-100 shadow-sm">
                                        <div>
                                            <div className="font-bold text-slate-900 text-sm">{flow.name}</div>
                                            <div className="text-xs text-slate-500">{flow.triggers}</div>
                                        </div>
                                        <div className="text-right shrink-0 ml-3">
                                            <div className="text-xs font-black text-slate-700">{flow.runs}</div>
                                            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${flow.status === 'active' ? 'bg-sky-100 text-sky-700' : 'bg-slate-100 text-slate-500'}`}>{flow.status}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* STATS */}
            <section className="py-12 bg-sky-600">
                <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center text-white">
                    {[{ v: "8 hrs", l: "Saved Per Rep Per Week" }, { v: "60%", l: "More Pipeline Coverage" }, { v: "3x", l: "Faster Deal Progression" }, { v: "Zero", l: "Leads Lost to Inconsistent Follow-Up" }].map((s, i) => (
                        <div key={i}><div className="text-3xl font-black">{s.v}</div><div className="text-sm text-sky-100 mt-1">{s.l}</div></div>
                    ))}
                </div>
            </section>

            {/* FEATURES */}
            <section className="py-24 px-6 bg-white">
                <div className="max-w-7xl mx-auto">
                    <motion.div {...fade} className="text-center mb-16">
                        <h2 className="text-4xl font-black text-slate-900 mb-4">Automate everything between hello and closed won.</h2>
                        <p className="text-slate-500 max-w-2xl mx-auto">Every follow-up, every pipeline stage transition, every alert — handled automatically so your reps focus on what they're best at: closing.</p>
                    </motion.div>
                    <div className="grid md:grid-cols-2 gap-8">
                        {[
                            { icon: CodeBracketIcon, title: "Visual Flow Builder — No Code Required", desc: "Build multi-step WhatsApp automation sequences with a drag-and-drop canvas. Set triggers, conditions, delays, and actions visually. Deploy in minutes — no developer required.", points: ["20+ node types: messages, conditions, delays, HTTP calls, AI steps", "A/B test message variants inside live flows", "50+ pre-built templates: qualification, nurture, re-engagement"] },
                            { icon: BellIcon, title: "Behavior-Triggered Follow-Up Sequences", desc: "Stop scheduling follow-up reminders manually. Set rules — 'if lead opens brochure and doesn't reply in 2 hours, send WhatsApp' — and the system executes every touchpoint automatically, perfectly timed.", points: ["Trigger on: brochure opens, link clicks, no-reply timeouts, visit confirmations", "AI-predicted optimal send time per recipient", "Sequences run across WhatsApp, email, and SMS in parallel"] },
                            { icon: CpuChipIcon, title: "Auto-Advance Leads Through Pipeline Stages", desc: "Pipeline stages move automatically based on lead actions and AI predictions — no manual drag-and-drop required. Each stage transition triggers the right action sequence: assign, notify, message, escalate.", points: ["Behavior-based stage transitions with rule editor", "Manager alert when deal is stuck or shows risk flags", "Full pipeline history and stage time-in-stage tracking"] },
                            { icon: ChartBarIcon, title: "Automation Performance Analytics", desc: "Track every flow's performance in real time: messages sent, open rate, reply rate, leads advanced, and revenue influenced. Identify your highest-converting automations and optimize continuously.", points: ["Per-flow KPIs: open rate, reply rate, drop-off, conversion", "A/B test winner detection with statistical significance tracking", "Monthly automation ROI report — time saved and revenue influenced"] },
                        ].map((f, i) => (
                            <motion.div key={i} {...fade} transition={{ delay: i * 0.05 }} className="bg-slate-50 p-8 rounded-3xl border border-slate-100 hover:border-sky-200 hover:shadow-lg transition-all">
                                <div className="h-12 w-12 bg-sky-600 text-white rounded-2xl flex items-center justify-center mb-5"><f.icon className="h-6 w-6" /></div>
                                <h3 className="text-xl font-bold text-slate-900 mb-3">{f.title}</h3>
                                <p className="text-slate-600 text-sm leading-relaxed mb-4">{f.desc}</p>
                                <Check items={f.points} />
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="py-20 px-6 bg-sky-600 text-white text-center">
                <div className="max-w-3xl mx-auto">
                    <motion.div {...fade}>
                        <div className="text-5xl font-black mb-4">8 Hours</div>
                        <p className="text-xl font-bold mb-3">"Each rep saves 8 hours a week on manual follow-up. That's an extra 8 hours of pure selling time."</p>
                        <p className="text-sky-100 mb-10">B2B sales team, 12 reps — automated full pipeline with 5 flow sequences</p>
                        <Link href="/auth/register">
                            <Button className="bg-white text-sky-700 hover:bg-sky-50 px-10 py-4 rounded-xl font-bold text-lg shadow-lg">Start Free Trial</Button>
                        </Link>
                    </motion.div>
                </div>
            </section>
        </LandingLayout>
    );
}
