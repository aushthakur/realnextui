import Link from 'next/link';
import { motion } from 'framer-motion';
import {
    CheckCircleIcon,
    CpuChipIcon,
    SparklesIcon,
    ChartBarIcon,
    BoltIcon,
    ArrowTrendingUpIcon,
    ShieldCheckIcon,
    ClockIcon,
    BeakerIcon,
    AdjustmentsHorizontalIcon,
    EyeIcon,
    LightBulbIcon,
} from '@heroicons/react/24/outline';
import { Button } from '../../components/ui/Button';
import LandingLayout from '../../components/layout/LandingLayout';

const fadeIn = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { duration: 0.6 } };

function Badge({ icon: Icon, label }) {
    return (
        <div className="inline-flex items-center space-x-2 font-bold mb-6 px-4 py-1.5 rounded-full text-sm border shadow-sm text-indigo-700 bg-indigo-50 border-indigo-200">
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
                    <CheckCircleIcon className="h-5 w-5 text-indigo-500 flex-shrink-0 mt-0.5" />
                    <span className="font-medium">{item}</span>
                </li>
            ))}
        </ul>
    );
}

const leads = [
    { name: "Priya S.", score: 94, delta: "+12", tag: "Hot", signals: ["Opened brochure 3x", "Replied in <2min", "Budget confirmed"] },
    { name: "Arun M.", score: 78, delta: "+5", tag: "Warm", signals: ["Site visit booked", "Budget range fits", "Timeline: 3 months"] },
    { name: "Sneha P.", score: 62, delta: "-3", tag: "Warm", signals: ["Viewed 2 listings", "No WhatsApp reply", "Price sensitive"] },
    { name: "Rahul G.", score: 31, delta: "-8", tag: "Cold", signals: ["No recent activity", "Budget unclear", "No response 7+ days"] },
];

