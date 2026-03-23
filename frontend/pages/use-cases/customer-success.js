import Link from 'next/link';
import { motion } from 'framer-motion';
import { CheckCircleIcon, StarIcon, CpuChipIcon, BoltIcon, ChartBarIcon, ClockIcon } from '@heroicons/react/24/outline';
import { Button } from '../../components/ui/Button';
import LandingLayout from '../../components/layout/LandingLayout';

const fade = { initial: { opacity: 0, y: 20 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { duration: 0.55 } };

function Check({ items }) {
    return (
        <ul className="space-y-3 mt-5">
            {items.map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-slate-700">
                    <CheckCircleIcon className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                    <span className="font-medium">{item}</span>
                </li>
            ))}
        </ul>
    );
}

export default function CustomerSuccess() {
    return (
        <LandingLayout>
            {/* HERO */}
            <section className="py-28 px-6 bg-white border-b border-slate-100">
                <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
                    <motion.div {...fade}>
                        <div className="inline-flex items-center gap-2 text-emerald-700 bg-emerald-50 border border-emerald-200 px-4 py-1.5 rounded-full text-sm font-bold mb-6">
                            <StarIcon className="h-4 w-4" /> Customer Success
                        </div>
                        <h1 className="text-5xl lg:text-6xl font-black text-slate-900 leading-[1.05] mb-6 tracking-tight">
                            Support that<br />
                            <span className="text-emerald-600">never sleeps.</span>
                        </h1>
                        <p className="text-slate-600 text-lg leading-relaxed mb-10">
                            Deliver exceptional 24/7 customer support via WhatsApp — instant AI responses, proactive status updates, and seamless human handoff. Delight customers. Retain them longer.
                        </p>
                        <div className="flex flex-wrap gap-4">
                            <Link href="/auth/register">
                                <Button className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-xl font-bold text-lg shadow-lg shadow-emerald-600/20 transition-transform hover:-translate-y-1">Start Free Trial</Button>
                            </Link>
                            <Button variant="outline" className="px-8 py-4 rounded-xl font-bold text-lg border-slate-200 hover:border-emerald-400 hover:text-emerald-700">Book a Demo</Button>
                        </div>
                    </motion.div>

                    <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.2 }}>
                        <div className="bg-emerald-50 border border-emerald-100 rounded-3xl p-6">
                            <div className="flex items-center justify-between mb-5">
                                <div className="text-xs font-black text-emerald-800 uppercase tracking-widest">Support Inbox · Live</div>
                                <div className="text-xs font-bold text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full border border-emerald-200">AI handling 94% of tickets</div>
                            </div>
                            <div className="space-y-3 mb-5">
                                {[
                                    { user: "Priya S.", msg: "Where is my order?", reply: "AI: Your order #4821 is out for delivery — arriving by 5 PM.", resolved: true },
                                    { user: "Arun M.", msg: "How do I reset my password?", reply: "AI: Click the link I just sent to your registered number.", resolved: true },
                                    { user: "Rajesh K.", msg: "I want a refund for my purchase.", reply: "AI: Escalating to our support team — Sakshi will contact you in 5 min.", resolved: false },
                                ].map((t, i) => (
                                    <div key={i} className="bg-white rounded-2xl border border-emerald-100 p-4">
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="font-bold text-slate-900 text-sm">{t.user}</span>
                                            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${t.resolved ? 'bg-emerald-100 text-emerald-700' : 'bg-orange-100 text-orange-700'}`}>{t.resolved ? 'AI Resolved' : 'Escalated'}</span>
                                        </div>
                                        <div className="text-xs text-slate-500 mb-1">Customer: {t.msg}</div>
                                        <div className="text-xs text-emerald-700 font-medium">{t.reply}</div>
                                    </div>
                                ))}
                            </div>
                            <div className="grid grid-cols-3 gap-3 text-center border-t border-emerald-200 pt-4">
                                {[{ v: "94%", l: "AI Resolved" }, { v: "43s", l: "Avg Response" }, { v: "4.8/5", l: "CSAT Score" }].map((s, i) => (
                                    <div key={i}><div className="text-xl font-black text-emerald-700">{s.v}</div><div className="text-xs text-slate-500 mt-0.5 font-medium">{s.l}</div></div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* STATS */}
            <section className="py-12 bg-emerald-600">
                <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center text-white">
                    {[{ v: "94%", l: "Tickets Resolved by AI" }, { v: "43s", l: "Avg First Response Time" }, { v: "4.8/5", l: "Avg CSAT Score" }, { v: "60%", l: "Lower Support Team Costs" }].map((s, i) => (
                        <div key={i}><div className="text-3xl font-black">{s.v}</div><div className="text-sm text-emerald-100 mt-1">{s.l}</div></div>
                    ))}
                </div>
            </section>

            {/* FEATURES */}
            <section className="py-24 px-6 bg-slate-50">
                <div className="max-w-7xl mx-auto">
                    <motion.div {...fade} className="text-center mb-16">
                        <h2 className="text-4xl font-black text-slate-900 mb-4">Deliver world-class support at a fraction of the cost.</h2>
                        <p className="text-slate-500 max-w-2xl mx-auto">AI handles the routine. Humans handle the complex. Together, they deliver an experience that makes customers stay for life.</p>
                    </motion.div>
                    <div className="grid md:grid-cols-2 gap-8">
                        {[
                            { icon: CpuChipIcon, title: "24/7 AI Support Agent on WhatsApp", desc: "RealNext's AI support agent handles the most common customer questions instantly — order status, password resets, policy questions, product info, billing — without ever needing a human. Customers get answers in under 60 seconds. At 3 AM. On a Sunday.", points: ["Trained on your FAQs, product docs, and historical tickets", "Context-aware: remembers past conversations and purchase history", "Seamless handoff to human agents with full context when needed"] },
                            { icon: BoltIcon, title: "Proactive Status Updates & Alerts", desc: "Don't wait for customers to ask for updates — send them automatically. Delivery status, payment confirmations, service outage alerts, appointment confirmations — proactively communicated via WhatsApp before customers even notice an issue.", points: ["Automated order tracking and delivery notifications", "Service outage and maintenance alerts sent instantly", "Appointment and subscription renewal reminders with action CTAs"] },
                            { icon: ClockIcon, title: "Smart Human Escalation & Shared Inbox", desc: "When a ticket needs a human, it's escalated instantly — with the full conversation history, customer profile, and AI-recommended resolution approach delivered to the agent's inbox. Zero context loss, zero frustrated customers.", points: ["Instant escalation routing to the right team or agent type", "Full AI-briefing notes delivered to human before they respond", "Shared team inbox with assign, tag, note, and hand-off tools"] },
                            { icon: ChartBarIcon, title: "NPS, CSAT, and Retention Analytics", desc: "Auto-send NPS and CSAT surveys via WhatsApp after every resolved ticket. Track satisfaction trends over time, identify churn risk customers early, and proactively reach out before they cancel.", points: ["Auto-triggered CSAT survey after ticket resolution", "NPS campaigns sent at key lifecycle milestones", "Churn risk scoring: flag low-CSAT customers for proactive outreach"] },
                        ].map((f, i) => (
                            <motion.div key={i} {...fade} transition={{ delay: i * 0.05 }} className="bg-white p-8 rounded-3xl border border-slate-100 hover:border-emerald-200 hover:shadow-lg transition-all">
                                <div className="h-12 w-12 bg-emerald-600 text-white rounded-2xl flex items-center justify-center mb-5"><f.icon className="h-6 w-6" /></div>
                                <h3 className="text-xl font-bold text-slate-900 mb-3">{f.title}</h3>
                                <p className="text-slate-600 text-sm leading-relaxed mb-4">{f.desc}</p>
                                <Check items={f.points} />
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="py-20 px-6 bg-emerald-600 text-white text-center">
                <div className="max-w-3xl mx-auto">
                    <motion.div {...fade}>
                        <div className="text-5xl font-black mb-4">4.8 / 5</div>
                        <p className="text-xl font-bold mb-3">"Our CSAT went from 3.9 to 4.8 in two months after deploying the AI support agent."</p>
                        <p className="text-emerald-100 mb-10">D2C brand, 1,200 WhatsApp tickets/week — 94% now resolved by AI without human intervention</p>
                        <Link href="/auth/register">
                            <Button className="bg-white text-emerald-700 hover:bg-emerald-50 px-10 py-4 rounded-xl font-bold text-lg shadow-lg">Start Free Trial</Button>
                        </Link>
                    </motion.div>
                </div>
            </section>
        </LandingLayout>
    );
}
