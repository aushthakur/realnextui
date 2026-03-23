import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { authAPI } from '../../utils/api';
import toast from 'react-hot-toast';
import {
    ArrowLeftIcon,
    SparklesIcon,
    BuildingOfficeIcon,
    GlobeAltIcon,
    UserIcon,
    CheckCircleIcon
} from '@heroicons/react/24/outline';

const INDUSTRIES = [
    "Real Estate", "Financial Services", "Technology",
    "Healthcare", "Education", "Retail", "Other"
];

const SIZES = [
    "1 to 5", "6 to 25", "26 to 50",
    "51 to 200", "201 to 1000", "1000+"
];

const ROLES = [
    "Owner", "Executive Team", "Manager", "Employee",
    "Student", "Intern", "Freelancer", "Other"
];

export default function Onboarding() {
    const [step, setStep] = useState(1); // 1 = role, 2 = website, 3 = confirmation, 4 = success
    const [loading, setLoading] = useState(false);
    const [isExtracting, setIsExtracting] = useState(false);
    const [isMounted, setIsMounted] = useState(false);

    const { user } = useAuth();
    const router = useRouter();

    useEffect(() => {
        setIsMounted(true);
    }, []);

    const [formData, setFormData] = useState({
        industry: '',
        companySize: '',
        companyName: '',
        website: '',
        role: ''
    });

    // Also pre-fill company name if user context arrives late
    useEffect(() => {
        if (user) {
            setFormData(prev => ({
                ...prev,
                companyName: prev.companyName || user.client?.name || user.company_name || ''
            }));
        }
    }, [user]);

    const handleNext = async () => {
        if (step === 2) {
            if (!formData.website) {
                toast.error('Please enter your company website.');
                return;
            }
            // Trigger AI Extraction
            setIsExtracting(true);
            try {
                const response = await authAPI.extractCompanyInfo(formData.website);
                if (response.data.success && response.data.data) {
                    const aiData = response.data.data;
                    setFormData(prev => ({
                        ...prev,
                        companyName: aiData.companyName || prev.companyName,
                        industry: aiData.industry || prev.industry,
                        companySize: aiData.companySize || prev.companySize
                    }));
                    if (aiData.error) {
                        toast.error("We couldn't fetch details automatically, but you can fill them manually.");
                    } else {
                        toast.success("AI fetched your company details!");
                    }
                }
            } catch (error) {
                console.error("Extraction error:", error);
                toast.error("Could not fetch details automatically.");
            } finally {
                setIsExtracting(false);
                setStep(3);
            }
        } else if (step === 3) {
            if (!formData.industry || !formData.companySize || !formData.companyName) {
                toast.error('Please fill in all required fields.');
                return;
            }
            setLoading(true);
            try {
                const response = await authAPI.completeOnboarding(formData);
                if (response.data.success) {
                    setStep(4);
                } else {
                    toast.error('Failed to save settings.');
                }
            } catch (error) {
                toast.error('An error occurred while saving.');
            } finally {
                setLoading(false);
            }
        }
    };

    const handleBack = () => {
        if (step > 1 && step < 4) {
            setStep(step - 1);
        }
    };

    const handleRoleSelection = (selectedRole) => {
        setFormData(prev => ({ ...prev, role: selectedRole }));
        setStep(2);
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    if (!isMounted) return null;

    return (
        <div className="min-h-screen bg-[#07090D] flex items-center justify-center p-6 relative overflow-hidden font-sans selection:bg-primary/30">
            {/* Immersive Background Mesh */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <motion.div
                    animate={{ x: [0, -100, 50, 0], y: [0, 50, -100, 0], rotate: [0, -90, -180, 0], scale: [1, 1.2, 0.8, 1] }}
                    transition={{ duration: 35, repeat: Infinity, ease: "linear" }}
                    className="absolute -top-[20%] -left-[20%] w-[1000px] h-[1000px] bg-purple-600/20 blur-[180px] rounded-full mix-blend-screen"
                ></motion.div>
                <motion.div
                    animate={{ x: [0, 100, -50, 0], y: [0, -100, 50, 0], rotate: [0, 90, 180, 0], scale: [1, 1.3, 0.9, 1] }}
                    transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                    className="absolute -bottom-[20%] -right-[20%] w-[1100px] h-[1100px] bg-primary/20 blur-[180px] rounded-full mix-blend-screen"
                ></motion.div>
            </div>

            <div className="w-full max-w-4xl relative z-10 my-16">
                <motion.div
                    initial={{ opacity: 0, scale: 0.98, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    className="relative"
                >
                    <div className="absolute -inset-[1px] bg-gradient-to-br from-white/20 via-transparent to-primary/20 rounded-[4rem] p-[1px] opacity-50"></div>

                    <div className="relative bg-[#0E1117]/80 backdrop-blur-[120px] rounded-[4rem] shadow-[0_0_100px_-20px_rgba(0,0,0,0.8)] p-12 md:p-20 border border-white/10 overflow-hidden min-h-[500px] flex items-center justify-center">
                        <div className="absolute inset-0 opacity-[0.03] pointer-events-none"
                            style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '32px 32px' }}></div>

                        <div className="relative z-10 w-full text-center">
                            <AnimatePresence mode="wait">
                                {step === 1 && (
                                    <motion.div key="step-1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                                        <h1 className="text-4xl md:text-5xl font-black text-white mb-4 tracking-tighter italic">Which best describes your role?</h1>
                                        <p className="text-gray-400 font-medium mb-12">Select your primary function to personalize your experience.</p>
                                        <div className="grid grid-cols-2 gap-4 max-w-2xl mx-auto">
                                            {ROLES.map(role => (
                                                <button
                                                    key={role}
                                                    onClick={() => handleRoleSelection(role)}
                                                    className={`px-6 py-5 rounded-2xl border text-sm font-bold transition-all duration-300 ${formData.role === role ? 'bg-primary border-primary text-black' : 'bg-white/[0.02] border-white/10 text-gray-300 hover:border-white/20'}`}
                                                >
                                                    {role}
                                                </button>
                                            ))}
                                        </div>
                                    </motion.div>
                                )}

                                {step === 2 && (
                                    <motion.div key="step-2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                                        <GlobeAltIcon className="w-16 h-16 text-primary mx-auto mb-6" />
                                        <h1 className="text-4xl md:text-5xl font-black text-white mb-4 tracking-tighter italic">What's your company website?</h1>
                                        <p className="text-gray-400 font-medium mb-12">We'll use this to safely fetch some public details using AI.</p>
                                        <div className="max-w-md mx-auto relative group">
                                            <input
                                                type="text"
                                                name="website"
                                                value={formData.website}
                                                onChange={handleChange}
                                                placeholder="example.com"
                                                className="w-full bg-white/[0.03] border border-white/10 rounded-2xl p-5 text-center text-xl text-white outline-none focus:border-primary/50 transition-all font-bold tracking-tight"
                                            />
                                            <div className="absolute -bottom-10 left-0 right-0 text-[10px] text-gray-500 font-bold uppercase tracking-[0.2em]">Press Continue to let AI analyze</div>
                                        </div>
                                        <div className="mt-20 flex justify-between items-center max-w-md mx-auto">
                                            <button onClick={handleBack} className="text-gray-500 font-bold hover:text-white transition-colors">BACK</button>
                                            <button
                                                onClick={handleNext}
                                                disabled={isExtracting}
                                                className="bg-primary text-black font-black uppercase tracking-widest px-10 py-4 rounded-full hover:scale-105 transition-all shadow-glow flex items-center gap-2"
                                            >
                                                {isExtracting ? (
                                                    <>
                                                        <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
                                                        Analyzing...
                                                    </>
                                                ) : "Continue"}
                                            </button>
                                        </div>
                                    </motion.div>
                                )}

                                {step === 3 && (
                                    <motion.div key="step-3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                                        <div className="inline-flex items-center space-x-2 bg-primary/10 px-4 py-1.5 rounded-full border border-primary/20 mb-6">
                                            <SparklesIcon className="w-4 h-4 text-primary" />
                                            <span className="text-[10px] font-black text-primary uppercase tracking-widest">AI Confirmation</span>
                                        </div>
                                        <h1 className="text-4xl md:text-5xl font-black text-white mb-4 tracking-tighter italic">Does this look right?</h1>
                                        <p className="text-gray-400 font-medium mb-12">Our AI agent discovered these details for you.</p>

                                        <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto text-left">
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Industry</label>
                                                <select name="industry" value={formData.industry} onChange={handleChange} className="w-full bg-white/[0.03] border border-white/10 rounded-2xl p-4 text-white outline-none focus:border-primary/50">
                                                    <option value="" disabled className="bg-[#0E1117]">Select Industry</option>
                                                    {INDUSTRIES.map(i => <option key={i} value={i} className="bg-[#0E1117]">{i}</option>)}
                                                </select>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Company Size</label>
                                                <select name="companySize" value={formData.companySize} onChange={handleChange} className="w-full bg-white/[0.03] border border-white/10 rounded-2xl p-4 text-white outline-none focus:border-primary/50">
                                                    <option value="" disabled className="bg-[#0E1117]">Select Size</option>
                                                    {SIZES.map(s => <option key={s} value={s} className="bg-[#0E1117]">{s}</option>)}
                                                </select>
                                            </div>
                                            <div className="md:col-span-2 space-y-2">
                                                <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Company Name</label>
                                                <input name="companyName" value={formData.companyName} onChange={handleChange} className="w-full bg-white/[0.03] border border-white/10 rounded-2xl p-4 text-white outline-none focus:border-primary/50" />
                                            </div>
                                        </div>

                                        <div className="mt-16 flex justify-between items-center max-w-2xl mx-auto">
                                            <button onClick={handleBack} className="text-gray-500 font-bold hover:text-white transition-colors">BACK</button>
                                            <button onClick={handleNext} disabled={loading} className="bg-white text-black font-black uppercase tracking-widest px-10 py-4 rounded-full transition-all flex items-center gap-2">
                                                {loading ? <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin"></div> : "Yes, Perfect"}
                                            </button>
                                        </div>
                                    </motion.div>
                                )}

                                {step === 4 && (
                                    <motion.div key="step-4" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="space-y-8">
                                        <div className="w-24 h-24 bg-green-500/20 rounded-full flex items-center justify-center mx-auto border border-green-500/30">
                                            <CheckCircleIcon className="w-12 h-12 text-green-500" />
                                        </div>
                                        <h1 className="text-5xl md:text-7xl font-black text-white tracking-tighter italic">You are right here.</h1>
                                        <p className="text-gray-400 font-medium max-w-sm mx-auto">Your portal is ready. We've optimized the dashboard specifically for your profile.</p>
                                        <button
                                            onClick={() => router.push('/dashboard')}
                                            className="bg-primary text-black font-black uppercase tracking-widest px-12 py-5 rounded-full hover:scale-105 transition-all shadow-glow"
                                        >
                                            Enter Workspace
                                        </button>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </motion.div>
            </div>

            <style jsx global>{`
                .shadow-glow { box-shadow: 0 0 40px -10px var(--tw-colors-primary); }
                select {
                  background-image: url("data:image/svg+xml;utf8,<svg fill='white' height='24' viewBox='0 0 24 24' width='24' xmlns='http://www.w3.org/2000/svg'><path d='M7 10l5 5 5-5z'/><path d='M0 0h24v24H0z' fill='none'/></svg>");
                  background-repeat: no-repeat;
                  background-position: right 1rem center;
                }
                ::placeholder { color: #4B5563; font-weight: 600; }
            `}</style>
        </div>
    );
}
