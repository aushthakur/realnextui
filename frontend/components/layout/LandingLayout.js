import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
    ChatBubbleLeftRightIcon,
    CpuChipIcon,
    BuildingStorefrontIcon,
    SparklesIcon,
    RocketLaunchIcon,
    Bars3Icon,
    XMarkIcon,
    ChevronDownIcon,
    BuildingOfficeIcon,
    ShieldCheckIcon,
    BoltIcon,
    ArrowTrendingUpIcon,
    HeartIcon,
    ArrowRightIcon,
    CurrencyDollarIcon,
} from '@heroicons/react/24/outline';
import { Button } from '../ui/Button';

const megaMenuData = {
    products: [
        { title: "WhatsApp Marketing", href: "/products/whatsapp-marketing", desc: "Automate conversations, broadcast campaigns, and drive sales via WhatsApp", icon: ChatBubbleLeftRightIcon, color: "text-green-600", bg: "bg-green-50" },
        { title: "Lead Management System", href: "/products/lead-management-system", desc: "Capture, nurture, and convert leads with an intelligent CRM pipeline", icon: BoltIcon, color: "text-blue-600", bg: "bg-blue-50" },
        { title: "Smart Catalog", href: "/products/smart-catalog", desc: "Share rich media catalogs and track exactly what your buyers are viewing", icon: BuildingStorefrontIcon, color: "text-purple-600", bg: "bg-purple-50" },
        { title: "AI Lead Scoring", href: "/products/ai-lead-scoring", desc: "Automatically rank leads based on engagement and buying intent", icon: CpuChipIcon, color: "text-indigo-600", bg: "bg-indigo-50" },
    ],
    useCases: {
        industries: [
            { title: "Real Estate", desc: "Automate property listings and lead follow-ups", icon: BuildingOfficeIcon },
            { title: "Tech Startups", desc: "Scale your user acquisition and onboarding flows", icon: RocketLaunchIcon },
            { title: "Healthcare", desc: "Manage patient inquiries and appointment scheduling", icon: ShieldCheckIcon },
            { title: "Retail", desc: "Drive repeat purchases with personalized WhatsApp offers", icon: BuildingStorefrontIcon },
        ],
        activities: [
            { title: "Lead Generation", desc: "Capture leads instantly from ads directly into WhatsApp", icon: BoltIcon },
            { title: "Sales Automation", desc: "Automate your sales pipeline and smart follow-ups", icon: ArrowTrendingUpIcon },
            { title: "Customer Success", desc: "Provide 24/7 automated support and proactive updates", icon: HeartIcon },
        ]
    }
};

