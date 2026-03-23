import Link from 'next/link';
import { motion } from 'framer-motion';
import {
    CheckCircleIcon,
    BoltIcon,
    CpuChipIcon,
    ChartBarIcon,
    UsersIcon,
    ArrowTrendingUpIcon,
    FunnelIcon,
    ClockIcon,
    PhoneIcon,
    BellIcon,
    DocumentChartBarIcon,
    BuildingOfficeIcon,
} from '@heroicons/react/24/outline';
import { Button } from '../../components/ui/Button';
import LandingLayout from '../../components/layout/LandingLayout';

const fadeIn = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { duration: 0.6 } };

function Badge({ icon: Icon, label }) {
    return (
        <div className="inline-flex items-center space-x-2 font-bold mb-6 px-4 py-1.5 rounded-full text-sm border shadow-sm text-blue-700 bg-blue-50 border-blue-200">
            {Icon && <Icon className="h-4 w-4" />}
            <span>{label}</span>
        </div>
    );
}

function Checklist({ items }) {
    return (
        <ul className="space-y-3 mt-6">
            {items.map((item, i) => (
                <li key={i} className="flex items-start space-x-3 text-slate-800">
                    <CheckCircleIcon className="h-5 w-5 text-blue-500 flex-shrink-0 mt-0.5" />
                    <span className="font-medium">{item}</span>
                </li>
            ))}
        </ul>
    );
}

