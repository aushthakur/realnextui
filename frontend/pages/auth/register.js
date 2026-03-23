import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';
import {
  ArrowLeftIcon,
  ChatBubbleLeftRightIcon,
  EyeIcon,
  EyeSlashIcon,
  CheckCircleIcon,
  UserIcon,
  EnvelopeIcon,
  BuildingOfficeIcon,
  PhoneIcon,
  LockClosedIcon,
  SparklesIcon,
  ShieldCheckIcon,
  IdentificationIcon,
  CheckIcon
} from '@heroicons/react/24/outline';
import { Button } from '../../components/ui/Button';

export default function Register() {
  const [step, setStep] = useState(1); // 1: Details, 2: OTP
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    businessName: '',
    whatsappNumber: '',
    password: '',
    confirmPassword: ''
  });
  const [otpCode, setOtpCode] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const { register, sendOtp } = useAuth();
  const router = useRouter();

  // Countdown timer for resend OTP
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleNextStep = async (e) => {
    e.preventDefault();

    // 1. Name Validation (Backend: 2-100 characters)
    if (formData.name.trim().length < 2 || formData.name.trim().length > 100) {
      toast.error('Full Name must be between 2 and 100 characters');
      return;
    }

    // 2. Email Validation (Basic)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast.error('Please enter a valid email address');
      return;
    }

    // 3. WhatsApp Number Validation (Backend: /^[\d\s+()-]+$/)
    const phoneRegex = /^[\d\s+()-]+$/;
    if (!phoneRegex.test(formData.whatsappNumber)) {
      toast.error('Please enter a valid WhatsApp number');
      return;
    }

    // 4. Password Validation (Backend: 8+ chars, upper, lower, number)
    const password = formData.password;
    if (password.length < 8) {
      toast.error('Password must be at least 8 characters long');
      return;
    }
    if (!/[a-z]/.test(password)) {
      toast.error('Password must contain at least one lowercase letter');
      return;
    }
    if (!/[A-Z]/.test(password)) {
      toast.error('Password must contain at least one uppercase letter');
      return;
    }
    if (!/[0-9]/.test(password)) {
      toast.error('Password must contain at least one number');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    setOtpLoading(true);
    try {
      const result = await sendOtp(formData.email);
      if (result.success) {
        toast.success('Verification code sent to your email!');
        setStep(2);
        setCountdown(60);
      } else {
        toast.error(result.error);
      }
    } catch (error) {
      toast.error('Failed to send verification code');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (countdown > 0) return;

    setOtpLoading(true);
    try {
      const result = await sendOtp(formData.email);
      if (result.success) {
        toast.success('New verification code sent!');
        setCountdown(60);
      } else {
        toast.error(result.error);
      }
    } catch (error) {
      toast.error('Failed to resend code');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleOtpChange = (element, index) => {
    if (isNaN(element.value)) return false;

    const newOtp = [...otpCode];
    newOtp[index] = element.value;
    setOtpCode(newOtp);

    // Focus next input
    if (element.nextSibling && element.value !== '') {
      element.nextSibling.focus();
    }
  };

  const handleOtpKeyDown = (e, index) => {
    if (e.key === 'Backspace') {
      if (otpCode[index] === '' && e.target.previousSibling) {
        e.target.previousSibling.focus();
      }
    }
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();

    const finalOtp = otpCode.join('');
    if (finalOtp.length < 6) {
      toast.error('Please enter the 6-digit verification code');
      return;
    }

    setLoading(true);

    try {
      const result = await register({
        name: formData.name,
        email: formData.email,
        company_name: formData.businessName,
        phone: formData.whatsappNumber,
        password: formData.password,
        otp_code: finalOtp
      });

      if (result.success) {
        setShowSuccess(true);
        setLoading(false);
        // Delay redirect to show success animation
        setTimeout(() => {
          router.push('/auth/onboarding');
        }, 2000);
      } else {
        toast.error(result.error);
      }
    } catch (error) {
      toast.error('An unexpected error occurred');
    } finally {
      // Don't disable loading here if success is shown
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const passwordStrength = (password) => {
    if (password.length === 0) return { score: 0, label: '', color: 'bg-gray-800' };
    if (password.length < 6) return { score: 1, label: 'Weak', color: 'bg-red-500' };
    if (password.length < 8) return { score: 2, label: 'Fair', color: 'bg-yellow-500' };
    if (password.length < 12) return { score: 3, label: 'Good', color: 'bg-blue-500' };
    return { score: 4, label: 'Strong', color: 'bg-green-500' };
  };

  const strength = passwordStrength(formData.password);

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 relative overflow-hidden font-sans selection:bg-blue-100">
      <AnimatePresence>
        {(loading || otpLoading || showSuccess) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-white/80 backdrop-blur-xl"
          >
            <div className="text-center px-6">
              {(loading || otpLoading) && !showSuccess && (
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="flex flex-col items-center"
                >
                  <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin mb-6" />
                  <p className="text-primary font-black uppercase tracking-[0.4em] text-[10px] animate-pulse">
                    {otpLoading ? 'Generating Secure Code' : 'Finalizing Account'}
                  </p>
                </motion.div>
              )}
              {showSuccess && (
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="flex flex-col items-center"
                >
                  <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-6 border border-primary/20 shadow-glow relative">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", damping: 12, stiffness: 200, delay: 0.2 }}
                    >
                      <CheckIcon className="w-10 h-10 text-primary" />
                    </motion.div>
                  </div>
                  <h2 className="text-2xl font-black text-slate-900 uppercase tracking-[0.3em] mb-2 font-display">Account Created</h2>
                  <p className="text-slate-500 font-bold uppercase tracking-[0.2em] text-[10px]">Initializing Profile</p>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Immersive Background Mesh */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <motion.div
          animate={{
            x: [0, -80, 40, 0],
            y: [0, 40, -80, 0],
            scale: [1, 1.1, 0.9, 1]
          }}
          transition={{ duration: 35, repeat: Infinity, ease: "linear" }}
          className="absolute -top-[10%] -left-[10%] w-[600px] h-[600px] bg-indigo-50/40 blur-[120px] rounded-full"
        ></motion.div>
        <motion.div
          animate={{
            x: [0, 80, -40, 0],
            y: [0, -80, 40, 0],
            scale: [1, 1.15, 0.85, 1]
          }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute -bottom-[10%] -right-[10%] w-[700px] h-[700px] bg-blue-100/40 blur-[120px] rounded-full"
        ></motion.div>
      </div>

      <div className="w-full max-w-2xl relative z-10 my-4 md:my-8">
        {/* Premium Back Navigation */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12 flex justify-center"
        >
          <button
            onClick={() => step === 2 ? setStep(1) : router.push('/')}
            className="group flex items-center space-x-3 px-6 py-2 rounded-full border border-slate-200 bg-white shadow-soft hover:shadow-md transition-all duration-300"
          >
            <ArrowLeftIcon className="h-4 w-4 text-slate-400 group-hover:text-primary transition-colors" />
            <span className="text-[10px] font-black text-slate-500 group-hover:text-slate-900 uppercase tracking-[0.4em]">
              {step === 2 ? 'Return to Form' : 'Return to Core'}
            </span>
          </button>
        </motion.div>

        {/* Extreme Glass Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className="relative"
        >
          <div className="absolute -inset-[1px] bg-gradient-to-br from-blue-500/10 via-transparent to-primary/10 rounded-[2.5rem] p-[1px] opacity-50"></div>

          <div className="relative bg-white/95 backdrop-blur-xl rounded-[2.5rem] shadow-2xl p-8 sm:p-12 border border-slate-100 overflow-hidden">
            <div className="absolute inset-0 opacity-[0.05] pointer-events-none"
              style={{ backgroundImage: 'radial-gradient(circle, #1D7EF2 1px, transparent 1px)', backgroundSize: '28px 28px' }}></div>

            <div className="relative z-10">
              <AnimatePresence mode="wait">
                {step === 1 ? (
                  <motion.div
                    key="step-1"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.4 }}
                  >
                    {/* Branding Section */}
                    <div className="text-center mb-10 md:mb-12">
                      <motion.div
                        whileHover={{ scale: 1.05, rotate: -5 }}
                        className="mx-auto h-14 w-14 md:h-16 md:w-16 bg-gradient-to-br from-primary via-orange-500 to-purple-600 rounded-xl md:rounded-2xl flex items-center justify-center shadow-[0_0_40px_-10px_rgba(255,122,0,0.4)] mb-6 md:mb-8 p-0.5"
                      >
                        <div className="w-full h-full bg-white rounded-[1.2rem] flex items-center justify-center">
                          <IdentificationIcon className="h-8 w-8 text-primary" />
                        </div>
                      </motion.div>
                      <h1 className="text-3xl font-black text-slate-900 mb-3 tracking-tighter uppercase leading-none">Create Account</h1>
                      <p className="text-slate-400 font-bold text-[9px] uppercase tracking-[0.4em] opacity-80">
                        Join the RealNext Network
                      </p>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleNextStep} className="space-y-6 md:space-y-8">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-8">
                        <InputField
                          id="name"
                          label="Full Name"
                          icon={UserIcon}
                          placeholder="Your Full Name"
                          value={formData.name}
                          onChange={handleChange}
                          required
                        />
                        <InputField
                          id="email"
                          label="Email Address"
                          icon={EnvelopeIcon}
                          type="email"
                          placeholder="your@email.com"
                          value={formData.email}
                          onChange={handleChange}
                          required
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-8">
                        <InputField
                          id="businessName"
                          label="Business Name"
                          icon={BuildingOfficeIcon}
                          placeholder="Your Business Name"
                          value={formData.businessName}
                          onChange={handleChange}
                          required
                        />
                        <InputField
                          id="whatsappNumber"
                          label="WhatsApp Number"
                          icon={PhoneIcon}
                          type="tel"
                          placeholder="Your WhatsApp Number"
                          value={formData.whatsappNumber}
                          onChange={handleChange}
                          required
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-8">
                        <div className="space-y-3">
                          <label htmlFor="password" className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-5">Password</label>
                          <div className="relative group">
                            <div className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors">
                              <LockClosedIcon className="h-5 w-5" />
                            </div>
                            <input
                              id="password"
                              name="password"
                              type={showPassword ? 'text' : 'password'}
                              required
                              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 pl-16 pr-16 text-sm text-slate-900 placeholder-slate-300 outline-none hover:bg-slate-100/50 focus:bg-white focus:border-primary focus:ring-[4px] focus:ring-primary/10 transition-all duration-500"
                              placeholder="••••••••"
                              value={formData.password}
                              onChange={handleChange}
                            />
                            <button
                              type="button"
                              className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-900 transition-colors"
                              onClick={() => setShowPassword(!showPassword)}
                            >
                              {showPassword ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                            </button>
                          </div>

                          {formData.password && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              className="mt-4 space-y-2 px-4"
                            >
                              <div className="flex items-center justify-between text-[9px] font-black uppercase tracking-[0.3em]">
                                <span className="text-slate-400">Password Strength</span>
                                <span className={strength.score > 2 ? 'text-green-500' : 'text-slate-300'}>{strength.label}</span>
                              </div>
                              <div className="h-1 bg-slate-100 rounded-full overflow-hidden">
                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{ width: `${(strength.score / 4) * 100}%` }}
                                  className={`h-full transition-all duration-500 ${strength.color}`}
                                />
                              </div>
                            </motion.div>
                          )}
                        </div>

                        <div className="space-y-3">
                          <label htmlFor="confirmPassword" className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-5">Confirm Password</label>
                          <div className="relative group">
                            <div className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors">
                              <CheckCircleIcon className="h-5 w-5" />
                            </div>
                            <input
                              id="confirmPassword"
                              name="confirmPassword"
                              type={showConfirmPassword ? 'text' : 'password'}
                              required
                              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 pl-16 pr-16 text-sm text-slate-900 placeholder-slate-300 outline-none hover:bg-slate-100/50 focus:bg-white focus:border-primary focus:ring-[4px] focus:ring-primary/10 transition-all duration-500"
                              placeholder="••••••••"
                              value={formData.confirmPassword}
                              onChange={handleChange}
                            />
                            <button
                              type="button"
                              className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-900 transition-colors"
                              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            >
                              {showConfirmPassword ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                            </button>
                          </div>
                          {formData.confirmPassword && formData.password === formData.confirmPassword && (
                            <motion.div
                              initial={{ opacity: 0, y: 5 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="flex items-center text-[9px] font-black uppercase tracking-[0.3em] text-green-500 mt-4 px-4"
                            >
                              <ShieldCheckIcon className="h-3 w-3 mr-2" /> Passwords Match
                            </motion.div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-start space-x-4 pt-4 px-4">
                        <div className="relative flex items-center h-5">
                          <input
                            id="terms"
                            type="checkbox"
                            required
                            className="h-5 w-5 rounded-lg border-slate-200 bg-slate-50 text-primary focus:ring-primary/20 focus:ring-offset-0 transition-all cursor-pointer"
                          />
                        </div>
                        <label htmlFor="terms" className="text-[10px] font-bold text-slate-400 leading-relaxed uppercase tracking-widest max-w-sm">
                          Adhere strictly to <a href="#" className="text-primary hover:text-blue-700 transition-colors underline underline-offset-4">Neural Protocols</a> & <a href="#" className="text-primary hover:text-blue-700 transition-colors underline underline-offset-4">Privacy Bounds</a>.
                        </label>
                      </div>

                      <div className="pt-10">
                        <motion.button
                          type="submit"
                          disabled={otpLoading}
                          whileHover={{ scale: 1.01 }}
                          whileTap={{ scale: 0.99 }}
                          className="relative w-full h-14 md:h-16 rounded-xl md:rounded-2xl overflow-hidden group shadow-[0_20px_40px_-15px_rgba(255,122,0,0.3)]"
                        >
                          <div className="absolute inset-0 bg-primary group-hover:bg-blue-600 transition-colors duration-500"></div>
                          <div className="absolute inset-0 flex items-center justify-center bg-black/5 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity"></div>
                          <div className="relative flex items-center justify-center space-x-3 text-white font-black text-xs uppercase tracking-[0.3em]">
                            {otpLoading ? (
                              <>
                                <div className="h-4 w-4 md:h-5 md:w-5 border-[2px] border-black/20 border-t-black rounded-full animate-spin"></div>
                                <span>Verifying...</span>
                              </>
                            ) : (
                              <>
                                <span>Verify Email</span>
                                <SparklesIcon className="h-4 w-4 md:h-5 md:w-5" />
                              </>
                            )}
                          </div>
                        </motion.button>
                      </div>
                    </form>
                  </motion.div>
                ) : (
                  <motion.div
                    key="step-2"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.4 }}
                    className="flex flex-col items-center"
                  >
                    {/* OTP Section Header */}
                    <div className="text-center mb-12">
                      <motion.div
                        whileHover={{ scale: 1.05 }}
                        className="mx-auto h-20 w-20 bg-gradient-to-br from-primary via-orange-500 to-purple-600 rounded-3xl flex items-center justify-center shadow-[0_0_60px_-10px_rgba(255,122,0,0.6)] mb-10 p-0.5"
                      >
                        <div className="w-full h-full bg-white rounded-[1.4rem] flex items-center justify-center">
                          <ShieldCheckIcon className="h-10 w-10 text-primary" />
                        </div>
                      </motion.div>
                      <h1 className="text-3xl font-black text-slate-900 mb-3 tracking-tighter uppercase leading-none">Verify Identity</h1>
                      <p className="text-slate-400 font-bold text-[9px] uppercase tracking-[0.4em] opacity-80 max-w-xs mx-auto">
                        Verification code sent to {formData.email}
                      </p>
                    </div>

                    {/* OTP Inputs */}
                    <div className="flex flex-wrap justify-center gap-2 sm:gap-3 mb-8 md:mb-10">
                      {otpCode.map((digit, index) => (
                        <input
                          key={index}
                          type="text"
                          maxLength="1"
                          value={digit}
                          onChange={(e) => handleOtpChange(e.target, index)}
                          onKeyDown={(e) => handleOtpKeyDown(e, index)}
                          className="w-9 h-12 sm:w-16 sm:h-20 bg-slate-50 border border-slate-200 rounded-2xl text-center text-xl sm:text-3xl font-black text-primary outline-none focus:bg-white focus:border-primary focus:ring-[4px] focus:ring-primary/10 transition-all duration-300 shadow-sm"
                        />
                      ))}
                    </div>

                    <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-12">
                      Code not received? {countdown > 0 ? (
                        <span className="text-primary ml-2">Resend in {countdown}s</span>
                      ) : (
                        <button
                          onClick={handleResendOtp}
                          disabled={otpLoading}
                          className="text-primary hover:text-blue-700 underline underline-offset-4 ml-2 transition-colors uppercase tracking-widest"
                        >
                          Request New Code
                        </button>
                      )}
                    </p>

                    <motion.button
                      onClick={handleSubmit}
                      disabled={loading}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      className="relative w-full h-14 md:h-16 rounded-xl md:rounded-2xl overflow-hidden group shadow-[0_20px_40px_-15px_rgba(255,122,0,0.3)]"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-primary via-orange-500 to-purple-600 group-hover:scale-105 transition-transform duration-700"></div>
                      <div className="absolute inset-0 flex items-center justify-center bg-black/5 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity"></div>
                      <div className="relative flex items-center justify-center space-x-3 text-white font-black text-xs uppercase tracking-[0.3em]">
                        <span>Complete Registration</span>
                        <CheckCircleIcon className="h-4 w-4 md:h-5 md:w-5" />
                      </div>
                    </motion.button>

                    <button
                      onClick={() => setStep(1)}
                      className="mt-8 text-[10px] font-black text-slate-400 hover:text-slate-900 uppercase tracking-[0.4em] transition-colors"
                    >
                      Wait, let me change details
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="mt-12 text-center border-t border-white/5 pt-10">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 opacity-60">
                  Instance already initialized?
                </p>
                <Link href="/auth/login" className="group text-primary hover:text-blue-700 transition-all duration-300">
                  <span className="text-[11px] font-black uppercase tracking-[0.3em] border-b-2 border-primary/20 group-hover:border-primary group-hover:tracking-[0.4em] transition-all">Begin Synchronization</span>
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      <style jsx global>{`
        ::placeholder { color: #94a3b8; font-weight: 600; letter-spacing: 0.15em; text-transform: uppercase; font-size: 11px; }
      `}</style>
    </div>
  );
}

function InputField({ id, label, type = "text", placeholder, value, onChange, required, icon: Icon }) {
  return (
    <div className="space-y-3">
      <label htmlFor={id} className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-5">{label}</label>
      <div className="relative group">
        {Icon && (
          <div className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors duration-500">
            <Icon className="h-5 w-5" />
          </div>
        )}
        <input
          id={id}
          name={id}
          type={type}
          required={required}
          className={`w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 ${Icon ? 'pl-16' : ''} text-sm text-slate-900 placeholder-slate-300 outline-none hover:bg-slate-100/50 focus:bg-white focus:border-primary focus:ring-[4px] focus:ring-primary/10 transition-all duration-500 shadow-sm`}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
        />
      </div>
    </div>
  )
}

