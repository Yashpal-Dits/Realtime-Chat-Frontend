import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Zap, Sun, Moon } from 'lucide-react';
import { useThemeStore } from '../store/themeStore';

function ThemeToggle({ size = 18 }: { size?: number }) {
  const { theme, toggle } = useThemeStore();
  return (
    <button
      onClick={toggle}
      aria-label="Toggle theme"
      title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      className="p-2 rounded-lg text-muted hover:text-primary hover:bg-hover transition-colors"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={theme}
          initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
          animate={{ rotate: 0, opacity: 1, scale: 1 }}
          exit={{ rotate: 90, opacity: 0, scale: 0.6 }}
          transition={{ duration: 0.2 }}
          className="flex"
        >
          {theme === 'dark' ? <Sun width={size} height={size} /> : <Moon width={size} height={size} />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const links = [
    { label: 'Features', href: '#features' },
    { label: 'How It Works', href: '#showcase' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'FAQ', href: '#faq' },
  ];

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', stiffness: 100, damping: 20 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'bg-surface/75 backdrop-blur-2xl border-b border-subtle shadow-2xl shadow-lg'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo */}
          <a href="#" className="flex items-center gap-2.5 group">
            <div className="relative">
              <div className="w-9 h-9 rounded-xl gradient-funky flex items-center justify-center shadow-lg shadow-[#a78bfa]/25 group-hover:shadow-[#5eead4]/40 transition-shadow duration-300">
                <Zap className="w-5 h-5 text-on-funky" fill="currentColor" />
              </div>
              <div className="absolute -inset-1 rounded-xl bg-gradient-to-br from-[#5eead4] via-[#a78bfa] to-[#fbbf9a] opacity-0 group-hover:opacity-25 blur-lg transition-opacity duration-300" />
            </div>
            <span className="text-xl font-bold text-primary tracking-tight">
              Pulse<span className="text-[#5eead4]">.</span>
            </span>
          </a>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-1">
            {links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="relative px-4 py-2 text-sm font-medium text-muted hover:text-primary transition-colors duration-300 group"
              >
                {link.label}
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-0.5 bg-gradient-to-r from-[#5eead4] to-[#fbbf9a] group-hover:w-3/4 transition-all duration-300 rounded-full" />
              </a>
            ))}
          </div>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center gap-2">
            <ThemeToggle />
            <Link
              to="/login"
              className="text-sm font-medium text-muted hover:text-primary transition-colors duration-300 px-4 py-2"
            >
              Sign in
            </Link>
            <Link
              to="/register"
              className="relative group inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-full overflow-hidden transition-all duration-300 hover:scale-[1.02] shadow-md shadow-[#a78bfa]/20"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-[#5eead4] via-[#a78bfa]/90 to-[#fbbf9a]" />
              <div className="absolute inset-0 bg-active/70 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <span className="relative text-on-funky">Get Started Free</span>
              <svg className="relative w-4 h-4 text-on-funky group-hover:translate-x-0.5 transition-transform duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
          </div>

          {/* Mobile controls: theme toggle + hamburger */}
          <div className="md:hidden flex items-center gap-1">
            <ThemeToggle size={20} />
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="p-2 text-muted hover:text-primary transition-colors"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="md:hidden bg-surface/95 backdrop-blur-2xl border-t border-subtle overflow-hidden"
          >
            <div className="px-4 py-6 space-y-1">
              {links.map((link, i) => (
                <motion.a
                  key={link.label}
                  href={link.href}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => setMobileOpen(false)}
                  className="block px-4 py-3 text-base font-medium text-secondary hover:text-primary hover:bg-hover rounded-xl transition-all duration-200"
                >
                  {link.label}
                </motion.a>
              ))}
              <div className="pt-4 space-y-3">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="block w-full text-center px-4 py-3 text-base font-medium text-secondary hover:text-primary border border-default rounded-xl transition-all duration-200"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="block w-full text-center px-4 py-3 text-base font-semibold text-on-funky gradient-funky rounded-xl"
                >
                  Get Started Free
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
