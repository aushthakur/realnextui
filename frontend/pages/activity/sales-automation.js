import Link from 'next/link';
import { motion } from 'framer-motion';
import { Button } from '../../components/ui/Button';

export default function IndustryTemplate() {
    return (
        <div className="min-h-screen bg-white text-slate-900 font-poppins selection:bg-blue-100">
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

            <section className="pt-40 pb-20 px-6 bg-slate-50 min-h-[70vh] flex items-center justify-center">
                <div className="max-w-2xl mx-auto text-center">
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6 }}>
                        <div className="inline-flex items-center space-x-2 text-blue-600 font-bold mb-6 bg-blue-50 px-4 py-1.5 rounded-full text-sm">
                            <span>Industry Solutions</span>
                        </div>
                        <h1 className="text-4xl lg:text-5xl font-black text-slate-900 leading-[1.1] mb-6 tracking-tight">
                            Tailored workflows for <br /> <span className="text-blue-600">your specific market.</span>
                        </h1>
                        <p className="text-lg text-slate-600 mb-10 leading-relaxed mx-auto border bg-white p-6 rounded-2xl shadow-sm">
                            This industry-specific page is currently undergoing a content update to highlight our new WhatsApp Marketing and LMS features. Please check back soon!
                        </p>
                        <div className="flex justify-center gap-4">
                            <Link href="/products/whatsapp-marketing">
                                <Button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-xl font-bold shadow-lg shadow-blue-600/20">
                                    Explore Core Products
                                </Button>
                            </Link>
                        </div>
                    </motion.div>
                </div>
            </section>

            <footer className="py-8 border-t border-slate-200 bg-white text-center">
                <p className="text-slate-500 text-sm">© 2026 RealNext Industry Solutions.</p>
            </footer>
        </div>
    );
}
