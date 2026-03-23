import Link from 'next/link';
import { motion } from 'framer-motion';
import {
    ChatBubbleLeftRightIcon,
    CheckCircleIcon,
    BoltIcon,
    CpuChipIcon,
    ChartBarIcon,
    MegaphoneIcon,
    UsersIcon,
    ShieldCheckIcon,
    ClockIcon,
    SparklesIcon,
    CodeBracketIcon,
} from '@heroicons/react/24/outline';
import { Button } from '../../components/ui/Button';
import LandingLayout from '../../components/layout/LandingLayout';

const fadeIn = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { duration: 0.6 } };

function Badge({ icon: Icon, label }) {
    return (
        <div className="inline-flex items-center space-x-2 font-bold mb-6 px-4 py-1.5 rounded-full text-sm border shadow-sm text-green-700 bg-green-50 border-green-200">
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
                    <CheckCircleIcon className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                    <span className="font-medium">{item}</span>
                </li>
            ))}
        </ul>
    );
}

export default function WhatsAppMarketing() {
    return (
        <LandingLayout>

            {/* ===== HERO ===== */}
            <section className="py-28 px-6 bg-white border-b border-slate-100">
                <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-20 items-center">
                    <motion.div {...fadeIn}>
                        <Badge icon={ChatBubbleLeftRightIcon} label="WhatsApp Marketing Suite" />
                        <h1 className="text-5xl lg:text-6xl font-black text-slate-900 leading-[1.05] mb-6 tracking-tight">
                            Turn every conversation<br />
                            into a <span className="text-green-600">closed deal.</span>
                        </h1>
                        <p className="text-lg text-slate-600 mb-10 leading-relaxed">
                            Harness the world's most powerful messaging channel — 98% open rates, instant replies, and deep CRM integration. Automate qualification, send intelligent campaigns, and close deals faster than ever before.
                        </p>
                        <div className="flex flex-wrap gap-4 mb-10">
                            <Link href="/auth/register">
                                <Button className="bg-green-600 hover:bg-green-700 text-white px-8 py-4 rounded-xl font-bold shadow-lg shadow-green-600/20 text-lg transition-transform hover:-translate-y-1">
                                    Start for Free
                                </Button>
                            </Link>
                            <Button variant="outline" className="px-8 py-4 rounded-xl font-bold text-lg border-slate-200 hover:border-green-500 hover:text-green-700">
                                Book a Demo
                            </Button>
                        </div>
                        <div className="flex flex-wrap gap-6 text-sm font-medium text-slate-500">
                            <div className="flex items-center gap-2"><CheckCircleIcon className="h-4 w-4 text-green-500" />No credit card required</div>
                            <div className="flex items-center gap-2"><CheckCircleIcon className="h-4 w-4 text-green-500" />Official Meta API</div>
                            <div className="flex items-center gap-2"><CheckCircleIcon className="h-4 w-4 text-green-500" />14-Day Free Trial</div>
                        </div>
                    </motion.div>

                    <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2 }} className="w-full max-w-md mx-auto lg:mx-0">
                        <div className="rounded-3xl shadow-2xl border border-slate-100 overflow-hidden">
                            <div className="bg-[#128C7E] p-4 flex items-center space-x-3 text-white">
                                <div className="h-10 w-10 bg-white/20 rounded-full flex items-center justify-center font-black text-sm shrink-0">RN</div>
                                <div>
                                    <div className="font-bold">RealNext AI Agent</div>
                                    <div className="text-xs text-green-200 flex items-center gap-1.5">
                                        <span className="h-2 w-2 bg-green-400 rounded-full inline-block"></span> Online · Automated
                                    </div>
                                </div>
                            </div>
                            <div className="bg-[#ECE5DD] p-5 space-y-4 min-h-[300px] flex flex-col justify-end">
                                <div className="bg-white p-3.5 rounded-2xl rounded-tl-sm shadow-sm self-start max-w-[85%]">
                                    <p className="text-sm text-slate-800 leading-relaxed">Hi Priya! We just got a 3BHK in Bandra matching your budget. Want the brochure?</p>
                                    <div className="flex flex-wrap gap-2 mt-3">
                                        <div className="bg-green-50 text-green-700 px-3 py-1 rounded-full text-xs font-bold border border-green-200">Yes, send it!</div>
                                        <div className="bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-xs font-bold border border-slate-200">Not interested</div>
                                    </div>
                                </div>
                                <div className="bg-[#DCF8C6] p-3.5 rounded-2xl rounded-tr-sm shadow-sm self-end max-w-[75%]">
                                    <p className="text-sm text-slate-800">Yes, send it!</p>
                                    <div className="text-xs text-slate-500 mt-1 text-right">Read · 3:42 PM</div>
                                </div>
                                <div className="bg-white p-3.5 rounded-2xl rounded-tl-sm shadow-sm self-start max-w-[85%] flex items-center gap-3">
                                    <div className="h-9 w-9 bg-green-500 rounded-full flex items-center justify-center text-white shrink-0"><BoltIcon className="h-4 w-4" /></div>
                                    <div>
                                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">AI Flow Triggered</p>
                                        <p className="text-sm font-bold text-slate-800">Brochure + Booking Link Sent</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* ===== STATS BAR ===== */}
            <section className="py-14 bg-green-600">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center text-white">
                        {[
                            { value: "98%", label: "Average Open Rate" },
                            { value: "45%", label: "Click-Through Rate" },
                            { value: "5x", label: "Higher Conversions vs Email" },
                            { value: "<60s", label: "Avg. Lead Response Time" },
                        ].map((stat, i) => (
                            <div key={i}>
                                <div className="text-4xl font-black mb-1">{stat.value}</div>
                                <div className="text-sm font-medium text-green-100">{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ===== FEATURE 1: AI AGENTS ===== */}
            <section className="py-24 px-6 bg-slate-50">
                <div className="max-w-7xl mx-auto">
                    <div className="grid lg:grid-cols-5 gap-16 items-start">
                        <div className="lg:col-span-3">
                            <motion.div {...fadeIn}>
                                <Badge icon={CpuChipIcon} label="AI Agents" />
                                <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-5 leading-tight">
                                    Eliminate manual screening.<br />
                                    <span className="text-green-600">Let AI agents work 24/7.</span>
                                </h2>
                                <p className="text-slate-600 text-lg leading-relaxed mb-4">
                                    Your reps spend hours asking the same qualification questions to dozens of leads daily. RealNext's AI Agents eliminate this bottleneck entirely — autonomously conducting multi-turn, personalized qualification conversations on WhatsApp at a scale no human team can match.
                                </p>
                                <p className="text-slate-600 text-lg leading-relaxed mb-4">
                                    You define the qualification framework — budget, property type, timeline, location — and the AI conducts the conversation naturally, remembering context across messages and adapting its responses in real time. Prospects don't feel screened; they feel heard.
                                </p>
                                <p className="text-slate-600 text-lg leading-relaxed mb-6">
                                    Once a lead crosses your qualification threshold, the AI hands off to the right human rep with a full briefing summary — so your team only ever speaks to leads that are genuinely ready to buy. Average time savings: 3–4 hours per rep per day.
                                </p>
                                <Checklist items={[
                                    "Multi-turn AI that adapts to each prospect's answers in real time",
                                    "Autonomous qualification against your custom criteria",
                                    "Seamless human handoff with full conversation context",
                                    "24/7 operation — qualify leads while your team sleeps",
                                    "Reduce Cost Per Qualified Lead by up to 70%",
                                    "Full audit log of every AI-conducted conversation",
                                ]} />
                            </motion.div>
                        </div>

                        <div className="lg:col-span-2 lg:sticky lg:top-28 space-y-5">
                            <motion.div {...fadeIn} className="bg-white p-7 rounded-3xl shadow-xl border border-green-100">
                                <div className="flex items-center gap-4 mb-6">
                                    <div className="h-12 w-12 bg-green-50 rounded-2xl flex items-center justify-center text-green-600 border border-green-100"><CpuChipIcon className="h-6 w-6" /></div>
                                    <div>
                                        <div className="font-black text-slate-900">AI Qualification Agent</div>
                                        <div className="text-sm text-green-600 font-bold flex items-center gap-1.5"><span className="h-2 w-2 bg-green-500 rounded-full inline-block"></span>Live · Processing 24 leads</div>
                                    </div>
                                </div>
                                <div className="space-y-5">
                                    {[
                                        { label: "Budget Detection", value: "92%", width: "92%" },
                                        { label: "Intent Scoring", value: "87%", width: "87%" },
                                        { label: "Timeline Identified", value: "78%", width: "78%" },
                                    ].map((item, i) => (
                                        <div key={i}>
                                            <div className="flex justify-between text-sm font-medium mb-1.5">
                                                <span className="text-slate-600">{item.label}</span>
                                                <span className="text-slate-900 font-bold">{item.value}</span>
                                            </div>
                                            <div className="h-2.5 bg-slate-100 rounded-full">
                                                <div className="h-full bg-green-500 rounded-full" style={{ width: item.width }}></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                            <motion.div {...fadeIn} className="bg-green-600 p-7 rounded-2xl text-white">
                                <div className="text-5xl font-black mb-2">68%</div>
                                <div className="text-green-100 font-medium text-sm leading-relaxed">of leads now fully qualified without human touchpoint</div>
                                <div className="text-green-200 text-xs mt-3">Average across RealNext customers in Real Estate &amp; Tech verticals</div>
                            </motion.div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ===== FEATURE 2: FLOW BUILDER ===== */}
            <section className="py-24 px-6 bg-white">
                <div className="max-w-7xl mx-auto">
                    <div className="grid lg:grid-cols-5 gap-16 items-start">
                        <div className="lg:col-span-2 lg:sticky lg:top-28 space-y-5 order-2 lg:order-1">
                            <motion.div {...fadeIn} className="bg-slate-50 rounded-3xl p-7 border border-slate-200">
                                <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-5">Flow Builder Canvas</div>
                                <div className="space-y-3">
                                    {[
                                        { label: "Trigger: New Lead from Ad", color: "bg-green-50 border-green-200 text-green-900" },
                                        { label: "Send: Welcome + Qualify Budget", color: "bg-white border-slate-200 text-slate-800" },
                                        { label: "Branch: Budget >= Rs.80L?", color: "bg-yellow-50 border-yellow-200 text-yellow-900" },
                                        { label: "AI: Ask Location + Timeline", color: "bg-green-50 border-green-200 text-green-900" },
                                        { label: "Action: Assign to Senior Agent + Notify", color: "bg-white border-slate-200 text-slate-800" },
                                    ].map((step, i) => (
                                        <div key={i} className={`p-3 rounded-xl border text-sm font-medium ${step.color} flex items-center gap-3`}>
                                            <span className="font-black text-slate-300 text-xs w-5 shrink-0">{i + 1}</span>
                                            {step.label}
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                            <motion.div {...fadeIn} className="grid grid-cols-3 gap-3">
                                {[{ v: "12", l: "Flows Active" }, { v: "340", l: "Runs Today" }, { v: "98%", l: "Completion" }].map((s, i) => (
                                    <div key={i} className="bg-slate-50 border border-slate-100 p-4 rounded-2xl text-center">
                                        <div className="text-2xl font-black text-slate-900">{s.v}</div>
                                        <div className="text-xs font-medium text-slate-500 mt-1">{s.l}</div>
                                    </div>
                                ))}
                            </motion.div>
                        </div>

                        <div className="lg:col-span-3 order-1 lg:order-2">
                            <motion.div {...fadeIn}>
                                <Badge icon={CodeBracketIcon} label="Visual Flow Builder" />
                                <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-5 leading-tight">
                                    Build powerful automations.<br />
                                    <span className="text-green-600">Zero code required.</span>
                                </h2>
                                <p className="text-slate-600 text-lg leading-relaxed mb-4">
                                    The RealNext Flow Builder is a no-code visual canvas where you design, deploy, and monitor multi-step WhatsApp conversations using intuitive drag-and-drop. Build anything from a simple welcome sequence to a sophisticated 30-step nurture campaign — without writing a single line of code.
                                </p>
                                <p className="text-slate-600 text-lg leading-relaxed mb-4">
                                    Each node in the flow is an action: send a message, wait for a reply, branch on a condition, trigger an API call, or escalate to a human. Connect nodes visually, set branching logic, and the system executes every path automatically — 24/7, at any scale.
                                </p>
                                <p className="text-slate-600 text-lg leading-relaxed mb-6">
                                    Flows support time-based delays, CRM data lookups, A/B message testing, and webhook integrations. Every flow is versioned so you can roll back any change instantly if a new variant underperforms.
                                </p>
                                <Checklist items={[
                                    "Drag-and-drop canvas — no coding, ever",
                                    "20+ node types: messages, delays, conditions, HTTP, AI steps",
                                    "A/B test message variants inside live flows",
                                    "Version control with instant rollback",
                                    "Per-node analytics: open rate, reply rate, drop-off",
                                    "50+ pre-built flow templates ready to launch",
                                ]} />
                            </motion.div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ===== FEATURE 3: BULK MESSAGING ===== */}
            <section className="py-24 px-6 bg-slate-50">
                <div className="max-w-7xl mx-auto">
                    <div className="grid lg:grid-cols-5 gap-16 items-start">
                        <div className="lg:col-span-3">
                            <motion.div {...fadeIn}>
                                <Badge icon={MegaphoneIcon} label="Smart Bulk Messaging" />
                                <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-5 leading-tight">
                                    Reach thousands.<br />
                                    <span className="text-green-600">Feel like one-on-one.</span>
                                </h2>
                                <p className="text-slate-600 text-lg leading-relaxed mb-4">
                                    WhatsApp bulk messaging is not a blast — it's precision outreach at scale. RealNext's Smart Bulk engine sends hyper-personalized messages to millions of contacts while remaining completely compliant with Meta's Business Messaging Policies.
                                </p>
                                <p className="text-slate-600 text-lg leading-relaxed mb-4">
                                    Before each campaign sends, our AI segments your audience by 50+ CRM attributes — lead score, engagement history, property preference, pipeline stage — and selects the optimal template, CTA, and send time for every individual. The result feels personal to each recipient, even at 50,000 sends.
                                </p>
                                <p className="text-slate-600 text-lg leading-relaxed mb-6">
                                    All replies are auto-routed into individual CRM conversation threads so no warm lead is ever lost in campaign noise. Track open rates, clicks, and revenue attribution in real time on the live campaign dashboard.
                                </p>
                                <Checklist items={[
                                    "Meta-compliant sends at any scale",
                                    "AI audience segmentation across 50+ CRM attributes",
                                    "Dynamic tokens: {name}, {city}, {budget}, {property_type}",
                                    "AI-predicted optimal send time per recipient",
                                    "Real-time delivery, open, click, and reply tracking",
                                    "Auto-route replies to individual CRM threads",
                                ]} />
                            </motion.div>
                        </div>

                        <div className="lg:col-span-2 lg:sticky lg:top-28 space-y-5">
                            <motion.div {...fadeIn} className="bg-white p-7 rounded-3xl shadow-xl border border-green-100">
                                <div className="flex items-center justify-between mb-6">
                                    <div className="font-black text-slate-900 text-sm">Campaign: Q2 Revival Blast</div>
                                    <div className="text-xs font-bold text-green-700 bg-green-50 px-3 py-1 rounded-full border border-green-200">● Live</div>
                                </div>
                                <div className="space-y-5">
                                    {[
                                        { label: "Delivered", value: "48,230", pct: "96%" },
                                        { label: "Opened", value: "47,265", pct: "98%" },
                                        { label: "Clicked CTA", value: "21,254", pct: "45%" },
                                        { label: "Replied", value: "8,901", pct: "18%" },
                                    ].map((m, i) => (
                                        <div key={i}>
                                            <div className="flex justify-between text-sm font-medium mb-1.5">
                                                <span className="text-slate-600">{m.label}</span>
                                                <span className="text-slate-500">{m.value} <span className="font-black text-slate-900">({m.pct})</span></span>
                                            </div>
                                            <div className="h-2.5 bg-slate-100 rounded-full">
                                                <div className="h-full bg-green-500 rounded-full" style={{ width: m.pct }}></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                            <motion.div {...fadeIn} className="bg-green-600 p-7 rounded-2xl text-white">
                                <div className="text-5xl font-black mb-2">₹4.2 Cr</div>
                                <div className="text-green-100 font-medium text-sm leading-relaxed">Pipeline generated from a single campaign</div>
                                <div className="text-green-200 text-xs mt-3">Case study: PropTech client, March 2025</div>
                            </motion.div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ===== FEATURE 4: AI SUGGESTED TEMPLATES ===== */}
            <section className="py-24 px-6 bg-white">
                <div className="max-w-7xl mx-auto">
                    <div className="grid lg:grid-cols-5 gap-16 items-start">
                        <div className="lg:col-span-2 lg:sticky lg:top-28 space-y-4 order-2 lg:order-1">
                            <motion.div {...fadeIn} className="bg-slate-50 rounded-3xl p-7 border border-slate-200">
                                <div className="flex items-center gap-3 mb-5">
                                    <div className="h-8 w-8 bg-green-100 rounded-xl flex items-center justify-center text-green-700 shrink-0"><SparklesIcon className="h-4 w-4" /></div>
                                    <div className="font-bold text-slate-900 text-sm">AI Template Suggestions</div>
                                    <div className="ml-auto text-xs text-green-700 font-bold bg-green-50 px-2 py-1 rounded-full border border-green-200 shrink-0">Cold Leads</div>
                                </div>
                                <div className="space-y-3">
                                    {[
                                        { score: "94", label: "Top Pick", message: "Hi {name}! New 3BHK in {city} matching ₹{budget}. Virtual tour this weekend?", tag: "Soft Ask" },
                                        { score: "87", label: "Strong", message: "Hey {name}, that project dropped ₹8L. Still looking?", tag: "Urgency" },
                                        { score: "76", label: "Good", message: "{name}, we're holding an exclusive floor-plan. Can I share it?", tag: "Exclusivity" },
                                    ].map((t, i) => (
                                        <div key={i} className="bg-white border border-slate-100 rounded-2xl p-4 hover:border-green-300 hover:shadow-md transition-all cursor-pointer">
                                            <div className="flex items-center justify-between mb-2">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-green-700 font-black text-sm">{t.score}%</span>
                                                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${i === 0 ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-600"}`}>{t.label}</span>
                                                </div>
                                                <span className="text-xs text-slate-400 font-medium bg-slate-100 px-2 py-0.5 rounded-full">{t.tag}</span>
                                            </div>
                                            <p className="text-sm text-slate-700 leading-relaxed">{t.message}</p>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                        </div>

                        <div className="lg:col-span-3 order-1 lg:order-2">
                            <motion.div {...fadeIn}>
                                <Badge icon={SparklesIcon} label="AI-Suggested Templates" />
                                <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-5 leading-tight">
                                    The right message, every time.<br />
                                    <span className="text-green-600">Written by AI.</span>
                                </h2>
                                <p className="text-slate-600 text-lg leading-relaxed mb-4">
                                    Crafting the perfect follow-up message for every lead in your pipeline is impossible at scale. RealNext's AI Template Engine analyzes each lead's full context — CRM data, engagement history, lead score, pipeline stage, and previous message responses — and generates a ranked set of personalized templates ready to send with one click.
                                </p>
                                <p className="text-slate-600 text-lg leading-relaxed mb-4">
                                    Reps choose from AI-ranked options, review, optionally edit, and hit send. The right tone — formal, casual, urgent, or empathetic — is automatically selected based on the prospect's profile and behavior patterns.
                                </p>
                                <p className="text-slate-600 text-lg leading-relaxed mb-6">
                                    The system continuously learns from every result. Templates that convert get amplified; those that don't are deprioritized. Over time, your AI becomes a compounding advantage unique to your business.
                                </p>
                                <Checklist items={[
                                    "Ranked message options based on each lead's full context",
                                    "Adapts to pipeline stage, lead score, and engagement history",
                                    "40+ personalization tokens: {name}, {city}, {budget}, and more",
                                    "Continuous learning from sent messages and outcomes",
                                    "AI tone selection: formal, casual, urgent, empathetic",
                                    "Shared best-performer library across your entire team",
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
                        <h2 className="text-4xl font-black text-slate-900 mb-4">Everything else you need.</h2>
                        <p className="text-slate-500 max-w-2xl mx-auto text-lg">The complete WhatsApp Marketing toolkit built for serious revenue teams.</p>
                    </motion.div>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[
                            { icon: ShieldCheckIcon, title: "Official Meta Business API", desc: "Enterprise-grade infrastructure via Meta's official partner network. Green tick verification support, 99.9% uptime SLA, and full policy compliance so your number is never flagged." },
                            { icon: ChartBarIcon, title: "Deep Analytics & Reporting", desc: "Track open rates, click rates, reply rates, conversation-to-booking ratios, and revenue attribution per campaign — down to the individual message level." },
                            { icon: UsersIcon, title: "Shared Team Inbox", desc: "All WhatsApp conversations across your entire team in one inbox. Assign chats, add notes, tag teammates, and ensure no lead ever falls through the cracks." },
                            { icon: ClockIcon, title: "Send-Time Optimization", desc: "AI analyzes each contact's engagement patterns and schedules messages at the exact moment they're most likely to respond — automatically." },
                            { icon: CpuChipIcon, title: "CRM-Native Sync", desc: "Every message and reply is logged into the CRM record automatically. Full conversation context always available, no manual updates needed." },
                            { icon: BoltIcon, title: "Webhook & API Integrations", desc: "Native integrations with Salesforce, HubSpot, Zoho, and 40+ tools. Or build custom integrations using our robust REST API and Webhooks." },
                        ].map((f, i) => (
                            <motion.div key={i} {...fadeIn} transition={{ duration: 0.5, delay: i * 0.05 }} className="bg-white p-8 rounded-2xl border border-slate-100 hover:shadow-xl hover:border-green-100 transition-all group">
                                <div className="h-12 w-12 bg-green-50 text-green-600 rounded-2xl flex items-center justify-center mb-5 border border-green-100 group-hover:bg-green-600 group-hover:text-white transition-all">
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
                        <h2 className="text-4xl font-black text-slate-900 mb-4">Up and running in 10 minutes.</h2>
                        <p className="text-slate-500 max-w-xl mx-auto">No IT team needed. No 6-week implementation. Just plug in and start closing.</p>
                    </motion.div>
                    <div className="grid md:grid-cols-4 gap-8">
                        {[
                            { step: "01", title: "Connect your WhatsApp", desc: "Link your Business number via the Official Meta API in under 10 minutes with our guided wizard." },
                            { step: "02", title: "Import your contacts", desc: "Upload via CSV, connect your CRM, or pull from Facebook Ads — contacts ready instantly." },
                            { step: "03", title: "Build your first flow", desc: "Use 50+ pre-built templates or drag-and-drop a custom flow and go live in minutes." },
                            { step: "04", title: "Watch revenue grow", desc: "Every reply, click, and booking is tracked and attributed automatically on the live dashboard." },
                        ].map((step, i) => (
                            <motion.div key={i} {...fadeIn} transition={{ delay: i * 0.1 }} className="text-center">
                                <div className="h-14 w-14 bg-green-50 border-2 border-green-200 text-green-700 font-black text-lg rounded-2xl flex items-center justify-center mx-auto mb-4">{step.step}</div>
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
