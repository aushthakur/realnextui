import Link from 'next/link';
import { motion } from 'framer-motion';
import { CheckCircleIcon, HomeModernIcon, CpuChipIcon, ChartBarIcon, BoltIcon, CalendarDaysIcon, UserGroupIcon, MegaphoneIcon } from '@heroicons/react/24/outline';
import { Button } from '../../components/ui/Button';
import LandingLayout from '../../components/layout/LandingLayout';

const fade = { initial: { opacity: 0, y: 20 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { duration: 0.55 } };

function Check({ items }) {
    return (
        <ul className="space-y-3 mt-5">
            {items.map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-slate-700">
                    <CheckCircleIcon className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
                    <span className="font-medium">{item}</span>
                </li>
            ))}
        </ul>
    );
}

export default function RealEstate() {
    return (
        <LandingLayout>
            {/* HERO */}
            <section className="py-28 px-6 bg-slate-900 text-white relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-900/40 via-slate-900 to-slate-900 pointer-events-none" />
                <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center relative">
                    <motion.div {...fade}>
                        <div className="inline-flex items-center gap-2 text-blue-400 bg-blue-400/10 border border-blue-400/20 px-4 py-1.5 rounded-full text-sm font-bold mb-6">
                            <HomeModernIcon className="h-4 w-4" /> Real Estate
                        </div>
                        <h1 className="text-5xl lg:text-6xl font-black leading-[1.05] mb-6 tracking-tight">
                            Close more units.<br />
                            <span className="text-blue-400">In less time.</span>
                        </h1>
                        <p className="text-slate-300 text-lg leading-relaxed mb-10 max-w-xl">
                            The complete WhatsApp CRM built for real estate developers, brokers, and agencies. AI-powered lead scoring, automated follow-ups, and smart catalog sharing — all in one platform.
                        </p>
                        <div className="flex flex-wrap gap-4">
                            <Link href="/auth/register">
                                <Button className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-4 rounded-xl font-bold text-lg shadow-lg shadow-blue-600/30 transition-transform hover:-translate-y-1">Get Started Free</Button>
                            </Link>
                            <Button variant="outline" className="px-8 py-4 rounded-xl font-bold text-lg border-white/20 text-white hover:bg-white/10">Book a Demo</Button>
                        </div>
                    </motion.div>
                    <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, delay: 0.2 }} className="bg-white/5 border border-white/10 rounded-3xl p-6 backdrop-blur-sm">
                        <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Live Pipeline — DLF Projects</div>
                        <div className="space-y-3">
                            {[
                                { name: "Meera Kapoor", budget: "Rs. 2.8 Cr", stage: "Site Visit Today", score: 94, hot: true },
                                { name: "Rahul Singhania", budget: "Rs. 1.6 Cr", stage: "Proposal Sent", score: 78, hot: false },
                                { name: "Anjali Reddy", budget: "Rs. 3.2 Cr", stage: "AI Qualified", score: 88, hot: true },
                                { name: "Vikash Tomar", budget: "Rs. 1.1 Cr", stage: "Follow-up Due", score: 52, hot: false },
                            ].map((l, i) => (
                                <div key={i} className="bg-white/10 rounded-2xl p-3.5 flex items-center justify-between border border-white/5">
                                    <div className="flex items-center gap-3">
                                        <div className="h-9 w-9 bg-blue-600/30 rounded-full flex items-center justify-center font-black text-blue-300 text-xs shrink-0">{l.name.split(' ').map(n => n[0]).join('')}</div>
                                        <div>
                                            <div className="font-bold text-white text-sm">{l.name}</div>
                                            <div className="text-xs text-slate-400">{l.stage}</div>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="font-black text-blue-300 text-sm">{l.budget}</div>
                                        <div className={`text-xs font-bold mt-0.5 ${l.hot ? 'text-orange-400' : 'text-slate-400'}`}>Score: {l.score}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="mt-4 pt-4 border-t border-white/10 grid grid-cols-3 gap-3 text-center">
                            {[{ v: "Rs. 18 Cr", l: "Pipeline" }, { v: "94%", l: "Avg Score Accuracy" }, { v: "22d", l: "Avg Close Time" }].map((s, i) => (
                                <div key={i}><div className="text-lg font-black text-white">{s.v}</div><div className="text-xs text-slate-400 mt-0.5">{s.l}</div></div>
                            ))}
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* STATS */}
            <section className="py-12 bg-blue-600">
                <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center text-white">
                    {[{ v: "3x", l: "Faster Lead Response" }, { v: "42%", l: "Higher Site Visit Rate" }, { v: "68%", l: "Leads Self-Qualified by AI" }, { v: "Rs. 4.2 Cr", l: "Avg Pipeline Per Rep" }].map((s, i) => (
                        <div key={i}><div className="text-3xl font-black">{s.v}</div><div className="text-sm text-blue-100 mt-1">{s.l}</div></div>
                    ))}
                </div>
            </section>

            {/* FEATURES */}
            <section className="py-24 px-6 bg-white">
                <div className="max-w-7xl mx-auto">
                    <motion.div {...fade} className="text-center mb-16">
                        <h2 className="text-4xl font-black text-slate-900 mb-4">Built for every stage of the property sale.</h2>
                        <p className="text-slate-500 max-w-2xl mx-auto">From the first ad click to the final agreement, RealNext handles every step of your property sales pipeline.</p>
                    </motion.div>
                    <div className="grid md:grid-cols-2 gap-8">
                        {[
                            { icon: BoltIcon, title: "Instant Ad-to-WhatsApp Lead Capture", desc: "Connect your Meta, Google, and 99acres ads directly to RealNext. Every lead pings the prospect's WhatsApp within 60 seconds of form submission — before a competitor even picks up the phone.", points: ["Works with Facebook Ads, Google Ads, 99acres, MagicBricks", "Instant WhatsApp greeting with property details auto-attached", "Lead auto-created in CRM with source attribution"] },
                            { icon: CpuChipIcon, title: "AI Lead Scoring for Property Buyers", desc: "Our AI analyzes budget fit, property preference match, engagement frequency, and timeline signals to produce a real-time buyer intent score. Your team focuses on the 20% of leads that will close 80% of your revenue.", points: ["Scores update live as leads browse, reply, and interact", "Hot/warm/cold classification with one-tap filter", "Manager dashboard with projected close revenue"] },
                            { icon: CalendarDaysIcon, title: "Automated Site Visit Scheduling", desc: "The moment a lead confirms interest, RealNext's automation sends available time slots, confirms the booking via WhatsApp, and sends smart reminders 24 hours and 1 hour before. No-shows reduced by 60%.", points: ["Auto-send time slots based on rep availability", "WhatsApp confirmation + calendar invite generated", "24hr and 1hr automated reminder sequences"] },
                            { icon: MegaphoneIcon, title: "Smart Bulk WhatsApp Campaigns", desc: "Launch price-drop alerts, new launch announcements, and re-engagement campaigns to your entire lead database with AI-personalized messages. 98% open rate vs. 22% for email.", points: ["Segment by budget, location, project interest, lead score", "AI-personalized message per recipient", "Real-time delivery and reply tracking dashboard"] },
                        ].map((f, i) => (
                            <motion.div key={i} {...fade} transition={{ delay: i * 0.05 }} className="bg-slate-50 p-8 rounded-3xl border border-slate-100 hover:border-blue-200 hover:shadow-lg transition-all">
                                <div className="h-12 w-12 bg-blue-600 text-white rounded-2xl flex items-center justify-center mb-5"><f.icon className="h-6 w-6" /></div>
                                <h3 className="text-xl font-bold text-slate-900 mb-3">{f.title}</h3>
                                <p className="text-slate-600 text-sm leading-relaxed mb-4">{f.desc}</p>
                                <Check items={f.points} />
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* TESTIMONIAL / CTA */}
            <section className="py-20 px-6 bg-slate-900 text-white text-center">
                <div className="max-w-3xl mx-auto">
                    <motion.div {...fade}>
                        <div className="text-5xl font-black text-blue-400 mb-4">Rs. 4.2 Cr</div>
                        <p className="text-xl text-white font-bold mb-3">"Generated in pipeline from a single WhatsApp campaign."</p>
                        <p className="text-slate-400 mb-10">PropTech developer, Mumbai — 3,000-unit project launch, March 2025</p>
                        <Link href="/auth/register">
                            <Button className="bg-blue-600 hover:bg-blue-500 text-white px-10 py-4 rounded-xl font-bold text-lg shadow-lg">Start Your Free Trial</Button>
                        </Link>
                    </motion.div>
                </div>
            </section>
        </LandingLayout>
    );
}
