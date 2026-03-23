import Link from 'next/link';
import { motion } from 'framer-motion';
import { Button } from '../components/ui/Button';

export default function Careers() {
    const positions = [
        { title: "Senior React Engineer", dept: "Engineering", location: "Bangalore / Remote", type: "Full-time" },
        { title: "Product Manager (LMS)", dept: "Product", location: "Bangalore", type: "Full-time" },
        { title: "Enterprise Account Executive", dept: "Sales", location: "Mumbai / Delhi", type: "Full-time" },
        { title: "Growth Marketing Lead", dept: "Marketing", location: "Remote", type: "Full-time" }
    ];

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

            <section className="pt-40 pb-20 px-6 bg-slate-50 relative overflow-hidden">
                <div className="max-w-7xl mx-auto text-center">
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
                        <h1 className="text-5xl lg:text-7xl font-black text-slate-900 leading-[1.05] mb-6 tracking-tight">
                            Build the future of <br /> <span className="text-blue-600">revenue automation.</span>
                        </h1>
                        <p className="text-lg text-slate-600 mb-10 leading-relaxed max-w-2xl mx-auto">
                            Join a high-performance team dedicated to eliminating friction in high-ticket sales.
                        </p>
                    </motion.div>
                </div>
            </section>

            <section className="py-24 px-6 bg-white">
                <div className="max-w-5xl mx-auto">
                    <div className="flex items-center justify-between mb-12">
                        <h2 className="text-3xl font-bold">Open Roles</h2>
                        <span className="bg-blue-100 text-blue-600 px-4 py-1.5 rounded-full text-sm font-bold">{positions.length} Positions</span>
                    </div>
                    <div className="space-y-4">
                        {positions.map((pos, i) => (
                            <div key={i} className="group p-6 rounded-2xl border border-slate-200 hover:border-blue-500 hover:shadow-lg transition-all bg-white flex flex-col md:flex-row md:items-center justify-between gap-6 cursor-pointer">
                                <div>
                                    <div className="flex items-center space-x-3 mb-2">
                                        <span className="text-sm font-bold text-slate-500 uppercase tracking-widest">{pos.dept}</span>
                                        <span className="h-1 w-1 bg-slate-300 rounded-full"></span>
                                        <span className="text-sm text-slate-500 font-medium">{pos.type}</span>
                                    </div>
                                    <h3 className="text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{pos.title}</h3>
                                </div>
                                <div className="flex items-center space-x-6">
                                    <span className="text-slate-500 font-medium flex items-center"><svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>{pos.location}</span>
                                    <Button className="bg-slate-100 hover:bg-blue-600 text-slate-900 group-hover:text-white transition-all font-bold px-6 py-2 rounded-lg">Apply</Button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <footer className="py-8 border-t border-slate-200 bg-white text-center">
                <p className="text-slate-500 text-sm">© 2026 RealNext Careers.</p>
            </footer>
        </div>
    );
}
