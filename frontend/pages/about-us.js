import React from 'react';
import { motion } from 'framer-motion';
import {
    UsersIcon,
    RocketLaunchIcon,
    LightBulbIcon,
    ShieldCheckIcon,
    BuildingOffice2Icon,
    GlobeAsiaAustraliaIcon,
    CpuChipIcon,
    HeartIcon
} from '@heroicons/react/24/outline';
import LandingLayout from '../components/layout/LandingLayout';

const fade = {
    initial: { opacity: 0, y: 16 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.5 }
};

export default function AboutUs() {
    return (
        <LandingLayout>
            {/* HERO */}
            <section className="py-24 px-6 text-center bg-white border-b border-slate-100">
                <motion.div {...fade} className="max-w-3xl mx-auto">
                    <h1 className="text-5xl md:text-6xl font-black text-slate-900 leading-[1.05] mb-6 tracking-tight">
                        Revolutionizing sales through <br />
                        <span className="text-blue-600">intelligent automation.</span>
                    </h1>
                    <p className="text-lg text-slate-500 leading-relaxed mb-0">
                        RealNext is the next-generation sales acceleration platform designed to bridge the gap between high-intent leads and closed deals.
                    </p>
                </motion.div>
            </section>

            {/* SYNDITECH POWERED */}
            <section className="py-16 px-6 bg-slate-50 border-b border-slate-100">
                <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-12 items-center">
                    <motion.div {...fade}>
                        <div className="inline-flex items-center gap-2 text-blue-700 bg-blue-50 border border-blue-100 px-4 py-1.5 rounded-full text-sm font-bold mb-6">
                            <BuildingOffice2Icon className="h-4 w-4" /> Powered by Synditech
                        </div>
                        <h2 className="text-3xl font-black text-slate-900 mb-5">Built on a foundation of technical excellence.</h2>
                        <p className="text-slate-600 leading-relaxed mb-6">
                            RealNext is proudly powered by **Synditech Pvt Ltd**, a leader in enterprise-grade software solutions and digital transformation. By leveraging Synditech's deep expertise in AI, cloud infrastructure, and secure data management, RealNext delivers a platform that is as reliable as it is innovative.
                        </p>
                        <p className="text-slate-600 leading-relaxed">
                            Our parent company's commitment to building robust, scalable, and user-centric technology allows us to focus on what we do best: empowering sales teams to achieve their highest potential through specialized WhatsApp and CRM tools.
                        </p>
                    </motion.div>
                    <motion.div {...fade} className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
                            <CpuChipIcon className="h-32 w-32 text-slate-900" />
                        </div>
                        <div className="relative z-10">
                            <div className="text-sm font-black text-blue-600 uppercase tracking-widest mb-4">Synditech Advantage</div>
                            <div className="space-y-4">
                                {[
                                    { title: "Enterprise Security", desc: "Military-grade encryption for all lead data." },
                                    { title: "Scalable Infrastructure", desc: "Built to handle millions of messages per hour." },
                                    { title: "AI Research", desc: "Proprietary models optimized for sales intent." },
                                    { title: "24/7 Monitoring", desc: "Ensuring 99.9% uptime for your business." }
                                ].map((item, i) => (
                                    <div key={i} className="flex gap-3">
                                        <ShieldCheckIcon className="h-5 w-5 text-blue-500 shrink-0" />
                                        <div>
                                            <div className="font-bold text-slate-900 text-sm">{item.title}</div>
                                            <div className="text-xs text-slate-500">{item.desc}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* OUR STORY */}
            <section className="py-20 px-6 bg-white">
                <div className="max-w-4xl mx-auto">
                    <motion.div {...fade} className="text-center mb-16">
                        <h2 className="text-4xl font-black text-slate-900 mb-4">The RealNext Story</h2>
                        <p className="text-slate-500 text-lg">We started with a simple observation: sales teams were losing half their leads because of slow response times and clunky tools.</p>
                    </motion.div>
                    <div className="grid md:grid-cols-3 gap-8 text-center">
                        {[
                            { icon: LightBulbIcon, title: "The Problem", desc: "Fragmented communication across email, phone, and messaging was killing conversion rates." },
                            { icon: RocketLaunchIcon, title: "The Solution", desc: "A unified platform combining the intimacy of WhatsApp with the power of AI-driven CRM." },
                            { icon: GlobeAsiaAustraliaIcon, title: "The Future", desc: "Expanding our reach to empower thousands of businesses globally via Synditech's network." }
                        ].map((item, i) => (
                            <motion.div key={i} {...fade} transition={{ delay: i * 0.1 }} className="p-6">
                                <div className="h-14 w-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-blue-100">
                                    <item.icon className="h-7 w-7" />
                                </div>
                                <h3 className="font-black text-slate-900 mb-3">{item.title}</h3>
                                <p className="text-sm text-slate-500 leading-relaxed">{item.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* TEAM VALUES */}
            <section className="py-20 px-6 bg-slate-50 border-y border-slate-100">
                <div className="max-w-6xl mx-auto">
                    <motion.div {...fade} className="text-center mb-16">
                        <h2 className="text-4xl font-black text-slate-900 mb-4">What we stand for</h2>
                        <p className="text-slate-500">Our values drive every line of code we write and every customer we support.</p>
                    </motion.div>
                    <div className="grid md:grid-cols-4 gap-6">
                        {[
                            { icon: HeartIcon, title: "Customer First", desc: "Your success is our only real metric. We build for you." },
                            { icon: ShieldCheckIcon, title: "Trust & Security", desc: "We treat your data with the respect and security it deserves." },
                            { icon: UsersIcon, title: "Radical Transparency", desc: "No hidden fees, no opaque algorithms. We keep it honest." },
                            { icon: CpuChipIcon, title: "Boundless Innovation", desc: "If there's a better way to sell, we'll find it or build it." }
                        ].map((value, i) => (
                            <motion.div key={i} {...fade} transition={{ delay: i * 0.05 }} className="bg-white p-8 rounded-2xl border border-slate-200 hover:border-blue-300 transition-colors">
                                <value.icon className="h-6 w-6 text-blue-600 mb-4" />
                                <h3 className="font-black text-slate-900 text-sm mb-2">{value.title}</h3>
                                <p className="text-xs text-slate-500 leading-relaxed">{value.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="py-20 px-6 bg-white text-center">
                <motion.div {...fade} className="max-w-2xl mx-auto">
                    <h2 className="text-4xl font-black text-slate-900 mb-6">Join the revolution.</h2>
                    <p className="text-slate-500 mb-10 text-lg leading-relaxed">
                        Ready to see what intelligent sales automation can do for your business? Start your 14-day free trial today.
                    </p>
                    <div className="flex flex-wrap gap-4 justify-center">
                        <Link href="/auth/register">
                            <button className="bg-blue-600 hover:bg-blue-700 text-white px-10 py-4 rounded-xl font-bold text-lg shadow-lg shadow-blue-600/20 transition-transform hover:-translate-y-1">
                                Get Started Free
                            </button>
                        </Link>
                        <Link href="/contact">
                            <button className="border border-slate-200 hover:border-blue-400 text-slate-700 hover:text-blue-700 px-10 py-4 rounded-xl font-bold text-lg transition-all">
                                Talk to Sales
                            </button>
                        </Link>
                    </div>
                </motion.div>
            </section>
        </LandingLayout>
    );
}