export default function AILeadScoring() {
    return (
        <LandingLayout>

            {/* ===== HERO ===== */}
            <section className="py-28 px-6 bg-white border-b border-slate-100">
                <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-20 items-center">
                    <motion.div {...fadeIn}>
                        <Badge icon={CpuChipIcon} label="AI Lead Scoring" />
                        <h1 className="text-5xl lg:text-6xl font-black text-slate-900 leading-[1.05] mb-6 tracking-tight">
                            Stop guessing.<br />
                            <span className="text-indigo-600">Start knowing.</span>
                        </h1>
                        <p className="text-lg text-slate-600 mb-10 leading-relaxed">
                            RealNext's AI engine scores every lead from 0–100 in real time — analyzing behavior, engagement, budget signals, and pipeline history — so your team always knows exactly who to call next.
                        </p>
                        <div className="flex flex-wrap gap-4 mb-10">
                            <Link href="/auth/register">
                                <Button className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-xl font-bold shadow-lg shadow-indigo-600/20 text-lg transition-transform hover:-translate-y-1">
                                    Start for Free
                                </Button>
                            </Link>
                            <Button variant="outline" className="px-8 py-4 rounded-xl font-bold text-lg border-slate-200 hover:border-indigo-500 hover:text-indigo-700">
                                Book a Demo
                            </Button>
                        </div>
                        <div className="flex flex-wrap gap-6 text-sm font-medium text-slate-500">
                            <div className="flex items-center gap-2"><CheckCircleIcon className="h-4 w-4 text-indigo-500" />No credit card required</div>
                            <div className="flex items-center gap-2"><CheckCircleIcon className="h-4 w-4 text-indigo-500" />Works with your existing CRM</div>
                            <div className="flex items-center gap-2"><CheckCircleIcon className="h-4 w-4 text-indigo-500" />Live in 10 minutes</div>
                        </div>
                    </motion.div>

                    {/* Score Card Mockup */}
                    <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2 }} className="w-full max-w-md mx-auto lg:mx-0">
                        <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden">
                            <div className="bg-indigo-600 px-6 py-4 flex items-center justify-between text-white">
                                <div className="font-black text-sm">AI Score · Live Rankings</div>
                                <div className="text-xs text-indigo-200 font-medium">Updated 30s ago</div>
                            </div>
                            <div className="p-5 space-y-3 bg-slate-50">
                                {leads.map((lead, i) => (
                                    <div key={i} className="bg-white rounded-2xl border border-slate-100 px-4 py-3 shadow-sm hover:shadow-md transition-shadow">
                                        <div className="flex items-center justify-between mb-2">
                                            <div className="flex items-center gap-3">
                                                <div className="h-8 w-8 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center font-black text-xs shrink-0">{lead.name[0]}</div>
                                                <div>
                                                    <div className="font-bold text-slate-900 text-sm">{lead.name}</div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className="font-black text-lg text-slate-900">{lead.score}</span>
                                                <span className={`text-xs font-bold ${lead.delta.startsWith('+') ? 'text-green-600' : 'text-red-500'}`}>{lead.delta}</span>
                                                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${lead.tag === 'Hot' ? 'bg-orange-50 text-orange-600 border border-orange-200' : lead.tag === 'Warm' ? 'bg-indigo-50 text-indigo-600 border border-indigo-200' : 'bg-slate-100 text-slate-500'}`}>{lead.tag}</span>
                                            </div>
                                        </div>
                                        <div className="flex flex-wrap gap-1.5">
                                            {lead.signals.map((s, j) => (
                                                <span key={j} className="text-xs text-slate-500 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded-full">{s}</span>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* ===== STATS BAR ===== */}
            <section className="py-14 bg-indigo-600">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center text-white">
                        {[
                            { value: "50+", label: "Behavioral Signals Analyzed" },
                            { value: "42%", label: "Higher Conversion Rate" },
                            { value: "68%", label: "Leads Qualified Without Human" },
                            { value: "Real-time", label: "Score Updates on Every Action" },
                        ].map((stat, i) => (
                            <div key={i}>
                                <div className="text-4xl font-black mb-1">{stat.value}</div>
                                <div className="text-sm font-medium text-indigo-100">{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ===== FEATURE 1: HOW SCORING WORKS ===== */}
            <section className="py-24 px-6 bg-slate-50">
                <div className="max-w-7xl mx-auto">
                    <div className="grid lg:grid-cols-5 gap-16 items-start">
                        <div className="lg:col-span-3">
                            <motion.div {...fadeIn}>
                                <Badge icon={BeakerIcon} label="How the Score is Built" />
                                <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-5 leading-tight">
                                    50+ signals.<br />
                                    <span className="text-indigo-600">One definitive score.</span>
                                </h2>
                                <p className="text-slate-600 text-lg leading-relaxed mb-4">
                                    Most CRMs give you a score based on simple demographic rules — job title, company size, location. RealNext goes far deeper. Our AI scoring engine processes over 50 real behavioral and contextual signals to produce a score that actually predicts buying intent with precision.
                                </p>
                                <p className="text-slate-600 text-lg leading-relaxed mb-4">
                                    Signals include WhatsApp message response time and frequency, brochure open counts, property shortlist behavior, site visit completion, budget confirmation, timeline indicators from conversations, ad source quality, and historical patterns from similar closed deals in your industry.
                                </p>
                                <p className="text-slate-600 text-lg leading-relaxed mb-6">
                                    The model is pre-trained on millions of real sales interactions and then fine-tuned to your specific business using your own pipeline history. The longer you use it, the smarter it gets — continuously recalibrating as it learns what converts in your specific market.
                                </p>
                                <Checklist items={[
                                    "WhatsApp engagement: reply speed, open rates, message volume",
                                    "Behavioral signals: brochure opens, catalog views, site visits",
                                    "CRM data: budget fit, timeline, location preference, decision stage",
                                    "Conversation AI signals: detected intent, objections, urgency cues",
                                    "Historical pattern matching against your own closed deals",
                                    "Continuous model fine-tuning based on your outcomes",
                                ]} />
                            </motion.div>
                        </div>

                        <div className="lg:col-span-2 lg:sticky lg:top-28 space-y-4">
                            <motion.div {...fadeIn} className="bg-white p-7 rounded-3xl shadow-xl border border-indigo-100">
                                <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-5">Signal Breakdown — Priya S. (Score: 94)</div>
                                <div className="space-y-3">
                                    {[
                                        { label: "WhatsApp Engagement", score: 98, color: "bg-indigo-500" },
                                        { label: "Budget Fit", score: 95, color: "bg-indigo-400" },
                                        { label: "Timeline Readiness", score: 90, color: "bg-indigo-500" },
                                        { label: "Behavioral Intent", score: 88, color: "bg-indigo-400" },
                                        { label: "Source Quality", score: 82, color: "bg-indigo-300" },
                                    ].map((sig, i) => (
                                        <div key={i}>
                                            <div className="flex justify-between text-sm font-medium mb-1.5">
                                                <span className="text-slate-600">{sig.label}</span>
                                                <span className="font-black text-slate-900">{sig.score}</span>
                                            </div>
                                            <div className="h-2 bg-slate-100 rounded-full">
                                                <div className={`h-full ${sig.color} rounded-full`} style={{ width: `${sig.score}%` }}></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                            <motion.div {...fadeIn} className="bg-indigo-600 p-7 rounded-2xl text-white">
                                <div className="text-5xl font-black mb-2">94</div>
                                <div className="text-indigo-100 font-medium text-sm">Composite AI Score — 5 weighted signal categories</div>
                                <div className="text-indigo-200 text-xs mt-3">Recalculates on every new interaction automatically</div>
                            </motion.div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ===== FEATURE 2: REAL-TIME PRIORITIZATION ===== */}
            <section className="py-24 px-6 bg-white">
                <div className="max-w-7xl mx-auto">
                    <div className="grid lg:grid-cols-5 gap-16 items-start">
                        <div className="lg:col-span-2 lg:sticky lg:top-28 space-y-5 order-2 lg:order-1">
                            <motion.div {...fadeIn} className="bg-slate-50 rounded-3xl p-7 border border-slate-200">
                                <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-5">Rep Priority Queue · Right Now</div>
                                <div className="space-y-3">
                                    {[
                                        { rank: "1", name: "Priya S.", action: "Call now — high intent signal", urgent: true },
                                        { rank: "2", name: "Sneha P.", action: "Send brochure update", urgent: true },
                                        { rank: "3", name: "Arun M.", action: "Confirm site visit for tomorrow", urgent: false },
                                        { rank: "4", name: "Kavita R.", action: "Re-engage with price drop", urgent: false },
                                    ].map((item, i) => (
                                        <div key={i} className={`flex items-center gap-3 p-3 rounded-xl border text-sm ${item.urgent ? 'bg-indigo-50 border-indigo-200' : 'bg-white border-slate-200'}`}>
                                            <div className={`h-7 w-7 rounded-xl flex items-center justify-center font-black text-xs shrink-0 ${item.urgent ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'}`}>{item.rank}</div>
                                            <div>
                                                <div className={`font-bold text-sm ${item.urgent ? 'text-indigo-900' : 'text-slate-800'}`}>{item.name}</div>
                                                <div className={`text-xs ${item.urgent ? 'text-indigo-600' : 'text-slate-500'}`}>{item.action}</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                            <motion.div {...fadeIn} className="bg-indigo-600 p-7 rounded-2xl text-white">
                                <div className="text-5xl font-black mb-2">3x</div>
                                <div className="text-indigo-100 font-medium text-sm leading-relaxed">faster lead response when reps follow the AI priority queue</div>
                                <div className="text-indigo-200 text-xs mt-3">vs. reps working their own unstructured lists</div>
                            </motion.div>
                        </div>

                        <div className="lg:col-span-3 order-1 lg:order-2">
                            <motion.div {...fadeIn}>
                                <Badge icon={BoltIcon} label="Real-Time Prioritization" />
                                <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-5 leading-tight">
                                    Your rep's to-do list.<br />
                                    <span className="text-indigo-600">Ranked by AI.</span>
                                </h2>
                                <p className="text-slate-600 text-lg leading-relaxed mb-4">
                                    Left to their own devices, reps call the leads they feel most comfortable with — not the leads most likely to close. This is one of the biggest hidden revenue leaks in sales. RealNext replaces gut feel with a real-time, AI-ranked priority queue that tells every rep, at every moment, exactly who to contact and what action to take.
                                </p>
                                <p className="text-slate-600 text-lg leading-relaxed mb-4">
                                    The queue updates dynamically throughout the day. When a lead opens a brochure, replies to a message, or books a visit, they're immediately re-ranked in the queue. Reps get instant push notifications for high-priority signals so no hot moment is ever missed.
                                </p>
                                <p className="text-slate-600 text-lg leading-relaxed mb-6">
                                    Each queue item comes with a recommended action — call, send template, re-engage, escalate. Reps execute with one tap, keeping the pipeline moving at maximum velocity with minimum friction.
                                </p>
                                <Checklist items={[
                                    "Dynamic priority queue updated in real time as signals change",
                                    "Instant push alerts when a lead exhibits high-intent behavior",
                                    "Recommended next action displayed per lead in the queue",
                                    "One-tap execution: call, message, or escalate directly from the queue",
                                    "Manager view: see all reps' queues and execution rates",
                                    "Queue compliance tracking: measure if reps follow AI recommendations",
                                ]} />
                            </motion.div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ===== FEATURE 3: PREDICTIVE FORECASTING ===== */}
            <section className="py-24 px-6 bg-slate-50">
                <div className="max-w-7xl mx-auto">
                    <div className="grid lg:grid-cols-5 gap-16 items-start">
                        <div className="lg:col-span-3">
                            <motion.div {...fadeIn}>
                                <Badge icon={ArrowTrendingUpIcon} label="Predictive Revenue Forecasting" />
                                <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-5 leading-tight">
                                    Know your revenue<br />
                                    <span className="text-indigo-600">before the month ends.</span>
                                </h2>
                                <p className="text-slate-600 text-lg leading-relaxed mb-4">
                                    Revenue forecasting in most teams is either a guessing game or a laborious manual exercise. Managers chase reps for commit numbers, merge spreadsheets, and still end up with forecasts that are wrong by 30–40%. RealNext eliminates this entirely with AI-generated revenue projections built directly from live pipeline data.
                                </p>
                                <p className="text-slate-600 text-lg leading-relaxed mb-4">
                                    The forecasting engine applies historical win rates, score-weighted close probabilities, and current deal velocity to calculate expected revenue for the current period — updated daily, not monthly. Scenarios are displayed: best case, base case, and worst case, with confidence intervals.
                                </p>
                                <p className="text-slate-600 text-lg leading-relaxed mb-6">
                                    Drill down to see which specific deals are driving or threatening the forecast, which reps are tracking to quota, and where intervention is needed. Act early — not after the quarter is over.
                                </p>
                                <Checklist items={[
                                    "AI-projected revenue: best, base, and worst case scenarios",
                                    "Deal-level close probability weighted by current AI score",
                                    "Rep-level quota tracking with early warning indicators",
                                    "Forecast accuracy improves continuously from your own close data",
                                    "Weekly forecast vs. actual comparison reports",
                                    "One-click export to PDF for leadership reviews",
                                ]} />
                            </motion.div>
                        </div>

                        <div className="lg:col-span-2 lg:sticky lg:top-28 space-y-5">
                            <motion.div {...fadeIn} className="bg-white p-7 rounded-3xl shadow-xl border border-indigo-100">
                                <div className="font-black text-slate-900 mb-1 text-sm">Revenue Forecast · March 2026</div>
                                <div className="text-xs text-slate-500 mb-6">Based on 18 active deals · 142 scored leads</div>
                                <div className="space-y-5">
                                    {[
                                        { label: "Best Case", value: "₹9.4 Cr", pct: "92%", color: "bg-green-500" },
                                        { label: "Base Case", value: "₹7.1 Cr", pct: "70%", color: "bg-indigo-500" },
                                        { label: "Worst Case", value: "₹4.8 Cr", pct: "47%", color: "bg-slate-300" },
                                    ].map((s, i) => (
                                        <div key={i}>
                                            <div className="flex justify-between text-sm font-medium mb-1.5">
                                                <span className="text-slate-600">{s.label}</span>
                                                <span className="font-black text-slate-900">{s.value}</span>
                                            </div>
                                            <div className="h-2.5 bg-slate-100 rounded-full">
                                                <div className={`h-full ${s.color} rounded-full`} style={{ width: s.pct }}></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <div className="mt-6 pt-5 border-t border-slate-100 text-xs text-slate-500 font-medium text-center">
                                    Forecast accuracy last month: <span className="text-indigo-600 font-black">94.2%</span>
                                </div>
                            </motion.div>
                            <motion.div {...fadeIn} className="bg-indigo-600 p-7 rounded-2xl text-white">
                                <div className="text-5xl font-black mb-2">94%</div>
                                <div className="text-indigo-100 text-sm font-medium leading-relaxed">forecast accuracy vs. actual closed revenue last month</div>
                                <div className="text-indigo-200 text-xs mt-3">vs. industry average of ~60% for manual forecasting</div>
                            </motion.div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ===== FEATURE 4: SMART ALERTS ===== */}
            <section className="py-24 px-6 bg-white">
                <div className="max-w-7xl mx-auto">
                    <div className="grid lg:grid-cols-5 gap-16 items-start">
                        <div className="lg:col-span-2 lg:sticky lg:top-28 space-y-4 order-2 lg:order-1">
                            <motion.div {...fadeIn} className="bg-slate-50 rounded-3xl p-7 border border-slate-200">
                                <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-5">Live Alerts · Last Hour</div>
                                <div className="space-y-3">
                                    {[
                                        { label: "Hot", title: "Score jumped to 94", desc: "Priya S. opened brochure 3 times in 20 min", urgent: true },
                                        { label: "Drop", title: "Score dropped to 31", desc: "Rahul G. — 7 days no response", urgent: false },
                                        { label: "Active", title: "Re-engagement detected", desc: "Meera K. viewed property listing again", urgent: true },
                                        { label: "Done", title: "Deal moved to Proposal", desc: "Arun M. confirmed site visit attendance", urgent: false },
                                    ].map((alert, i) => (
                                        <div key={i} className={`p-3.5 rounded-xl border text-sm ${alert.urgent ? 'bg-indigo-50 border-indigo-200' : 'bg-white border-slate-100'}`}>
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className={`text-xs font-black px-2 py-0.5 rounded-full ${alert.urgent ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'}`}>{alert.label}</span>
                                                <span className={`font-bold ${alert.urgent ? 'text-indigo-900' : 'text-slate-800'}`}>{alert.title}</span>
                                            </div>
                                            <p className={`text-xs leading-relaxed ${alert.urgent ? 'text-indigo-600' : 'text-slate-500'}`}>{alert.desc}</p>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                        </div>

                        <div className="lg:col-span-3 order-1 lg:order-2">
                            <motion.div {...fadeIn}>
                                <Badge icon={EyeIcon} label="Smart Signal Alerts" />
                                <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-5 leading-tight">
                                    Act on the right signal.<br />
                                    <span className="text-indigo-600">At the perfect moment.</span>
                                </h2>
                                <p className="text-slate-600 text-lg leading-relaxed mb-4">
                                    The most expensive moment in sales is the one you miss. A lead revisiting your listing at 9 PM, opening your brochure three times in 20 minutes, or responding to a WhatsApp message after two weeks of silence — these are high-intent buying signals that demand an immediate response. Without AI, they go unnoticed.
                                </p>
                                <p className="text-slate-600 text-lg leading-relaxed mb-4">
                                    RealNext's Smart Alert system monitors every lead signal in real time and pushes instant notifications to the right rep the moment a high-intent behavior is detected. No polling dashboards, no manual checking — just proactive alerts when action is required.
                                </p>
                                <p className="text-slate-600 text-lg leading-relaxed mb-6">
                                    Alerts are intelligent, not noisy. The system learns which signals in your pipeline are truly predictive of conversion and filters out the noise. Reps get fewer, more meaningful alerts — and act on them faster as a result.
                                </p>
                                <Checklist items={[
                                    "Instant push alert on high-intent signals: opens, replies, revisits",
                                    "Score-change alerts: notify rep when lead heats up or goes cold",
                                    "Stale deal alerts: flag leads with no activity for manager review",
                                    "Re-engagement detection: alert when a cold lead becomes active",
                                    "Custom alert rules: set your own trigger thresholds per signal",
                                    "Alert history log: see every signal event per lead over time",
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
                        <h2 className="text-4xl font-black text-slate-900 mb-4">The complete scoring intelligence layer.</h2>
                        <p className="text-slate-500 max-w-2xl mx-auto text-lg">Everything your team needs to prioritize, predict, and close — powered by AI.</p>
                    </motion.div>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[
                            { icon: AdjustmentsHorizontalIcon, title: "Custom Scoring Rules", desc: "Override or augment the AI with your own business rules. Weight specific signals higher, exclude certain lead types, and tailor the model to your exact qualification criteria." },
                            { icon: ShieldCheckIcon, title: "Score Explainability", desc: "Every score comes with a full breakdown of contributing signals and their weights. Reps always understand why a lead scored high or low — no black box." },
                            { icon: LightBulbIcon, title: "Next Best Action AI", desc: "Beyond the score, the AI recommends the single highest-impact next action for every lead: call, message, send brochure, offer discount, escalate to manager." },
                            { icon: ChartBarIcon, title: "Cohort Analysis", desc: "Compare how different lead sources, property types, or campaigns perform over time. Identify your highest-converting lead segments and double down on what works." },
                            { icon: ClockIcon, title: "Score History Timeline", desc: "View the complete scoring history for any lead — how their score changed, what caused each movement, and which interactions had the most impact." },
                            { icon: SparklesIcon, title: "Model Accuracy Reports", desc: "Track how accurately the AI predicted which leads closed. Monthly model performance reports help you validate and continuously improve scoring outcomes." },
                        ].map((f, i) => (
                            <motion.div key={i} {...fadeIn} transition={{ duration: 0.5, delay: i * 0.05 }} className="bg-white p-8 rounded-2xl border border-slate-100 hover:shadow-xl hover:border-indigo-100 transition-all group">
                                <div className="h-12 w-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mb-5 border border-indigo-100 group-hover:bg-indigo-600 group-hover:text-white transition-all">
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
                        <h2 className="text-4xl font-black text-slate-900 mb-4">AI scoring, live in minutes.</h2>
                        <p className="text-slate-500 max-w-xl mx-auto">Connect your data, turn on the engine, and let AI rank your pipeline instantly.</p>
                    </motion.div>
                    <div className="grid md:grid-cols-4 gap-8">
                        {[
                            { step: "01", title: "Connect your data", desc: "Link your CRM, WhatsApp, and lead sources. Existing pipeline data is imported and scored instantly." },
                            { step: "02", title: "AI calibrates to you", desc: "The model analyzes your historical pipeline and closed deals to calibrate scoring to your business." },
                            { step: "03", title: "Scores go live", desc: "Every lead gets a score from 0–100. Your team's priority queue is built automatically from day one." },
                            { step: "04", title: "Close more, faster", desc: "Reps follow the queue, act on alerts, and convert at dramatically higher rates — tracked in real time." },
                        ].map((step, i) => (
                            <motion.div key={i} {...fadeIn} transition={{ delay: i * 0.1 }} className="text-center">
                                <div className="h-14 w-14 bg-indigo-50 border-2 border-indigo-200 text-indigo-700 font-black text-lg rounded-2xl flex items-center justify-center mx-auto mb-4">{step.step}</div>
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
