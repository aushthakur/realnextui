import Link from 'next/link';
import { motion } from 'framer-motion';
import { CheckCircleIcon, ShoppingBagIcon, MegaphoneIcon, BoltIcon, SparklesIcon, ArrowPathIcon } from '@heroicons/react/24/outline';
import { Button } from '../../components/ui/Button';
import LandingLayout from '../../components/layout/LandingLayout';

const fade = { initial: { opacity: 0, y: 20 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { duration: 0.55 } };

function Check({ items }) {
    return (
        <ul className="space-y-3 mt-5">
            {items.map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-slate-700">
                    <CheckCircleIcon className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
                    <span className="font-medium">{item}</span>
                </li>
            ))}
        </ul>
    );
}

export default function Retail() {
    return (
        <LandingLayout>
            {/* HERO */}
            <section className="py-28 px-6 bg-white border-b border-slate-100">
                <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
                    <motion.div {...fade}>
                        <div className="inline-flex items-center gap-2 text-rose-600 bg-rose-50 border border-rose-200 px-4 py-1.5 rounded-full text-sm font-bold mb-6">
                            <ShoppingBagIcon className="h-4 w-4" /> Retail & E-commerce
                        </div>
                        <h1 className="text-5xl lg:text-6xl font-black text-slate-900 leading-[1.05] mb-6 tracking-tight">
                            Turn browsers<br />
                            <span className="text-rose-500">into buyers. At scale.</span>
                        </h1>
                        <p className="text-slate-600 text-lg leading-relaxed mb-10">
                            Send hyper-personalized WhatsApp campaigns, recover abandoned carts, share smart product catalogs, and build customer loyalty — all automated and fully integrated with your store.
                        </p>
                        <div className="flex flex-wrap gap-4">
                            <Link href="/auth/register">
                                <Button className="bg-rose-500 hover:bg-rose-600 text-white px-8 py-4 rounded-xl font-bold text-lg shadow-lg shadow-rose-500/20 transition-transform hover:-translate-y-1">Start Free Trial</Button>
                            </Link>
                            <Button variant="outline" className="px-8 py-4 rounded-xl font-bold text-lg border-slate-200 hover:border-rose-400 hover:text-rose-600">Book a Demo</Button>
                        </div>
                    </motion.div>

                    <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.2 }} className="space-y-4">
                        <div className="bg-white border border-slate-100 rounded-3xl shadow-xl overflow-hidden">
                            <div className="bg-rose-500 px-5 py-3 text-white font-black text-sm">Campaign: Summer Sale 2025</div>
                            <div className="p-5 space-y-4">
                                {[
                                    { label: "Messages Sent", value: "24,500", pct: "100%", color: "bg-rose-400" },
                                    { label: "Opened", value: "23,912", pct: "97%", color: "bg-rose-500" },
                                    { label: "Clicked Product", value: "11,025", pct: "45%", color: "bg-rose-600" },
                                    { label: "Orders Placed", value: "3,920", pct: "16%", color: "bg-rose-700" },
                                ].map((m, i) => (
                                    <div key={i}>
                                        <div className="flex justify-between text-sm font-medium mb-1.5">
                                            <span className="text-slate-600">{m.label}</span>
                                            <span className="font-black text-slate-900">{m.value} <span className="text-slate-400 font-medium">({m.pct})</span></span>
                                        </div>
                                        <div className="h-2 bg-slate-100 rounded-full"><div className={`h-full ${m.color} rounded-full`} style={{ width: m.pct }}></div></div>
                                    </div>
                                ))}
                                <div className="pt-3 border-t border-slate-100 flex justify-between items-center">
                                    <span className="text-sm font-medium text-slate-500">Revenue Generated</span>
                                    <span className="text-lg font-black text-rose-600">Rs. 58.4 L</span>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* STATS */}
            <section className="py-12 bg-rose-500">
                <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center text-white">
                    {[{ v: "97%", l: "WhatsApp Open Rate" }, { v: "45%", l: "Product Click Rate" }, { v: "65%", l: "Cart Recovery Rate" }, { v: "4.1x", l: "ROI vs Email Campaigns" }].map((s, i) => (
                        <div key={i}><div className="text-3xl font-black">{s.v}</div><div className="text-sm text-rose-100 mt-1">{s.l}</div></div>
                    ))}
                </div>
            </section>

            {/* FEATURES */}
            <section className="py-24 px-6 bg-slate-50">
                <div className="max-w-7xl mx-auto">
                    <motion.div {...fade} className="text-center mb-16">
                        <h2 className="text-4xl font-black text-slate-900 mb-4">Every stage of the retail customer journey. Automated.</h2>
                        <p className="text-slate-500 max-w-2xl mx-auto">From discovery to purchase to repeat order — RealNext keeps your customers engaged and buying.</p>
                    </motion.div>
                    <div className="grid md:grid-cols-2 gap-8">
                        {[
                            { icon: ShoppingBagIcon, title: "Smart WhatsApp Product Catalog", desc: "Share your full product catalog via a branded WhatsApp-native link. Customers browse, filter, save, and place enquiries without leaving WhatsApp. Every interaction is tracked into your CRM.", points: ["AI-generated product descriptions for every SKU", "Real-time price and stock updates", "One-tap 'Order Now' or 'Ask a Question' CTA per product"] },
                            { icon: ArrowPathIcon, title: "Abandoned Cart Recovery", desc: "Recover lost revenue automatically. When a customer abandons a cart, RealNext sends a personalized WhatsApp message within 30 minutes with the exact products they left behind and a one-tap checkout link.", points: ["Triggered within 30 minutes of cart abandonment", "Includes product image, name, and exact cart value", "Optional discount code on third recovery attempt"] },
                            { icon: MegaphoneIcon, title: "Hyper-Personalized Bulk Campaigns", desc: "Launch seasonal sales, flash discounts, and loyalty campaigns to segmented audiences with AI-personalized messages — sent over WhatsApp. 97% open rate, 45% click rate, 4x ROI vs email.", points: ["Segment by purchase history, category preference, LTV", "AI personalizes product recommendations per recipient", "Optimal send time calculated per customer from past behavior"] },
                            { icon: SparklesIcon, title: "Post-Purchase & Loyalty Flows", desc: "Automatically engage customers after every purchase: delivery updates, review requests, reorder reminders, and loyalty tier notifications. Build repeat business without lifting a finger.", points: ["Order confirmation and delivery tracking via WhatsApp", "Auto review request 48 hours post-delivery", "Loyalty point updates and tier upgrade notifications"] },
                        ].map((f, i) => (
                            <motion.div key={i} {...fade} transition={{ delay: i * 0.05 }} className="bg-white p-8 rounded-3xl border border-slate-100 hover:border-rose-200 hover:shadow-lg transition-all">
                                <div className="h-12 w-12 bg-rose-500 text-white rounded-2xl flex items-center justify-center mb-5"><f.icon className="h-6 w-6" /></div>
                                <h3 className="text-xl font-bold text-slate-900 mb-3">{f.title}</h3>
                                <p className="text-slate-600 text-sm leading-relaxed mb-4">{f.desc}</p>
                                <Check items={f.points} />
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="py-20 px-6 bg-rose-500 text-white text-center">
                <div className="max-w-3xl mx-auto">
                    <motion.div {...fade}>
                        <div className="text-5xl font-black mb-4">Rs. 58.4L</div>
                        <p className="text-xl font-bold mb-3">"Generated from a single Summer Sale WhatsApp campaign."</p>
                        <p className="text-rose-100 mb-10">D2C apparel brand — 24,500 messages, 3,920 orders, 16% conversion</p>
                        <Link href="/auth/register">
                            <Button className="bg-white text-rose-600 hover:bg-rose-50 px-10 py-4 rounded-xl font-bold text-lg shadow-lg">Start Free Trial</Button>
                        </Link>
                    </motion.div>
                </div>
            </section>
        </LandingLayout>
    );
}