export default function LeadManagementSystem() {
    return (
        <LandingLayout>

            {/* ===== HERO ===== */}
            <section className="py-28 px-6 bg-white border-b border-slate-100">
                <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-20 items-center">
                    <motion.div {...fadeIn}>
                        <Badge icon={BoltIcon} label="Lead Management System" />
                        <h1 className="text-5xl lg:text-6xl font-black text-slate-900 leading-[1.05] mb-6 tracking-tight">
                            One pipeline.<br />
                            <span className="text-blue-600">Every deal closed.</span>
                        </h1>
                        <p className="text-lg text-slate-600 mb-10 leading-relaxed">
                            Capture, qualify, nurture, and convert leads in a single intelligent CRM. AI-powered scoring, automated follow-ups, and live pipeline analytics — built for high-velocity sales teams.
                        </p>
                        <div className="flex flex-wrap gap-4 mb-10">
                            <Link href="/auth/register">
                                <Button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-xl font-bold shadow-lg shadow-blue-600/20 text-lg transition-transform hover:-translate-y-1">
                                    Start for Free
                                </Button>
                            </Link>
                            <Button variant="outline" className="px-8 py-4 rounded-xl font-bold text-lg border-slate-200 hover:border-blue-500 hover:text-blue-700">
                                Book a Demo
                            </Button>
                        </div>
                        <div className="flex flex-wrap gap-6 text-sm font-medium text-slate-500">
                            <div className="flex items-center gap-2"><CheckCircleIcon className="h-4 w-4 text-blue-500" />No credit card required</div>
                            <div className="flex items-center gap-2"><CheckCircleIcon className="h-4 w-4 text-blue-500" />Free 14-Day Trial</div>
                            <div className="flex items-center gap-2"><CheckCircleIcon className="h-4 w-4 text-blue-500" />Setup in 10 minutes</div>
                        </div>
                    </motion.div>

                    {/* Pipeline Mockup */}
                    <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2 }} className="w-full max-w-md mx-auto lg:mx-0">
                        <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden">
                            <div className="bg-blue-600 px-6 py-4 flex items-center justify-between text-white">
                                <div className="font-black text-sm">Live Pipeline</div>
                                <div className="text-xs text-blue-200 font-medium">18 active deals</div>
                            </div>
                            <div className="p-5 space-y-3 bg-slate-50">
                                {[
                                    { name: "Priya Sharma", stage: "Qualified", score: 94, tag: "Hot", color: "bg-orange-500" },
                                    { name: "Arun Mehta", stage: "Proposal Sent", score: 78, tag: "Warm", color: "bg-blue-500" },
                                    { name: "Sneha Patel", stage: "Site Visit", score: 85, tag: "Hot", color: "bg-orange-500" },
                                    { name: "Rahul Gupta", stage: "New Lead", score: 42, tag: "Cold", color: "bg-slate-400" },
                                ].map((lead, i) => (
                                    <div key={i} className="bg-white rounded-2xl border border-slate-100 px-4 py-3 flex items-center justify-between shadow-sm hover:shadow-md transition-shadow">
                                        <div className="flex items-center gap-3">
                                            <div className="h-9 w-9 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center font-black text-xs shrink-0">
                                                {lead.name.split(' ').map(n => n[0]).join('')}
                                            </div>
                                            <div>
                                                <div className="font-bold text-slate-900 text-sm">{lead.name}</div>
                                                <div className="text-xs text-slate-500">{lead.stage}</div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className="text-xs font-black text-slate-700">{lead.score}</div>
                                            <div className={`h-2 w-2 rounded-full ${lead.color}`}></div>
                                            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${lead.tag === 'Hot' ? 'bg-orange-50 text-orange-600 border border-orange-200' : lead.tag === 'Warm' ? 'bg-blue-50 text-blue-600 border border-blue-200' : 'bg-slate-100 text-slate-500'}`}>{lead.tag}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="px-5 py-4 border-t border-slate-100 flex items-center justify-between bg-white">
                                <div className="text-xs text-slate-500 font-medium">AI Score updated 2 min ago</div>
                                <div className="text-xs font-bold text-blue-600">View All Leads →</div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* ===== STATS BAR ===== */}
            <section className="py-14 bg-blue-600">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center text-white">
                        {[
                            { value: "3x", label: "Faster Lead Response" },
                            { value: "42%", label: "Higher Conversion Rate" },
                            { value: "60%", label: "Reduction in Lead Drop-off" },
                            { value: "8 hrs", label: "Saved Per Rep Per Week" },
                        ].map((stat, i) => (
                            <div key={i}>
                                <div className="text-4xl font-black mb-1">{stat.value}</div>
                                <div className="text-sm font-medium text-blue-100">{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ===== FEATURE 1: AI LEAD SCORING ===== */}
            <section className="py-24 px-6 bg-slate-50">
                <div className="max-w-7xl mx-auto">
                    <div className="grid lg:grid-cols-5 gap-16 items-start">
                        <div className="lg:col-span-3">
                            <motion.div {...fadeIn}>
                                <Badge icon={CpuChipIcon} label="AI Lead Scoring" />
                                <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-5 leading-tight">
                                    Know exactly who<br />
                                    <span className="text-blue-600">will buy next.</span>
                                </h2>
                                <p className="text-slate-600 text-lg leading-relaxed mb-4">
                                    Not all leads are equal. RealNext's AI Lead Scoring engine continuously analyzes every lead across 50+ behavioral and CRM signals — time on site, WhatsApp engagement, property shortlists, response patterns, budget fit, and timeline readiness — to produce a real-time score from 0–100 for every contact.
                                </p>
                                <p className="text-slate-600 text-lg leading-relaxed mb-4">
                                    Reps no longer guess which leads to call first. The system surfaces the highest-intent prospects at the top automatically, so your team always works the hottest pipeline. Leads that go cold are flagged for re-engagement campaigns before they're lost.
                                </p>
                                <p className="text-slate-600 text-lg leading-relaxed mb-6">
                                    Scores update in real time as leads interact with your content, reply to messages, or advance through the funnel. Managers get a full-funnel view with AI-projected close probabilities and expected deal values for revenue forecasting.
                                </p>
                                <Checklist items={[
                                    "Real-time scoring across 50+ behavioral and CRM signals",
                                    "Automatic hot/warm/cold classification for every lead",
                                    "Predictive close probability and expected deal value",
                                    "Instant alerts when a cold lead re-engages or heats up",
                                    "Score decay — automatically deprioritize unresponsive leads",
                                    "Manager dashboard with full-funnel AI revenue forecasting",
                                ]} />
                            </motion.div>
                        </div>

                        <div className="lg:col-span-2 lg:sticky lg:top-28 space-y-5">
                            <motion.div {...fadeIn} className="bg-white p-7 rounded-3xl shadow-xl border border-blue-100">
                                <div className="flex items-center gap-4 mb-6">
                                    <div className="h-12 w-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 border border-blue-100"><CpuChipIcon className="h-6 w-6" /></div>
                                    <div>
                                        <div className="font-black text-slate-900">AI Score Engine</div>
                                        <div className="text-sm text-blue-600 font-bold flex items-center gap-1.5"><span className="h-2 w-2 bg-blue-500 rounded-full inline-block"></span>Live · Scoring 142 leads</div>
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    {[
                                        { name: "Priya S.", score: 94, tag: "Hot", bar: "94%", color: "bg-orange-500" },
                                        { name: "Sneha P.", score: 85, tag: "Hot", bar: "85%", color: "bg-orange-400" },
                                        { name: "Arun M.", score: 78, tag: "Warm", bar: "78%", color: "bg-blue-500" },
                                        { name: "Rahul G.", score: 42, tag: "Cold", bar: "42%", color: "bg-slate-300" },
                                    ].map((lead, i) => (
                                        <div key={i} className="flex items-center gap-3">
                                            <div className="h-8 w-8 bg-blue-50 text-blue-700 rounded-full flex items-center justify-center font-black text-xs shrink-0">{lead.name[0]}</div>
                                            <div className="flex-1">
                                                <div className="flex justify-between text-xs font-medium mb-1">
                                                    <span className="text-slate-700">{lead.name}</span>
                                                    <span className="font-black text-slate-900">{lead.score}</span>
                                                </div>
                                                <div className="h-2 bg-slate-100 rounded-full">
                                                    <div className={`h-full ${lead.color} rounded-full`} style={{ width: lead.bar }}></div>
                                                </div>
                                            </div>
                                            <span className={`text-xs font-bold px-2 py-0.5 rounded-full shrink-0 ${lead.tag === 'Hot' ? 'bg-orange-50 text-orange-600 border border-orange-200' : lead.tag === 'Warm' ? 'bg-blue-50 text-blue-600 border border-blue-200' : 'bg-slate-100 text-slate-500'}`}>{lead.tag}</span>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                            <motion.div {...fadeIn} className="bg-blue-600 p-7 rounded-2xl text-white">
                                <div className="text-5xl font-black mb-2">42%</div>
                                <div className="text-blue-100 font-medium text-sm leading-relaxed">higher conversion rate after enabling AI scoring</div>
                                <div className="text-blue-200 text-xs mt-3">Average across RealNext Real Estate customers</div>
                            </motion.div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ===== FEATURE 2: SMART PIPELINE ===== */}
            <section className="py-24 px-6 bg-white">
                <div className="max-w-7xl mx-auto">
                    <div className="grid lg:grid-cols-5 gap-16 items-start">
                        <div className="lg:col-span-2 lg:sticky lg:top-28 space-y-5 order-2 lg:order-1">
                            <motion.div {...fadeIn} className="bg-slate-50 rounded-3xl p-7 border border-slate-200">
                                <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-5">Pipeline Stages</div>
                                <div className="space-y-3">
                                    {[
                                        { stage: "New Inquiry", count: 48, color: "bg-slate-200 text-slate-700" },
                                        { stage: "AI Qualified", count: 31, color: "bg-blue-100 text-blue-700" },
                                        { stage: "Site Visit Booked", count: 14, color: "bg-blue-200 text-blue-800" },
                                        { stage: "Proposal Sent", count: 9, color: "bg-orange-100 text-orange-700" },
                                        { stage: "Closed Won", count: 5, color: "bg-green-100 text-green-700" },
                                    ].map((s, i) => (
                                        <div key={i} className={`flex items-center justify-between px-4 py-3 rounded-xl border font-medium text-sm ${s.color} border-transparent`}>
                                            <span>{s.stage}</span>
                                            <span className="font-black">{s.count}</span>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                            <motion.div {...fadeIn} className="grid grid-cols-3 gap-3">
                                {[{ v: "₹18Cr", l: "Pipeline Value" }, { v: "22d", l: "Avg Close Time" }, { v: "31%", l: "Win Rate" }].map((s, i) => (
                                    <div key={i} className="bg-slate-50 border border-slate-100 p-4 rounded-2xl text-center">
                                        <div className="text-xl font-black text-slate-900">{s.v}</div>
                                        <div className="text-xs font-medium text-slate-500 mt-1">{s.l}</div>
                                    </div>
                                ))}
                            </motion.div>
                        </div>

                        <div className="lg:col-span-3 order-1 lg:order-2">
                            <motion.div {...fadeIn}>
                                <Badge icon={FunnelIcon} label="Smart Pipeline Management" />
                                <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-5 leading-tight">
                                    Your entire funnel.<br />
                                    <span className="text-blue-600">In one intelligent view.</span>
                                </h2>
                                <p className="text-slate-600 text-lg leading-relaxed mb-4">
                                    RealNext's pipeline is not just a Kanban board — it's an intelligent, live sales command center. Every lead is automatically placed at the right stage based on their behavior. Stage transitions trigger automated action sequences: send a follow-up message, book a site visit, assign to a senior rep, or escalate with a manager alert.
                                </p>
                                <p className="text-slate-600 text-lg leading-relaxed mb-4">
                                    Managers get a real-time, bird's-eye view of every deal in the funnel — value at each stage, average time to progress, conversion rates between stages, and individual rep performance. No spreadsheet, no manual updates, no guessing.
                                </p>
                                <p className="text-slate-600 text-lg leading-relaxed mb-6">
                                    Stale deals are automatically flagged and surfaced for manager review. AI-recommended next best actions are shown per lead so reps always know exactly what to do — not what they feel like doing.
                                </p>
                                <Checklist items={[
                                    "Auto-advance leads through stages based on behavior triggers",
                                    "Stage-based automation: messages, tasks, alerts, assignments",
                                    "Real-time pipeline value and conversion rate per stage",
                                    "AI-recommended next best action for every lead",
                                    "Stale deal alerts with auto-re-engagement suggestions",
                                    "Drag-and-drop stage management with bulk actions",
                                ]} />
                            </motion.div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ===== FEATURE 3: AUTOMATED FOLLOW-UPS ===== */}
            <section className="py-24 px-6 bg-slate-50">
                <div className="max-w-7xl mx-auto">
                    <div className="grid lg:grid-cols-5 gap-16 items-start">
                        <div className="lg:col-span-3">
                            <motion.div {...fadeIn}>
                                <Badge icon={BellIcon} label="Automated Follow-Ups" />
                                <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-5 leading-tight">
                                    Never let a warm lead<br />
                                    <span className="text-blue-600">go cold again.</span>
                                </h2>
                                <p className="text-slate-600 text-lg leading-relaxed mb-4">
                                    The biggest leak in any sales pipeline is inconsistent follow-up. Reps get busy, forget, or simply don't know when to reach out. RealNext solves this permanently with intelligent, behavior-triggered follow-up sequences that run automatically across WhatsApp, email, and SMS.
                                </p>
                                <p className="text-slate-600 text-lg leading-relaxed mb-4">
                                    Set up sequences once — and the system handles the rest. If a lead opens your property brochure but doesn't reply within 2 hours, trigger a WhatsApp follow-up automatically. If they book a site visit but don't show, reschedule with a single tap. Every touchpoint is logged, timed, and optimized.
                                </p>
                                <p className="text-slate-600 text-lg leading-relaxed mb-6">
                                    AI-predicted optimal follow-up timing means messages go out when each lead is most likely to respond — not when it's convenient for the rep. Conversion rates improve by up to 60% with consistent, AI-timed follow-up sequences.
                                </p>
                                <Checklist items={[
                                    "Behavior-triggered sequences across WhatsApp, email, and SMS",
                                    "AI-predicted optimal follow-up timing per lead",
                                    "Multi-step drip campaigns with smart exit conditions",
                                    "Auto-reschedule no-shows with one-click confirmation",
                                    "Full follow-up history logged against every CRM record",
                                    "Rep override — take manual control of any sequence anytime",
                                ]} />
                            </motion.div>
                        </div>

                        <div className="lg:col-span-2 lg:sticky lg:top-28 space-y-5">
                            <motion.div {...fadeIn} className="bg-white p-7 rounded-3xl shadow-xl border border-blue-100">
                                <div className="font-black text-slate-900 mb-5 text-sm">Follow-up Sequence: Brochure Opened</div>
                                <div className="space-y-3">
                                    {[
                                        { time: "Immediate", action: "Send property detail message", done: true },
                                        { time: "+2 hrs", action: "WhatsApp: 'Did you get a chance to look?'", done: true },
                                        { time: "+1 day", action: "Send video walkthrough link", done: true },
                                        { time: "+3 days", action: "Offer site visit booking slot", done: false },
                                        { time: "+7 days", action: "Price drop alert if applicable", done: false },
                                    ].map((s, i) => (
                                        <div key={i} className={`flex items-center gap-3 p-3 rounded-xl border text-sm ${s.done ? 'bg-blue-50 border-blue-100' : 'bg-white border-slate-200'}`}>
                                            <div className={`h-5 w-5 rounded-full flex items-center justify-center shrink-0 ${s.done ? 'bg-blue-500' : 'bg-slate-200'}`}>
                                                {s.done && <CheckCircleIcon className="h-3 w-3 text-white" />}
                                            </div>
                                            <div>
                                                <span className={`font-bold text-xs ${s.done ? 'text-blue-600' : 'text-slate-400'}`}>{s.time}</span>
                                                <p className={`font-medium ${s.done ? 'text-slate-800' : 'text-slate-500'}`}>{s.action}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                            <motion.div {...fadeIn} className="bg-blue-600 p-7 rounded-2xl text-white">
                                <div className="text-5xl font-black mb-2">60%</div>
                                <div className="text-blue-100 font-medium text-sm leading-relaxed">improvement in pipeline conversion with automated sequences</div>
                                <div className="text-blue-200 text-xs mt-3">vs. manual follow-up by the same team</div>
                            </motion.div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ===== FEATURE 4: ANALYTICS & REPORTING ===== */}
            <section className="py-24 px-6 bg-white">
                <div className="max-w-7xl mx-auto">
                    <div className="grid lg:grid-cols-5 gap-16 items-start">
                        <div className="lg:col-span-2 lg:sticky lg:top-28 space-y-5 order-2 lg:order-1">
                            <motion.div {...fadeIn} className="bg-slate-50 rounded-3xl p-7 border border-slate-200">
                                <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-5">Team Performance · This Month</div>
                                <div className="space-y-4">
                                    {[
                                        { rep: "Anjali R.", closed: 6, value: "₹2.4Cr", pct: "90%" },
                                        { rep: "Vikram S.", closed: 5, value: "₹1.9Cr", pct: "75%" },
                                        { rep: "Meera K.", closed: 4, value: "₹1.6Cr", pct: "60%" },
                                        { rep: "Rohit J.", closed: 3, value: "₹1.1Cr", pct: "45%" },
                                    ].map((rep, i) => (
                                        <div key={i}>
                                            <div className="flex justify-between items-center text-sm mb-1.5">
                                                <span className="font-bold text-slate-800">{rep.rep}</span>
                                                <span className="font-black text-slate-900">{rep.closed} deals · {rep.value}</span>
                                            </div>
                                            <div className="h-2 bg-slate-100 rounded-full">
                                                <div className="h-full bg-blue-500 rounded-full" style={{ width: rep.pct }}></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                            <motion.div {...fadeIn} className="bg-blue-600 p-7 rounded-2xl text-white">
                                <div className="text-5xl font-black mb-2">₹7Cr</div>
                                <div className="text-blue-100 font-medium text-sm leading-relaxed">revenue closed this month across 4 reps</div>
                                <div className="text-blue-200 text-xs mt-3">All tracked automatically — zero manual reporting</div>
                            </motion.div>
                        </div>

                        <div className="lg:col-span-3 order-1 lg:order-2">
                            <motion.div {...fadeIn}>
                                <Badge icon={DocumentChartBarIcon} label="Analytics & Reporting" />
                                <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-5 leading-tight">
                                    Stop asking for updates.<br />
                                    <span className="text-blue-600">See everything live.</span>
                                </h2>
                                <p className="text-slate-600 text-lg leading-relaxed mb-4">
                                    RealNext's analytics layer gives sales managers complete, real-time visibility into the health of the entire pipeline — without chasing reps for status updates. Every call, message, visit, and deal stage change is captured automatically and surfaced in role-based dashboards.
                                </p>
                                <p className="text-slate-600 text-lg leading-relaxed mb-4">
                                    Drill into individual rep performance: calls made, conversion rates, average deal value, response time, and stage-by-stage funnel efficiency. Compare performance across your team, identify coaching opportunities, and reward top performers with objective, data-backed insights.
                                </p>
                                <p className="text-slate-600 text-lg leading-relaxed mb-6">
                                    Revenue forecasting is automatic — AI projects monthly and quarterly closed revenue based on current pipeline health, historical win rates, and deal velocity. No more end-of-month surprises.
                                </p>
                                <Checklist items={[
                                    "Live pipeline health dashboard for managers",
                                    "Per-rep performance: calls, conversions, deal value, response time",
                                    "Stage-by-stage funnel drop-off analysis",
                                    "AI revenue forecasting — monthly and quarterly projections",
                                    "Automated daily, weekly, and monthly pipeline reports",
                                    "Export any view to PDF, Excel, or Google Sheets instantly",
                                ]} />
                            </motion.div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ===== FEATURES GRID ===== */}
            <section className="py-24 px-6 bg-slate-50">
                <div className="max-w-7xl mx-auto">
                    <motion.div {...fadeIn} className="text-center mb-16">
                        <h2 className="text-4xl font-black text-slate-900 mb-4">Everything your team needs to close.</h2>
                        <p className="text-slate-500 max-w-2xl mx-auto text-lg">A complete LMS toolkit built for high-performance real estate and B2B sales teams.</p>
                    </motion.div>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[
                            { icon: PhoneIcon, title: "Call Logging & Recording", desc: "Every call is automatically logged against the lead's CRM record. Listen back to recordings, add notes, and flag calls for manager review — all in one place." },
                            { icon: UsersIcon, title: "Team Collaboration Inbox", desc: "Shared inbox for all lead conversations. @mention teammates, add private notes, reassign leads in bulk, and keep the entire team on the same page." },
                            { icon: BuildingOfficeIcon, title: "Multi-Project Support", desc: "Manage leads across multiple properties, projects, or business units from a single unified dashboard — with project-level filtering and reporting." },
                            { icon: ClockIcon, title: "Activity Timeline", desc: "See every interaction — calls, WhatsApp messages, emails, visits, notes — in one chronological timeline per lead. Full context, always." },
                            { icon: ArrowTrendingUpIcon, title: "Lead Source Attribution", desc: "Know exactly which ads, campaigns, and channels are generating your highest-value leads. Optimize your marketing spend with closed-loop revenue attribution." },
                            { icon: ChartBarIcon, title: "Custom Reports & Dashboards", desc: "Build any report you need with a drag-and-drop report builder. Schedule automated delivery to your team's inbox — daily, weekly, or monthly." },
                        ].map((f, i) => (
                            <motion.div key={i} {...fadeIn} transition={{ duration: 0.5, delay: i * 0.05 }} className="bg-white p-8 rounded-2xl border border-slate-100 hover:shadow-xl hover:border-blue-100 transition-all group">
                                <div className="h-12 w-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-5 border border-blue-100 group-hover:bg-blue-600 group-hover:text-white transition-all">
                                    <f.icon className="h-6 w-6" />
                                </div>
                                <h3 className="text-lg font-bold text-slate-900 mb-2">{f.title}</h3>
                                <p className="text-slate-600 leading-relaxed text-sm">{f.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ===== HOW IT WORKS ===== */}
            <section className="py-24 px-6 bg-white">
                <div className="max-w-5xl mx-auto">
                    <motion.div {...fadeIn} className="text-center mb-16">
                        <h2 className="text-4xl font-black text-slate-900 mb-4">Live in under 10 minutes.</h2>
                        <p className="text-slate-500 max-w-xl mx-auto">No IT team needed. Import your existing leads and start closing from day one.</p>
                    </motion.div>
                    <div className="grid md:grid-cols-4 gap-8">
                        {[
                            { step: "01", title: "Import your leads", desc: "Upload via CSV or connect your existing CRM, Facebook Ads, or website forms. All leads auto-enriched instantly." },
                            { step: "02", title: "Set up your pipeline", desc: "Configure your deal stages to match your exact sales process. Done in minutes with our guided setup." },
                            { step: "03", title: "Enable AI scoring", desc: "Turn on the AI scoring engine — it immediately begins ranking leads and surfacing your hottest opportunities." },
                            { step: "04", title: "Close more deals", desc: "Follow the AI-recommended actions, let automations handle follow-ups, and watch your conversion rates climb." },
                        ].map((step, i) => (
                            <motion.div key={i} {...fadeIn} transition={{ delay: i * 0.1 }} className="text-center">
                                <div className="h-14 w-14 bg-blue-50 border-2 border-blue-200 text-blue-700 font-black text-lg rounded-2xl flex items-center justify-center mx-auto mb-4">{step.step}</div>
                                <h3 className="font-bold text-slate-900 mb-2">{step.title}</h3>
                                <p className="text-slate-500 text-sm leading-relaxed">{step.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

        </LandingLayout>
    );
}
