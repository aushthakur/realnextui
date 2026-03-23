import Link from 'next/link';
import { motion } from 'framer-motion';
import { CheckCircleIcon, HeartIcon, BoltIcon, ClockIcon, ShieldCheckIcon, BellIcon } from '@heroicons/react/24/outline';
import { Button } from '../../components/ui/Button';
import LandingLayout from '../../components/layout/LandingLayout';

const fade = { initial: { opacity: 0, y: 20 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { duration: 0.55 } };

function Check({ items }) {
    return (
        <ul className="space-y-3 mt-5">
            {items.map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-slate-700">
                    <CheckCircleIcon className="h-5 w-5 text-teal-600 shrink-0 mt-0.5" />
                    <span className="font-medium">{item}</span>
                </li>
            ))}
        </ul>
    );
}

export default function Healthcare() {
    return (
        <LandingLayout>
            {/* HERO */}
            <section className="py-28 px-6 bg-white border-b border-slate-100">
                <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
                    <motion.div {...fade}>
                        <div className="inline-flex items-center gap-2 text-teal-700 bg-teal-50 border border-teal-200 px-4 py-1.5 rounded-full text-sm font-bold mb-6">
                            <HeartIcon className="h-4 w-4" /> Healthcare
                        </div>
                        <h1 className="text-5xl lg:text-6xl font-black text-slate-900 leading-[1.05] mb-6 tracking-tight">
                            Patient engagement<br />
                            <span className="text-teal-600">that actually works.</span>
                        </h1>
                        <p className="text-slate-600 text-lg leading-relaxed mb-10">
                            Reduce no-shows, automate appointment reminders, and re-engage lapsed patients — all through WhatsApp. HIPAA-conscious, deeply personalized, and available 24/7.
                        </p>
                        <div className="flex flex-wrap gap-4">
                            <Link href="/auth/register">
                                <Button className="bg-teal-600 hover:bg-teal-700 text-white px-8 py-4 rounded-xl font-bold text-lg shadow-lg shadow-teal-600/20 transition-transform hover:-translate-y-1">Get Started Free</Button>
                            </Link>
                            <Button variant="outline" className="px-8 py-4 rounded-xl font-bold text-lg border-slate-200 hover:border-teal-400 hover:text-teal-700">Book a Demo</Button>
                        </div>
                    </motion.div>

                    <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.2 }} className="space-y-4">
                        <div className="bg-teal-50 border border-teal-100 rounded-3xl p-6">
                            <div className="text-xs font-black text-teal-700 uppercase tracking-widest mb-4">Patient Engagement · Today</div>
                            <div className="space-y-3">
                                {[
                                    { msg: "Appointment reminder sent to 142 patients", time: "9:00 AM", type: "auto" },
                                    { msg: "48 confirmations received via WhatsApp", time: "9:45 AM", type: "reply" },
                                    { msg: "8 reschedule requests auto-handled", time: "10:12 AM", type: "auto" },
                                    { msg: "Post-visit follow-up sent to 31 patients", time: "2:00 PM", type: "auto" },
                                ].map((m, i) => (
                                    <div key={i} className="flex items-center justify-between bg-white rounded-xl px-4 py-3 border border-teal-100 text-sm">
                                        <span className="text-slate-700 font-medium">{m.msg}</span>
                                        <div className="flex items-center gap-2 shrink-0 ml-3">
                                            <span className="text-slate-400 text-xs">{m.time}</span>
                                            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${m.type === 'auto' ? 'bg-teal-100 text-teal-700' : 'bg-blue-100 text-blue-700'}`}>{m.type === 'auto' ? 'Auto' : 'Reply'}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="grid grid-cols-3 gap-4">
                            {[{ v: "34%", l: "No-show Reduction" }, { v: "91%", l: "Reminder Open Rate" }, { v: "24/7", l: "AI Patient Support" }].map((s, i) => (
                                <div key={i} className="bg-slate-50 border border-slate-100 rounded-2xl p-4 text-center">
                                    <div className="text-2xl font-black text-teal-700">{s.v}</div>
                                    <div className="text-xs text-slate-500 mt-1 font-medium">{s.l}</div>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* STATS */}
            <section className="py-12 bg-teal-600">
                <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center text-white">
                    {[{ v: "34%", l: "Fewer No-Shows" }, { v: "91%", l: "WhatsApp Open Rate" }, { v: "60%", l: "Faster Patient Response" }, { v: "24/7", l: "Automated Patient Support" }].map((s, i) => (
                        <div key={i}><div className="text-3xl font-black">{s.v}</div><div className="text-sm text-teal-100 mt-1">{s.l}</div></div>
                    ))}
                </div>
            </section>

            {/* FEATURES */}
            <section className="py-24 px-6 bg-slate-50">
                <div className="max-w-7xl mx-auto">
                    <motion.div {...fade} className="text-center mb-16">
                        <h2 className="text-4xl font-black text-slate-900 mb-4">Automate patient communication. Improve outcomes.</h2>
                        <p className="text-slate-500 max-w-2xl mx-auto">From appointment booking to post-treatment follow-up — RealNext handles every patient touchpoint automatically.</p>
                    </motion.div>
                    <div className="grid md:grid-cols-2 gap-8">
                        {[
                            { icon: BellIcon, title: "Smart Appointment Reminders", desc: "Automated WhatsApp reminders 24 hours and 2 hours before appointments — with one-tap confirm, reschedule, or cancel options. No-show rates drop by 34% on average.", points: ["Fully automated — zero staff effort required", "One-tap reschedule with instant slot reassignment", "Reminder sequences also sent for follow-up appointments"] },
                            { icon: BoltIcon, title: "AI Patient Intake & Screening", desc: "New patient inquiries are handled by an AI agent that collects symptoms, insurance details, and preferred specialist — then routes to the right department automatically. Reduce front-desk load by 60%.", points: ["24/7 intake — handle inquiries outside office hours", "AI collects structured pre-visit data into patient record", "Auto-routes to correct department or specialist based on responses"] },
                            { icon: ClockIcon, title: "Post-Visit Follow-Up Sequences", desc: "Auto-send follow-up messages after appointments: prescription reminders, medication adherence check-ins, and satisfaction surveys. Improve patient outcomes and catch issues early.", points: ["Medication reminders scheduled to patient-specific timing", "CSAT survey via WhatsApp post-visit with CRM capture", "Flag negative responses for immediate clinical team review"] },
                            { icon: ShieldCheckIcon, title: "Re-Engagement for Lapsed Patients", desc: "Identify patients who haven't visited in 6, 12, or 18 months and automatically re-engage with personalized health check-up reminders, seasonal campaigns, and preventive care nudges.", points: ["Automated segmentation by last visit date and patient type", "AI message personalized by patient history and age group", "Campaign performance tracked with appointment conversion rate"] },
                        ].map((f, i) => (
                            <motion.div key={i} {...fade} transition={{ delay: i * 0.05 }} className="bg-white p-8 rounded-3xl border border-slate-100 hover:border-teal-200 hover:shadow-lg transition-all">
                                <div className="h-12 w-12 bg-teal-600 text-white rounded-2xl flex items-center justify-center mb-5"><f.icon className="h-6 w-6" /></div>
                                <h3 className="text-xl font-bold text-slate-900 mb-3">{f.title}</h3>
                                <p className="text-slate-600 text-sm leading-relaxed mb-4">{f.desc}</p>
                                <Check items={f.points} />
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="py-20 px-6 bg-teal-600 text-white text-center">
                <div className="max-w-3xl mx-auto">
                    <motion.div {...fade}>
                        <div className="text-5xl font-black mb-4">34%</div>
                        <p className="text-xl font-bold mb-3">"No-show rate dropped by a third within the first month."</p>
                        <p className="text-teal-100 mb-10">Multi-specialty hospital, 18 departments — WhatsApp appointment reminders replacing SMS</p>
                        <Link href="/auth/register">
                            <Button className="bg-white text-teal-700 hover:bg-teal-50 px-10 py-4 rounded-xl font-bold text-lg shadow-lg">Start Free Trial</Button>
                        </Link>
                    </motion.div>
                </div>
            </section>
        </LandingLayout>
    );
}