function NavDropdown({ title, children, isOpen, onMouseEnter, onMouseLeave }) {
    return (
        <div className="relative h-full flex items-center" onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave}>
            <button className={`flex items-center space-x-1 h-full text-[15px] font-medium transition-colors ${isOpen ? 'text-blue-600' : 'text-slate-600 hover:text-blue-600'}`}>
                <span>{title}</span>
                <ChevronDownIcon className={`h-4 w-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            <AnimatePresence>
                {isOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 10 }}
                            className="absolute top-[80%] left-0 w-[640px] bg-white rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.15)] border border-slate-100 p-8 z-[110]"
                        >
                            {children}
                        </motion.div>
                        <div className="absolute top-full left-0 w-full h-8 z-[105]"></div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
}

export default function LandingLayout({ children }) {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [activeDropdown, setActiveDropdown] = useState(null);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <div className="min-h-screen bg-white text-slate-900 font-poppins selection:bg-blue-100">
            {/* ===== FULL NAVBAR ===== */}
            <nav className={`fixed top-0 w-full z-[100] transition-all duration-300 h-20 flex items-center ${scrolled ? 'bg-white shadow-md border-b border-slate-100' : 'bg-white/95 backdrop-blur-md'}`}>
                <div className="max-w-7xl mx-auto px-6 w-full flex items-center justify-between h-full">
                    <div className="flex items-center space-x-12 h-full">
                        <Link href="/" className="flex items-center space-x-2">
                            <img src="/logo.svg" alt="RealNext" className="h-12 md:h-16 w-auto transform transition-transform hover:scale-105" />
                        </Link>
                        <div className="hidden lg:flex items-center space-x-8 h-full">
                            <NavDropdown
                                title="Products"
                                isOpen={activeDropdown === 'products'}
                                onMouseEnter={() => setActiveDropdown('products')}
                                onMouseLeave={() => setActiveDropdown(null)}
                            >
                                <div className="grid grid-cols-2 gap-4">
                                    {megaMenuData.products.map((item, i) => (
                                        <Link key={i} href={item.href || '#'} className="flex items-start space-x-4 p-3 rounded-xl hover:bg-slate-50 transition-colors group">
                                            <div className={`${item.bg} ${item.color} h-10 w-10 rounded-xl flex items-center justify-center flex-shrink-0`}>
                                                <item.icon className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <div className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors text-sm">{item.title}</div>
                                                <div className="text-xs text-slate-500 leading-relaxed mt-0.5">{item.desc}</div>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            </NavDropdown>
                            <NavDropdown
                                title="Use Cases"
                                isOpen={activeDropdown === 'useCases'}
                                onMouseEnter={() => setActiveDropdown('useCases')}
                                onMouseLeave={() => setActiveDropdown(null)}
                            >
                                <div className="grid grid-cols-2 gap-8">
                                    <div>
                                        <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">By Industry</div>
                                        <div className="space-y-3">
                                            {megaMenuData.useCases.industries.map((item, i) => (
                                                <Link key={i} href={`/industry/${item.title.toLowerCase().replace(' ', '-')}`} className="flex items-center space-x-3 p-2 rounded-lg hover:bg-slate-50 group">
                                                    <item.icon className="h-5 w-5 text-slate-400 group-hover:text-blue-600" />
                                                    <div>
                                                        <div className="font-medium text-sm text-slate-900">{item.title}</div>
                                                        <div className="text-xs text-slate-500">{item.desc}</div>
                                                    </div>
                                                </Link>
                                            ))}
                                        </div>
                                    </div>
                                    <div>
                                        <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">By Activity</div>
                                        <div className="space-y-3">
                                            {megaMenuData.useCases.activities.map((item, i) => (
                                                <a key={i} href="#" className="flex items-center space-x-3 p-2 rounded-lg hover:bg-slate-50 group">
                                                    <item.icon className="h-5 w-5 text-slate-400 group-hover:text-blue-600" />
                                                    <div>
                                                        <div className="font-medium text-sm text-slate-900">{item.title}</div>
                                                        <div className="text-xs text-slate-500">{item.desc}</div>
                                                    </div>
                                                </a>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </NavDropdown>
                            <NavDropdown
                                title="Company"
                                isOpen={activeDropdown === 'company'}
                                onMouseEnter={() => setActiveDropdown('company')}
                                onMouseLeave={() => setActiveDropdown(null)}
                            >
                                <div className="grid grid-cols-2 gap-4">
                                    {[
                                        { title: "About Us", desc: "Our story, mission, and the team driving growth.", href: "/about-us" },
                                        { title: "Careers", desc: "Help build the future of sales automation.", href: "/careers" },
                                        { title: "Contact", desc: "Get in touch with our sales and support team.", href: "/contact" },
                                        { title: "Pricing", desc: "Transparent pricing for every stage of growth.", href: "/pricing" },
                                    ].map((item, i) => (
                                        <Link key={i} href={item.href} className="p-3 rounded-xl hover:bg-slate-50 transition-colors group">
                                            <div className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors text-sm">{item.title}</div>
                                            <div className="text-xs text-slate-500 mt-0.5">{item.desc}</div>
                                        </Link>
                                    ))}
                                </div>
                            </NavDropdown>
                            <Link href="/pricing" className="text-[15px] font-medium text-slate-600 hover:text-blue-600 transition-colors">
                                Pricing
                            </Link>
                        </div>
                    </div>
                    <div className="flex items-center space-x-4">
                        <div className="hidden lg:flex space-x-3">
                            <Link href="/auth/login">
                                <Button variant="ghost" className="text-slate-600 hover:text-blue-600">Sign In</Button>
                            </Link>
                            <Link href="/auth/register">
                                <Button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-blue-600/20 transition-all hover:scale-105">
                                    Get Started Free
                                </Button>
                            </Link>
                        </div>
                        <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100">
                            {isMenuOpen ? <XMarkIcon className="h-6 w-6" /> : <Bars3Icon className="h-6 w-6" />}
                        </button>
                    </div>
                </div>
                {/* Mobile Menu */}
                <AnimatePresence>
                    {isMenuOpen && (
                        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="absolute top-20 left-0 w-full bg-white border-b border-slate-100 shadow-xl z-[100] p-6 space-y-4 lg:hidden">
                            {megaMenuData.products.map((item, i) => (
                                <Link key={i} href={item.href || '#'} onClick={() => setIsMenuOpen(false)} className="flex items-center space-x-3 p-3 rounded-xl hover:bg-slate-50">
                                    <div className={`${item.bg} ${item.color} h-8 w-8 rounded-lg flex items-center justify-center`}><item.icon className="h-4 w-4" /></div>
                                    <span className="font-medium text-slate-700">{item.title}</span>
                                </Link>
                            ))}
                            <div className="pt-4 border-t border-slate-100 flex flex-col gap-3">
                                <Link href="/pricing" onClick={() => setIsMenuOpen(false)} className="text-center font-medium text-slate-600 p-3 rounded-xl hover:bg-slate-50">Pricing</Link>
                                <Link href="/auth/register"><Button className="w-full bg-blue-600 text-white">Get Started Free</Button></Link>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </nav>

            {/* ===== PAGE CONTENT ===== */}
            <main className="pt-20">
                {children}
            </main>

            {/* ===== CTA STRIP ===== */}
            <section className="py-24 bg-blue-600 text-white">
                <div className="max-w-5xl mx-auto px-6 text-center">
                    <h2 className="text-4xl md:text-5xl font-black mb-6 tracking-tight">Ready to dominate your market?</h2>
                    <p className="text-blue-100 text-lg mb-10 max-w-2xl mx-auto font-medium">
                        Join 10,000+ revenue teams using RealNext to automate outreach, close deals faster, and grow revenue — on WhatsApp.
                    </p>
                    <div className="flex flex-col sm:flex-row justify-center gap-4">
                        <Link href="/auth/register">
                            <Button className="bg-white hover:bg-slate-50 text-blue-600 px-10 py-4 rounded-xl text-lg font-bold transition-transform hover:-translate-y-1 shadow-xl">
                                Start Free Trial
                            </Button>
                        </Link>
                        <Button variant="outline" className="border-white/30 text-white hover:bg-white/10 px-10 py-4 rounded-xl text-lg font-bold">
                            Book a Demo
                        </Button>
                    </div>
                </div>
            </section>

            {/* ===== FULL FOOTER ===== */}
            <footer className="py-20 border-t border-slate-100 bg-white">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-12 mb-20">
                        <div className="col-span-2 lg:col-span-2">
                            <Link href="/" className="mb-8 inline-block">
                                <img src="/logo.svg" alt="RealNext" className="h-10 w-auto" />
                            </Link>
                            <p className="text-slate-500 max-w-xs leading-relaxed mb-8">
                                The world's most intelligent Lead Management System powered by automated WhatsApp interactions.
                            </p>
                        </div>
                        <div>
                            <h4 className="font-bold text-slate-900 mb-6">Product</h4>
                            <ul className="space-y-4 text-sm font-medium text-slate-500">
                                <li><Link href="/products/whatsapp-marketing" className="hover:text-blue-600">WhatsApp Marketing</Link></li>
                                <li><Link href="/products/lead-management-system" className="hover:text-blue-600">LMS Platform</Link></li>
                                <li><Link href="/products/smart-catalog" className="hover:text-blue-600">Smart Catalog</Link></li>
                                <li><Link href="/products/ai-lead-scoring" className="hover:text-blue-600">AI Scoring</Link></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-bold text-slate-900 mb-6">Company</h4>
                            <ul className="space-y-4 text-sm font-medium text-slate-500">
                                <li><Link href="/about-us" className="hover:text-blue-600">About Us</Link></li>
                                <li><Link href="/careers" className="hover:text-blue-600">Careers</Link></li>
                                <li><Link href="/contact" className="hover:text-blue-600">Contact</Link></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-bold text-slate-900 mb-6">Resources</h4>
                            <ul className="space-y-4 text-sm font-medium text-slate-500">
                                <li><a href="#" className="hover:text-blue-600">Blog</a></li>
                                <li><a href="#" className="hover:text-blue-600">API Docs</a></li>
                                <li><Link href="/pricing" className="hover:text-blue-600">Pricing</Link></li>
                                <li><a href="#" className="hover:text-blue-600">Support</a></li>
                            </ul>
                        </div>
                    </div>
                    <div className="pt-12 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-8">
                        <span className="text-slate-400 text-sm font-medium">© 2026 RealNext. All rights reserved. Made for high-performance teams.</span>
                        <div className="flex items-center space-x-8 text-sm font-medium text-slate-500">
                            <a href="#" className="hover:text-blue-600 transition-colors">Privacy Policy</a>
                            <a href="#" className="hover:text-blue-600 transition-colors">Terms of Service</a>
                        </div>
                    </div>
                </div>
            </footer>

            {/* Floating Chat Button */}
            <div className="fixed bottom-8 right-8 z-[200]">
                <button className="h-16 w-16 bg-blue-600 text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all">
                    <ChatBubbleLeftRightIcon className="h-8 w-8" />
                </button>
            </div>
        </div>
    );
}
