import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import {
  ArrowLeftIcon,
  ChatBubbleLeftRightIcon,
  EyeIcon,
  EyeSlashIcon,
  XMarkIcon,
  EnvelopeIcon,
  LockClosedIcon,
  SparklesIcon,
  CheckIcon
} from '@heroicons/react/24/outline';
import { Button } from '../../components/ui/Button';

export default function Login() {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [authError, setAuthError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setLoading(true);

    try {
      const result = await login(formData);

      if (result.success) {
        setShowSuccess(true);
        setLoading(false);
        // Delay redirect to show success animation
        setTimeout(() => {
          if (result.user?.is_super_admin) {
            router.push('/admin');
          } else if (result.user?.context?.partner) {
            router.push('/partner');
          } else {
            router.push('/dashboard');
          }
        }, 2000);
      } else {
        setLoading(false);
        setTimeout(() => {
          setAuthError(result.error || 'Unable to sign in. Please check your credentials and try again.');
        }, 120);
      }
    } catch (error) {
      setLoading(false);
      setTimeout(() => {
        setAuthError('Unable to sign in right now. Please try again in a moment.');
      }, 120);
    } finally {
      // Don't disable loading here if success is shown
    }
  };

  useEffect(() => {
    if (!authError) return;
    const timer = setTimeout(() => setAuthError(''), 3500);
    return () => clearTimeout(timer);
  }, [authError]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-6 relative overflow-hidden font-poppins selection:bg-blue-100">
      <AnimatePresence>
        {(loading || showSuccess || !!authError) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-white/60 backdrop-blur-sm"
          >
            <div className="text-center px-6">
              {loading && !showSuccess && (
                <motion.div
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="flex flex-col items-center"
                >
                  <div className="w-10 h-10 border-2 border-slate-200 border-t-primary rounded-full animate-spin mb-4" />
                  <p className="text-slate-600 font-medium text-sm">Authenticating...</p>
                </motion.div>
              )}
              {showSuccess && (
                <motion.div
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="flex flex-col items-center"
                >
                  <div className="w-12 h-12 bg-green-50 rounded-full flex items-center justify-center mb-4">
                    <CheckIcon className="w-6 h-6 text-green-600" />
                  </div>
                  <h2 className="text-xl font-semibold text-slate-900 mb-1">Access Granted</h2>
                </motion.div>
              )}
              {!loading && !showSuccess && !!authError && (
                <motion.div
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="flex flex-col items-center max-w-sm"
                >
                  <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center mb-4">
                    <XMarkIcon className="w-6 h-6 text-red-500" />
                  </div>
                  <h2 className="text-xl font-semibold text-slate-900 mb-2">Access Denied</h2>
                  <p className="text-slate-600 text-sm text-center">{authError}</p>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="w-full max-w-md relative z-10">
        <div className="mb-8 flex justify-center">
          <Link href="/" className="group flex items-center space-x-2 text-slate-500 hover:text-slate-900 transition-colors">
            <ArrowLeftIcon className="h-4 w-4" />
            <span className="text-sm font-medium">Return to Home</span>
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-sm shadow-sm border border-slate-200 overflow-hidden"
        >
          <div className="p-8 sm:p-10">
            <div className="text-center mb-8">
              <Link href="/" className="inline-block mb-6">
                <img src="/logo.svg" alt="RealNext Logo" className="h-10 w-auto tracking-tight" />
              </Link>
              <h1 className="text-2xl font-semibold text-slate-900 mb-2 tracking-tight">Sign in to RealNext</h1>
              <p className="text-sm text-slate-500">
                Enter your details to access your dashboard.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-1.5">
                <label htmlFor="email" className="text-sm font-medium text-slate-700">
                  Email address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  className="w-full bg-white border border-slate-300 rounded-sm px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                  placeholder="name@company.com"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label htmlFor="password" className="text-sm font-medium text-slate-700">
                    Password
                  </label>
                  <Link href="/auth/forgot-password" title="Recover access" className="text-xs font-medium text-primary hover:text-blue-700 transition-colors">
                    Forgot password?
                  </Link>
                </div>
                <div className="relative group">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    className="w-full bg-white border border-slate-300 rounded-sm px-3 py-2 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={handleChange}
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeSlashIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  disabled={loading}
                  isLoading={loading}
                  className="w-full h-11 rounded-sm text-sm font-semibold"
                >
                  {loading ? 'Signing in...' : 'Sign in'}
                </Button>
              </div>
            </form>

          </div>

          <div className="border-t border-slate-100 bg-slate-50/50 p-6 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500 space-y-4 sm:space-y-0">
            <div>
              Don't have an account? <Link href="/auth/register" className="font-medium text-primary hover:text-blue-700">Request access</Link>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/privacy-policy" className="hover:text-slate-700">Privacy</Link>
              <span>&copy; 2026 RealNext</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Remove inline styles for placeholders as they are no longer uppercase tracked out */}
    </div>
  );
}
