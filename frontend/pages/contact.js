import Link from 'next/link';
import { motion } from 'framer-motion';
import { Button } from '../components/ui/Button';
import { EnvelopeIcon, MapPinIcon, PhoneIcon } from '@heroicons/react/24/outline';

export default function Contact() {
    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 font-poppins selection:bg-blue-100">
            <nav className="fixed top-0 w-full z-50 bg-white/90 backdrop-blur-md shadow-sm h-20 flex items-center border-b border-slate-100">
                <div className="max-w-7xl mx-auto px-6 w-full flex items-center justify-between">
                    <Link href="/" className="flex items-center space-x-2">
                        <img src="/logo.png" alt="RealNext" className="h-10 w-auto" />
                    </Link>
                    <Link href="/">
                        <Button variant="outline" className="text-slate-600 hover:bg-slate-50 border-slate-200">
                            Back to Home
                        </Button>
                    </Link>
                </div>
            </nav>

            <section className="pt-40 pb-24 px-6 relative overflow-hidden">
                <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-16">
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }} className="flex flex-col justify-center">
                        <h1 className="text-5xl lg:text-7xl font-black text-slate-900 leading-[1.1] mb-8 tracking-tight">
                            Let's talk <br /> <span className="text-blue-600">revenue.</span>
                        </h1>
                        <p className="text-xl text-slate-600 mb-12 leading-relaxed max-w-lg">
                            Whether you need a custom enterprise solution or just have a quick question about our LMS, our team is ready to assist.
                        </p>
                        <div className="space-y-6">
                            <div className="flex items-start space-x-4">
                                <div className="h-12 w-12 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 shrink-0">
                                    <EnvelopeIcon className="h-6 w-6" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg text-slate-800">Email Us</h3>
                                    <p className="text-slate-500">hello@realnext.in</p>
                                </div>
                            </div>
                            <div className="flex items-start space-x-4">
                                <div className="h-12 w-12 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 shrink-0">
                                    <MapPinIcon className="h-6 w-6" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg text-slate-800">Visit HQ</h3>
                                    <p className="text-slate-500">Bangalore, India</p>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
                        <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100">
                            <form className="space-y-6">
                                <div className="grid grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-2">First Name</label>
                                        <input type="text" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all" placeholder="John" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-2">Last Name</label>
                                        <input type="text" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all" placeholder="Doe" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">Work Email</label>
                                    <input type="email" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all" placeholder="john@company.com" />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">How can we help?</label>
                                    <textarea rows="4" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none" placeholder="Tell us about your sales goals..."></textarea>
                                </div>
                                <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-4 font-bold text-lg">Send Message</Button>
                            </form>
                        </div>
                    </motion.div>
                </div>
            </section>

            <footer className="py-8 border-t border-slate-200 bg-white text-center">
                <p className="text-slate-500 text-sm">© 2026 RealNext Contacts.</p>
            </footer>
        </div>
    );
}
