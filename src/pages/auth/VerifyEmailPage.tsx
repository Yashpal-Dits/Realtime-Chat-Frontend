import { useState, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap, ArrowRight, Loader2, RefreshCw, Mail, Sun, Moon } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { api } from '../../lib/api';
import { useThemeStore } from '../../store/themeStore';
import toast from 'react-hot-toast';

export default function VerifyEmailPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const stateEmail = (location.state as any)?.email || '';
  const { verifyEmail, isLoading } = useAuthStore();
  const { theme, toggle } = useThemeStore();

  const [email, setEmail] = useState(stateEmail);
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [resending, setResending] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const newCode = [...code];
    newCode[index] = value.slice(-1);
    setCode(newCode);
    if (value && index < 5) inputRefs.current[index + 1]?.focus();
  };
  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) inputRefs.current[index - 1]?.focus();
  };
  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').slice(0, 6);
    if (!/^\d+$/.test(pasted)) return;
    const newCode = pasted.split('').concat(Array(6 - pasted.length).fill(''));
    setCode(newCode);
    inputRefs.current[Math.min(pasted.length, 5)]?.focus();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return toast.error('Please enter your email');
    const fullCode = code.join('');
    if (fullCode.length !== 6) return toast.error('Please enter the complete 6-digit code');
    try {
      await verifyEmail(email, fullCode);
      toast.success('Email verified! Please sign in.');
      navigate('/login');
    } catch (error) {
      toast.error((error as Error).message || 'Verification failed');
    }
  };

  const handleResend = async () => {
    if (!email.trim()) return toast.error('Please enter your email first');
    setResending(true);
    try {
      await api.resendVerification(email);
      toast.success('New code sent to your email');
    } catch (error) {
      toast.error((error as Error).message || 'Failed to resend code');
    } finally {
      setResending(false);
    }
  };

  const inputCls =
    'w-full pl-12 pr-4 py-3 bg-input border border-default rounded-xl text-primary placeholder:text-disabled focus:outline-none focus:border-[#5eead4]/60 focus:ring-2 focus:ring-[#5eead4]/20 transition-all';
  const digitCls =
    'w-10 h-12 sm:w-12 sm:h-14 text-center text-xl font-bold bg-input border border-default rounded-xl text-primary focus:outline-none focus:border-[#5eead4]/60 focus:ring-2 focus:ring-[#5eead4]/20 transition-all';

  return (
    <div className="relative min-h-screen bg-app flex items-center justify-center p-4 overflow-hidden">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/3 left-1/3 w-[500px] h-[500px] bg-[#5eead4]/10 rounded-full blur-[150px] animate-pulse-glow" />
        <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-[#fbbf9a]/10 rounded-full blur-[150px] animate-pulse-glow" style={{ animationDelay: '1s' }} />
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
          <h1 className="text-2xl font-bold text-primary mb-2">Verify your email</h1>
          <p className="text-muted">
            {email ? (
              <>We sent a 6-digit code to <span className="text-primary font-medium">{email}</span></>
            ) : (
              'Enter your email and the verification code we sent you'
            )}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="p-6 rounded-2xl bg-surface border border-soft space-y-5 shadow-xl shadow-black/5">
            <div>
              <label className="block text-sm font-medium text-secondary mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} placeholder="you@example.com" required />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-secondary mb-2">Verification Code</label>
              <div className="flex justify-center gap-2 sm:gap-3">
                {code.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => { inputRefs.current[index] = el; }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    onPaste={handlePaste}
                    className={digitCls}
                  />
                ))}
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 rounded-xl gradient-funky font-semibold flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-[#5eead4]/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Verify Email <ArrowRight className="w-5 h-5" /></>}
          </button>

          <button type="button" onClick={handleResend} disabled={resending} className="w-full py-3 text-muted hover:text-primary flex items-center justify-center gap-2 transition-colors disabled:opacity-50">
            <RefreshCw className={`w-4 h-4 ${resending ? 'animate-spin' : ''}`} />
            Resend code
          </button>
        </form>

        <p className="text-center mt-6">
          <Link to="/login" className="text-sm text-muted hover:text-secondary transition-colors">← Back to sign in</Link>
        </p>
      </motion.div>
    </div>
  );
}
