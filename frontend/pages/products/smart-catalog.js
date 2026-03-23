import Link from 'next/link';
import { motion } from 'framer-motion';
import {
    CheckCircleIcon,
    SparklesIcon,
    MagnifyingGlassIcon,
    PhotoIcon,
    ShareIcon,
    ChartBarIcon,
    BoltIcon,
    DevicePhoneMobileIcon,
    GlobeAltIcon,
    LinkIcon,
    QrCodeIcon,
    CursorArrowRaysIcon,
} from '@heroicons/react/24/outline';
import { Button } from '../../components/ui/Button';
import LandingLayout from '../../components/layout/LandingLayout';

const fadeIn = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { duration: 0.6 } };

function Badge({ icon: Icon, label }) {
    return (
        <div className="inline-flex items-center space-x-2 font-bold mb-6 px-4 py-1.5 rounded-full text-sm border shadow-sm text-orange-700 bg-orange-50 border-orange-200">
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
                    <CheckCircleIcon className="h-5 w-5 text-orange-500 flex-shrink-0 mt-0.5" />
                    <span className="font-medium">{item}</span>
                </li>
            ))}
        </ul>
    );
}

const listings = [
    { name: "Skyline Heights 3BHK", loc: "Bandra West, Mumbai", price: "₹2.4 Cr", tag: "New", code: "SH" },
    { name: "Green Valley Villa", loc: "Whitefield, Bangalore", price: "₹1.8 Cr", tag: "Hot", code: "GV" },
    { name: "Marina Residences 2BHK", loc: "Juhu, Mumbai", price: "₹1.2 Cr", tag: "Sold", code: "MR" },
];

