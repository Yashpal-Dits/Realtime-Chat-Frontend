import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap, Mail, ArrowLeft, ArrowRight, Loader2, CheckCircle2, Sun, Moon } from 'lucide-react';
import { api } from '../../lib/api';
import { useThemeStore } from '../../store/themeStore';
import toast from 'react-hot-toast';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const { theme, toggle } = useThemeStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error('Please enter your email');
      return;
    }
    setLoading(true);
    try {
      await api.forgotPassword(email);
      setSent(true);
      toast.success('Reset code sent to your email');
    } catch (error) {
      toast.error((error as Error).message || 'Failed to send reset code');
    } finally {
      setLoading(false);
    }
  };

  const inputCls =
    'w-full pl-12 pr-4 py-3 bg-input border border-default rounded-xl text-primary placeholder:text-disabled focus:outline-none focus:border-[#5eead4]/60 focus:ring-2 focus:ring-[#5eead4]/20 transition-all';

  return (
    <div className="relative min-h-screen bg-app flex items-center justify-center p-4 overflow-hidden">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-[#5eead4]/10 rounded-full blur-[150px] animate-pulse-glow" />
        <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-[#fbbf9a]/10 rounded-full blur-[120px] animate-pulse-glow" style={{ animationDelay: '1.5s' }} />
      </div>

      <button
        onClick={toggle}
        aria-label="Toggle theme"
        className="absolute top-4 right-4 z-10 p-2.5 rounded-xl bg-surface/70 backdrop-blur border border-soft text-muted hover:text-primary hover:border-hover transition-all"
      >
        {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
      </button>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative w-full max-w-md"
      >
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2.5 mb-4">
            <div className="w-12 h-12 rounded-2xl gradient-funky flex items-center justify-center shadow-lg shadow-[#5eead4]/30">
              <Zap className="w-6 h-6 text-on-funky" fill="currentColor" />
            </div>
          </Link>
          <h1 className="text-2xl font-bold text-primary mb-2">Forgot password?</h1>
          <p className="text-muted">
            {sent ? 'Check your email for a reset code' : "Enter your email and we'll send you a reset code"}
          </p>
        </div>

        {!sent ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="p-6 rounded-2xl bg-surface border border-soft space-y-4 shadow-xl shadow-black/5">
              <div>
                <label className="block text-sm font-medium text-secondary mb-2">Email</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputCls}
                    placeholder="you@example.com"
                    required
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl gradient-funky font-semibold flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-[#5eead4]/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Send Reset Code <ArrowRight className="w-5 h-5" /></>}
            </button>
          </form>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-8 rounded-2xl bg-surface border border-soft text-center space-y-4 shadow-xl shadow-black/5"
          >
            <CheckCircle2 className="w-16 h-16 mx-auto text-green-400" />
            <div>
              <h3 className="text-lg font-semibold text-primary mb-1">Code sent!</h3>
              <p className="text-sm text-muted">
                We've sent a 6-digit code to <span className="text-primary">{email}</span>
              </p>
            </div>
            <Link
              to="/reset-password"
              state={{ email }}
              className="inline-flex items-center gap-2 px-6 py-3 gradient-funky font-semibold rounded-xl hover:shadow-lg hover:shadow-[#5eead4]/25 transition-all"
            >
              Enter Code
              <ArrowRight className="w-5 h-5" />
            </Link>
          </motion.div>
        )}

        <p className="text-center mt-6">
          <Link to="/login" className="inline-flex items-center gap-1 text-sm text-muted hover:text-secondary transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Back to sign in
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
