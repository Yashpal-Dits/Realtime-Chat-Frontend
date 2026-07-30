import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { ChevronDown, HelpCircle } from 'lucide-react';

const faqs = [
  {
    q: 'Is Pulse really free to use?',
    a: 'Absolutely! Pulse is free for personal use with unlimited messaging, voice/video calls, and stories. Our Pro and Business plans offer additional features for power users and teams, but the core experience is free forever — no strings attached.',
  },
  {
    q: 'How is Pulse different from WhatsApp or Instagram?',
    a: "Pulse combines the best of both worlds — WhatsApp's reliable messaging and Instagram's social features — plus AI-powered tools, live translation, communities, and a stunning UI. It's one app that replaces multiple, with end-to-end encryption across everything.",
  },
  {
    q: 'Is my data safe on Pulse?',
    a: 'Your privacy is our top priority. All messages and calls are end-to-end encrypted by default. We never sell your data, never serve ads, and give you full control over your information. We also offer self-destructing messages and incognito mode.',
  },
  {
    q: 'Can I use Pulse on multiple devices?',
    a: "Yes! Pulse syncs seamlessly across your phone, tablet, desktop, and web browser. Your chats, media, and settings stay perfectly in sync across all devices — up to 5 simultaneous device connections.",
  },
  {
    q: 'What platforms does Pulse support?',
    a: 'Pulse is available on iOS, Android, Windows, macOS, Linux, and the web. We also have a progressive web app (PWA) that works on any modern browser. All platforms get feature parity and the same beautiful design.',
  },
  {
    q: 'How does the AI translation feature work?',
    a: 'When you receive a message in a different language, Pulse automatically detects it and offers to translate in real-time. You can also set auto-translate for specific conversations. We support 60+ languages with near-native accuracy.',
  },
  {
    q: 'Can I migrate my chats from other apps?',
    a: 'Yes! We offer easy migration tools for WhatsApp, Telegram, Signal, and more. Import your chat history, media, and contacts in just a few taps. Your memories are safe with us.',
  },
  {
    q: 'Do you offer a free trial for Pro features?',
    a: 'Every new user gets a 14-day free trial of Pulse Pro — no credit card required. Experience all the premium features risk-free and decide if it\'s right for you.',
  },
];

function FAQItem({ faq, index }: { faq: typeof faqs[0]; index: number }) {
  const [open, setOpen] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
    >
      <button
        onClick={() => setOpen(!open)}
        className="w-full group"
        aria-expanded={open}
      >
        <div className={`flex items-center justify-between gap-4 p-5 sm:p-6 rounded-2xl border transition-all duration-300 text-left ${
          open
            ? 'bg-white/[0.04] border-primary-500/20'
            : 'bg-white/[0.02] border-white/[0.06] hover:border-white/[0.12] hover:bg-white/[0.03]'
        }`}>
          <span className="text-sm sm:text-base font-medium text-white pr-4">{faq.q}</span>
          <motion.div
            animate={{ rotate: open ? 180 : 0 }}
            transition={{ duration: 0.3 }}
            className="flex-shrink-0"
          >
            <ChevronDown className={`w-5 h-5 transition-colors duration-300 ${open ? 'text-primary-400' : 'text-gray-500'}`} />
          </motion.div>
        </div>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="px-5 sm:px-6 pb-5 pt-2">
              <p className="text-sm text-gray-400 leading-relaxed">{faq.a}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function FAQ() {
  const { ref, isVisible } = useScrollReveal(0.1);

  return (
    <section id="faq" ref={ref} className="relative py-24 sm:py-32 bg-[#06060f] overflow-hidden">
      <div className="relative max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12 sm:mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isVisible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-sm font-medium text-cyan-300 border border-cyan-500/20 mb-6">
              <HelpCircle className="w-4 h-4" />
              FAQ
            </span>
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={isVisible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight mb-6"
          >
            Got questions?{' '}
            <span className="gradient-text">We've got answers.</span>
          </motion.h2>
        </div>

        {/* FAQ Items */}
        {isVisible && (
          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <FAQItem key={i} faq={faq} index={i} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