export default function SmartCatalog() {
    return (
        <LandingLayout>

            {/* ===== HERO ===== */}
            <section className="py-28 px-6 bg-white border-b border-slate-100">
                <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-20 items-center">
                    <motion.div {...fadeIn}>
                        <Badge icon={PhotoIcon} label="Smart Catalog" />
                        <h1 className="text-5xl lg:text-6xl font-black text-slate-900 leading-[1.05] mb-6 tracking-tight">
                            Your entire inventory.<br />
                            <span className="text-orange-500">Always sale-ready.</span>
                        </h1>
                        <p className="text-lg text-slate-600 mb-10 leading-relaxed">
                            Build stunning, AI-powered digital catalogs for every property, product, or project. Share instantly via WhatsApp, QR code, or link — with live engagement tracking and smart lead capture on every view.
                        </p>
                        <div className="flex flex-wrap gap-4 mb-10">
                            <Link href="/auth/register">
                                <Button className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-4 rounded-xl font-bold shadow-lg shadow-orange-500/20 text-lg transition-transform hover:-translate-y-1">
                                    Start for Free
                                </Button>
                            </Link>
                            <Button variant="outline" className="px-8 py-4 rounded-xl font-bold text-lg border-slate-200 hover:border-orange-400 hover:text-orange-600">
                                Book a Demo
                            </Button>
                        </div>
                        <div className="flex flex-wrap gap-6 text-sm font-medium text-slate-500">
                            <div className="flex items-center gap-2"><CheckCircleIcon className="h-4 w-4 text-orange-500" />No credit card required</div>
                            <div className="flex items-center gap-2"><CheckCircleIcon className="h-4 w-4 text-orange-500" />Share in seconds</div>
                            <div className="flex items-center gap-2"><CheckCircleIcon className="h-4 w-4 text-orange-500" />Mobile-first design</div>
                        </div>
                    </motion.div>

                    {/* Catalog Mockup */}
                    <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2 }} className="w-full max-w-md mx-auto lg:mx-0">
                        <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden">
                            <div className="bg-orange-500 px-6 py-4 flex items-center justify-between text-white">
                                <div className="font-black text-sm">Smart Catalog — Prestige Projects</div>
                                <div className="text-xs text-orange-100 font-medium">12 listings</div>
                            </div>
                            <div className="p-4 bg-slate-50 space-y-3">
                                {listings.map((l, i) => (
                                    <div key={i} className="bg-white rounded-2xl border border-slate-100 p-4 flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow">
                                        <div className="h-14 w-14 bg-orange-50 rounded-xl flex items-center justify-center text-sm font-black text-orange-600 shrink-0 border border-orange-100">{l.code}</div>
                                        <div className="flex-1 min-w-0">
                                            <div className="font-bold text-slate-900 text-sm truncate">{l.name}</div>
                                            <div className="text-xs text-slate-500 mb-1.5">{l.loc}</div>
                                            <div className="font-black text-orange-600 text-sm">{l.price}</div>
                                        </div>
                                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full shrink-0 ${l.tag === 'New' ? 'bg-orange-50 text-orange-600 border border-orange-200' : l.tag === 'Hot' ? 'bg-red-50 text-red-600 border border-red-200' : 'bg-green-50 text-green-600 border border-green-200'}`}>{l.tag}</span>
                                    </div>
                                ))}
                            </div>
                            <div className="px-5 py-3 border-t border-slate-100 flex items-center justify-between bg-white">
                                <div className="flex gap-3 text-xs font-medium text-slate-400">
                                    <span>284 views</span>
                                    <span>47 saves</span>
                                    <span>18 enquiries</span>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* ===== STATS BAR ===== */}
            <section className="py-14 bg-orange-500">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center text-white">
                        {[
                            { value: "3x", label: "More Enquiries vs PDF Brochures" },
                            { value: "98%", label: "Mobile View Rate" },
                            { value: "<30s", label: "Catalog Creation Time" },
                            { value: "Live", label: "Engagement Tracking per View" },
                        ].map((stat, i) => (
                            <div key={i}>
                                <div className="text-4xl font-black mb-1">{stat.value}</div>
                                <div className="text-sm font-medium text-orange-100">{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ===== FEATURE 1: AI-POWERED CATALOG BUILDER ===== */}
            <section className="py-24 px-6 bg-slate-50">
                <div className="max-w-7xl mx-auto">
                    <div className="grid lg:grid-cols-5 gap-16 items-start">
                        <div className="lg:col-span-3">
                            <motion.div {...fadeIn}>
                                <Badge icon={SparklesIcon} label="AI Catalog Builder" />
                                <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-5 leading-tight">
                                    Beautiful catalogs.<br />
                                    <span className="text-orange-500">Built in seconds.</span>
                                </h2>
                                <p className="text-slate-600 text-lg leading-relaxed mb-4">
                                    Creating a compelling property or product catalog used to take hours — gathering photos, writing descriptions, formatting PDFs, and uploading to a website. RealNext's AI Catalog Builder collapses this to under 30 seconds. Upload your images, add basic details, and the AI generates a fully formatted, beautifully designed digital catalog instantly.
                                </p>
                                <p className="text-slate-600 text-lg leading-relaxed mb-4">
                                    The AI automatically writes professional property or product descriptions based on the key attributes you provide — location highlights, amenity lists, pricing, configuration, and USPs — in a tone calibrated for high-intent buyers. No copywriting experience needed.
                                </p>
                                <p className="text-slate-600 text-lg leading-relaxed mb-6">
                                    Every catalog is fully customizable with your brand colors, logo, and custom domain. Choose from a library of mobile-first templates designed specifically for high-conversion browsing. Updates are instant — edit a price, add a photo, or change a status, and the live catalog reflects it immediately for anyone with the link.
                                </p>
                                <Checklist items={[
                                    "AI-generated property descriptions from your key attributes",
                                    "10+ mobile-first catalog templates, fully brandable",
                                    "Bulk upload: create 50+ listings from a single CSV in minutes",
                                    "Instant live updates — no re-publishing, no PDF redistribution",
                                    "Custom domain or subdomain for your catalog portal",
                                    "Multilingual catalog support for regional audiences",
                                ]} />
                            </motion.div>
                        </div>

                        <div className="lg:col-span-2 lg:sticky lg:top-28 space-y-5">
                            <motion.div {...fadeIn} className="bg-white p-7 rounded-3xl shadow-xl border border-orange-100">
                                <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-5">AI Description Generator</div>
                                <div className="bg-orange-50 rounded-2xl p-4 border border-orange-100 mb-4">
                                    <div className="text-xs font-bold text-orange-700 mb-2">Input — Skyline Heights 3BHK</div>
                                    <div className="flex flex-wrap gap-1.5">
                                        {["Bandra West", "3BHK", "₹2.4Cr", "Sea View", "Gym, Pool", "Ready Possession"].map((tag, i) => (
                                            <span key={i} className="text-xs bg-white text-orange-700 px-2 py-0.5 rounded-full border border-orange-200 font-medium">{tag}</span>
                                        ))}
                                    </div>
                                </div>
                                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
                                    <div className="text-xs font-bold text-slate-500 mb-2">AI Generated Description</div>
                                    <p className="text-sm text-slate-700 leading-relaxed">"Wake up to panoramic sea views in this premium 3BHK nestled in the heart of Bandra West. Thoughtfully designed with modern interiors, the residence offers world-class amenities including a rooftop pool and fully equipped gym. Ready for immediate possession. Limited units available."</p>
                                </div>
                            </motion.div>
                            <motion.div {...fadeIn} className="bg-orange-500 p-7 rounded-2xl text-white">
                                <div className="text-5xl font-black mb-2">30s</div>
                                <div className="text-orange-100 font-medium text-sm leading-relaxed">average time to build a complete, shareable catalog listing</div>
                                <div className="text-orange-200 text-xs mt-3">vs. 2–3 hours with traditional methods</div>
                            </motion.div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ===== FEATURE 2: INSTANT SHARING ===== */}
            <section className="py-24 px-6 bg-white">
                <div className="max-w-7xl mx-auto">
                    <div className="grid lg:grid-cols-5 gap-16 items-start">
                        <div className="lg:col-span-2 lg:sticky lg:top-28 space-y-5 order-2 lg:order-1">
                            <motion.div {...fadeIn} className="bg-slate-50 rounded-3xl p-7 border border-slate-200">
                                <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-5">Share Options</div>
                                <div className="space-y-3">
                                    {[
                                        { label: "WhatsApp", desc: "Send catalog link in one tap — opens instantly on mobile" },
                                        { label: "Shareable Link", desc: "Copy branded link — no login required for viewers" },
                                        { label: "QR Code", desc: "Auto-generated QR for site visits, hoardings, events" },
                                        { label: "Email", desc: "Rich email preview with CTA button embedded" },
                                        { label: "Website Embed", desc: "Embed your catalog directly on your own website" },
                                    ].map((s, i) => (
                                        <div key={i} className="bg-white border border-slate-100 rounded-xl p-3 flex items-start gap-3 hover:border-orange-200 hover:shadow-sm transition-all">
                                            <div className="h-7 w-7 bg-orange-50 border border-orange-100 rounded-lg flex items-center justify-center shrink-0">
                                                <span className="text-xs font-black text-orange-500">{s.label[0]}</span>
                                            </div>
                                            <div>
                                                <div className="font-bold text-slate-900 text-sm">{s.label}</div>
                                                <div className="text-xs text-slate-500">{s.desc}</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                        </div>

                        <div className="lg:col-span-3 order-1 lg:order-2">
                            <motion.div {...fadeIn}>
                                <Badge icon={ShareIcon} label="Instant Sharing" />
                                <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-5 leading-tight">
                                    Share any catalog.<br />
                                    <span className="text-orange-500">Anywhere, in seconds.</span>
                                </h2>
                                <p className="text-slate-600 text-lg leading-relaxed mb-4">
                                    The era of sending static PDF brochures is over. PDFs don't load properly on mobile, can't be updated once sent, and generate zero tracking data. RealNext catalogs are dynamic, mobile-first web experiences that open instantly in any browser — no app download, no login, no friction for the buyer.
                                </p>
                                <p className="text-slate-600 text-lg leading-relaxed mb-4">
                                    Every catalog generates a branded shareable link, a QR code optimized for print, and a one-tap WhatsApp share. Your reps can send a catalog to a prospect directly from the RealNext mobile app mid-conversation, or trigger a catalog share automatically from a WhatsApp flow when a lead shows interest.
                                </p>
                                <p className="text-slate-600 text-lg leading-relaxed mb-6">
                                    Catalogs can also be embedded directly on your website or developer portal, giving prospects a seamless browsing experience without leaving your brand environment. All views, clicks, and saves are tracked regardless of where the catalog is accessed from.
                                </p>
                                <Checklist items={[
                                    "One-tap WhatsApp share from the mobile app",
                                    "Auto-generated QR code for offline sharing at site visits",
                                    "Branded short link — no third-party URLs",
                                    "Website embed code generated in one click",
                                    "Catalog auto-attaches to lead CRM profile on first view",
                                    "Password protection for exclusive or private listings",
                                ]} />
                            </motion.div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ===== FEATURE 3: SMART SEARCH & FILTERS ===== */}
            <section className="py-24 px-6 bg-slate-50">
                <div className="max-w-7xl mx-auto">
                    <div className="grid lg:grid-cols-5 gap-16 items-start">
                        <div className="lg:col-span-3">
                            <motion.div {...fadeIn}>
                                <Badge icon={MagnifyingGlassIcon} label="Smart Search & Discovery" />
                                <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-5 leading-tight">
                                    Prospects find exactly<br />
                                    <span className="text-orange-500">what they're looking for.</span>
                                </h2>
                                <p className="text-slate-600 text-lg leading-relaxed mb-4">
                                    A catalog with 50 listings and no search is a frustration, not a tool. RealNext's Smart Search layer transforms your catalog into an intelligent discovery engine. Prospects filter by budget, location, configuration, possession status, amenities, and more — in real time, with no page reload.
                                </p>
                                <p className="text-slate-600 text-lg leading-relaxed mb-4">
                                    The AI-powered search understands natural language queries. A prospect can type "3BHK under 2 crore near metro" and the system surfaces the most relevant listings instantly — no need to know your exact filter taxonomy. Search behavior is tracked and fed back into the lead's CRM profile, giving your reps rich context about what the prospect is actually looking for.
                                </p>
                                <p className="text-slate-600 text-lg leading-relaxed mb-6">
                                    AI also drives personalized recommendations within the catalog. As a prospect browses, the system surfaces similar and complementary listings based on their behavior — increasing time on catalog and enquiry rates significantly.
                                </p>
                                <Checklist items={[
                                    "Real-time filters: price, location, configuration, status, amenities",
                                    "Natural language AI search — type queries, not filter combos",
                                    "AI-powered similar listing recommendations while browsing",
                                    "Search behavior tracked and synced to lead CRM profile",
                                    "Saved searches — prospects can bookmark filter combinations",
                                    "Sort by: price, newest, most popular, best AI match",
                                ]} />
                            </motion.div>
                        </div>

                        <div className="lg:col-span-2 lg:sticky lg:top-28 space-y-5">
                            <motion.div {...fadeIn} className="bg-white p-7 rounded-3xl shadow-xl border border-orange-100">
                                <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 mb-5">
                                    <MagnifyingGlassIcon className="h-4 w-4 text-slate-400 shrink-0" />
                                    <span className="text-sm text-slate-500 font-medium">3BHK under 2 crore near metro...</span>
                                </div>
                                <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">AI Results — 6 matches</div>
                                <div className="space-y-3">
                                    {[
                                        { name: "Emerald Towers 3BHK", match: "98% match", price: "₹1.95Cr", tag: "Metro: 200m" },
                                        { name: "Lotus Heights 3BHK", match: "91% match", price: "₹1.80Cr", tag: "Metro: 400m" },
                                        { name: "Orchid Residences 3BHK", match: "84% match", price: "₹1.98Cr", tag: "Metro: 600m" },
                                    ].map((item, i) => (
                                        <div key={i} className="bg-slate-50 rounded-xl border border-slate-100 p-3 flex items-center justify-between hover:border-orange-200 transition-all cursor-pointer">
                                            <div>
                                                <div className="font-bold text-slate-900 text-sm">{item.name}</div>
                                                <div className="text-xs text-slate-500">{item.tag}</div>
                                            </div>
                                            <div className="text-right shrink-0">
                                                <div className="font-black text-orange-600 text-sm">{item.price}</div>
                                                <div className="text-xs text-slate-400">{item.match}</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                            <motion.div {...fadeIn} className="bg-orange-500 p-7 rounded-2xl text-white">
                                <div className="text-5xl font-black mb-2">2.8x</div>
                                <div className="text-orange-100 font-medium text-sm leading-relaxed">more enquiries generated with smart search vs. static listings</div>
                                <div className="text-orange-200 text-xs mt-3">Smart search reduces prospect drop-off by 61%</div>
                            </motion.div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ===== FEATURE 4: ENGAGEMENT ANALYTICS ===== */}
            <section className="py-24 px-6 bg-white">
                <div className="max-w-7xl mx-auto">
                    <div className="grid lg:grid-cols-5 gap-16 items-start">
                        <div className="lg:col-span-2 lg:sticky lg:top-28 space-y-4 order-2 lg:order-1">
                            <motion.div {...fadeIn} className="bg-slate-50 rounded-3xl p-7 border border-slate-200">
                                <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-5">Catalog Analytics · This Week</div>
                                <div className="space-y-5">
                                    {[
                                        { label: "Total Views", value: "1,842", pct: "100%", color: "bg-orange-500" },
                                        { label: "Unique Visitors", value: "963", pct: "52%", color: "bg-orange-400" },
                                        { label: "Listing Detail Opens", value: "641", pct: "35%", color: "bg-orange-300" },
                                        { label: "Enquiries Submitted", value: "184", pct: "10%", color: "bg-orange-200" },
                                    ].map((m, i) => (
                                        <div key={i}>
                                            <div className="flex justify-between text-sm font-medium mb-1.5">
                                                <span className="text-slate-600">{m.label}</span>
                                                <span className="font-black text-slate-900">{m.value}</span>
                                            </div>
                                            <div className="h-2.5 bg-slate-200 rounded-full">
                                                <div className={`h-full ${m.color} rounded-full`} style={{ width: m.pct }}></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <div className="mt-6 pt-4 border-t border-slate-100 grid grid-cols-2 gap-4 text-center">
                                    <div>
                                        <div className="text-xl font-black text-slate-900">4m 12s</div>
                                        <div className="text-xs text-slate-500 mt-0.5">Avg. Time on Catalog</div>
                                    </div>
                                    <div>
                                        <div className="text-xl font-black text-orange-600">9.7%</div>
                                        <div className="text-xs text-slate-500 mt-0.5">View → Enquiry Rate</div>
                                    </div>
                                </div>
                            </motion.div>
                        </div>

                        <div className="lg:col-span-3 order-1 lg:order-2">
                            <motion.div {...fadeIn}>
                                <Badge icon={ChartBarIcon} label="Engagement Analytics" />
                                <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-5 leading-tight">
                                    Know who's looking.<br />
                                    <span className="text-orange-500">And exactly what at.</span>
                                </h2>
                                <p className="text-slate-600 text-lg leading-relaxed mb-4">
                                    Every catalog view generates rich engagement data that flows directly into your CRM. You can see which prospects viewed the catalog, which listings they spent the most time on, which photos they zoomed into, which price ranges they filtered for, and whether they saved a listing or submitted an enquiry.
                                </p>
                                <p className="text-slate-600 text-lg leading-relaxed mb-4">
                                    This data transforms the catalog from a passive brochure into an active lead qualification tool. A prospect who spends 8 minutes viewing a specific 3BHK listing, zooms into the floor plan, and then saves it is clearly high-intent. RealNext flags this automatically and updates their lead score in real time so your rep can follow up while intent is at its peak.
                                </p>
                                <p className="text-slate-600 text-lg leading-relaxed mb-6">
                                    Catalog-level analytics show which listings drive the most engagement, which get the highest enquiry rates, and which are being shared most frequently. Use this data to optimize your inventory presentation and pricing strategy continuously.
                                </p>
                                <Checklist items={[
                                    "Per-visitor analytics: views, time spent, listings saved, enquiries",
                                    "Listing-level heatmaps: which photos and details get most attention",
                                    "Catalog engagement synced live to CRM lead score",
                                    "Instant rep notification when a high-intent view is detected",
                                    "Campaign comparison: which sharing channel drives best enquiry rate",
                                    "Weekly catalog performance digest delivered to your inbox",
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
                        <h2 className="text-4xl font-black text-slate-900 mb-4">Everything your catalog needs.</h2>
                        <p className="text-slate-500 max-w-2xl mx-auto text-lg">A complete digital catalog platform built for real estate developers, agencies, and B2B sales teams.</p>
                    </motion.div>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[
                            { icon: DevicePhoneMobileIcon, title: "Mobile-First Experience", desc: "Every catalog is designed for mobile viewing first — fast loading, thumb-friendly navigation, and image galleries optimized for small screens." },
                            { icon: BoltIcon, title: "Instant Lead Capture", desc: "Every catalog has an embedded enquiry form and WhatsApp CTA. Submitted enquiries auto-create CRM leads and trigger a welcome automation instantly." },
                            { icon: GlobeAltIcon, title: "Custom-Branded Portal", desc: "Host your entire catalog inventory on a branded portal with your own domain, logo, and color scheme. Looks like your own website — powered by RealNext." },
                            { icon: QrCodeIcon, title: "QR Code Generation", desc: "Every listing auto-generates a print-ready QR code. Use them on site hoardings, brochures, or event collateral to bridge offline and digital." },
                            { icon: LinkIcon, title: "CRM-Linked Tracking", desc: "Every catalog view is automatically tied to an identified lead when the link is shared via RealNext. Full attribution from share to enquiry to deal." },
                            { icon: CursorArrowRaysIcon, title: "Virtual Tour Integration", desc: "Embed 360° virtual tours, video walkthroughs, and interactive floor plans directly into catalog listings to maximize engagement and reduce site visits needed." },
                        ].map((f, i) => (
                            <motion.div key={i} {...fadeIn} transition={{ duration: 0.5, delay: i * 0.05 }} className="bg-white p-8 rounded-2xl border border-slate-100 hover:shadow-xl hover:border-orange-100 transition-all group">
                                <div className="h-12 w-12 bg-orange-50 text-orange-600 rounded-2xl flex items-center justify-center mb-5 border border-orange-100 group-hover:bg-orange-500 group-hover:text-white transition-all">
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
                        <h2 className="text-4xl font-black text-slate-900 mb-4">Your first catalog in 30 seconds.</h2>
                        <p className="text-slate-500 max-w-xl mx-auto">No design skills needed. No developer required. Just add your listings and share.</p>
                    </motion.div>
                    <div className="grid md:grid-cols-4 gap-8">
                        {[
                            { step: "01", title: "Add your listings", desc: "Upload photos and basic details. The AI writes your descriptions and formats everything automatically." },
                            { step: "02", title: "Customize your brand", desc: "Set your logo, colors, and domain. Your catalog reflects your brand identity perfectly in minutes." },
                            { step: "03", title: "Share with your leads", desc: "Send via WhatsApp, link, QR, or email. Every view is tracked and linked to the lead's CRM profile." },
                            { step: "04", title: "Convert more enquiries", desc: "Get notified when a high-intent prospect engages. Follow up instantly while interest is at its peak." },
                        ].map((step, i) => (
                            <motion.div key={i} {...fadeIn} transition={{ delay: i * 0.1 }} className="text-center">
                                <div className="h-14 w-14 bg-orange-50 border-2 border-orange-200 text-orange-600 font-black text-lg rounded-2xl flex items-center justify-center mx-auto mb-4">{step.step}</div>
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
