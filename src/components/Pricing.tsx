import { useState } from 'react';
import { motion } from 'framer-motion';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { Check, Sparkles, Zap } from 'lucide-react';

const plans = [
  {
    name: 'Free',
    description: 'Perfect for personal use',
    monthlyPrice: 0,
    yearlyPrice: 0,
    cta: 'Get Started',
    popular: false,
    features: [
      'Unlimited 1-on-1 messaging',
      'Group chats up to 100 people',
      'Voice & video calls',
      'Stories & reactions',
      '5 GB cloud storage',
      'Standard encryption',
      'Basic customization',
    ],
  },
  {
    name: 'Pro',
    description: 'For power users and creators',
    monthlyPrice: 9.99,
    yearlyPrice: 7.99,
    cta: 'Start Free Trial',
    popular: true,
    features: [
      'Everything in Free',
      'Groups up to 5,000 members',
      'HD video calls up to 50 people',
      'Unlimited cloud storage',
      'AI smart replies & translation',
      'Custom themes & branding',
      'Priority support',
      'Read receipts toggle',
      'Scheduled messages',
    ],
  },
  {
    name: 'Business',
    description: 'For teams and organizations',
    monthlyPrice: 24.99,
    yearlyPrice: 19.99,
    cta: 'Contact Sales',
    popular: false,
    features: [
      'Everything in Pro',
      'Groups up to 10,000 members',
      'Admin dashboard & analytics',
      'Custom integrations & API',
      'SSO & advanced security',
      'Dedicated account manager',
      'SLA guarantee (99.99%)',
      'Compliance & audit logs',
      'White-label option',
    ],
  },
];

export default function Pricing() {
  const [yearly, setYearly] = useState(true);
  const { ref, isVisible } = useScrollReveal(0.1);

  return (
    <section id="pricing" ref={ref} className="relative py-24 sm:py-32 bg-[#06060f] overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-primary-600/5 rounded-full blur-[180px]" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isVisible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-sm font-medium text-primary-300 border border-primary-500/20 mb-6">
              <Sparkles className="w-4 h-4" />
              Simple Pricing
            </span>
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={isVisible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight mb-6"
          >
            Free forever.{' '}
            <span className="gradient-text">Upgrade when ready.</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={isVisible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg text-gray-400 mb-8"
          >
            Start for free with unlimited messaging. Upgrade for premium features and team tools.
          </motion.p>

          {/* Toggle */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isVisible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="inline-flex items-center gap-3 p-1 rounded-full glass border border-white/10"
          >
            <button
              onClick={() => setYearly(false)}
              className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                !yearly ? 'bg-white text-gray-900' : 'text-gray-400 hover:text-white'
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setYearly(true)}
              className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 flex items-center gap-2 ${
                yearly ? 'bg-white text-gray-900' : 'text-gray-400 hover:text-white'
              }`}
            >
              Yearly
              <span className="text-[10px] font-bold text-green-600 bg-green-100 px-2 py-0.5 rounded-full">-20%</span>
            </button>
          </motion.div>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-6 lg:gap-8 max-w-6xl mx-auto">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 30 }}
              animate={isVisible ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.3 + i * 0.1 }}
              className={`relative group ${plan.popular ? 'md:-mt-4 md:mb-(-4)' : ''}`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-10">
                  <span className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-gradient-to-r from-primary-500 to-accent-500 text-xs font-bold text-white shadow-lg shadow-primary-500/30">
                    <Zap className="w-3 h-3" />
                    Most Popular
                  </span>
                </div>
              )}
              <div className={`relative h-full p-8 rounded-2xl border transition-all duration-500 overflow-hidden ${
                plan.popular
                  ? 'bg-gradient-to-b from-primary-500/[0.08] to-accent-500/[0.03] border-primary-500/30 hover:border-primary-500/50 shadow-2xl shadow-primary-500/10'
                  : 'bg-white/[0.02] border-white/[0.06] hover:border-white/[0.12] hover:bg-white/[0.04]'
              }`}>
                {/* Plan Header */}
                <div className="mb-8">
                  <h3 className="text-xl font-bold text-white mb-1">{plan.name}</h3>
                  <p className="text-sm text-gray-400">{plan.description}</p>
                </div>

                {/* Price */}
                <div className="mb-8">
                  <div className="flex items-baseline gap-1">
                    <span className="text-5xl font-extrabold text-white">
                      ${yearly ? plan.yearlyPrice : plan.monthlyPrice}
                    </span>
                    {plan.monthlyPrice > 0 && (
                      <span className="text-gray-500 text-sm">/month</span>
                    )}
                  </div>
                  {plan.monthlyPrice === 0 && (
                    <p className="text-sm text-gray-400 mt-1">Free forever</p>
                  )}
                  {plan.monthlyPrice > 0 && yearly && (
                    <p className="text-sm text-green-400 mt-1">
                      Billed ${(plan.yearlyPrice * 12).toFixed(0)}/year
                    </p>
                  )}
                </div>

                {/* CTA */}
                <a
                  href="#cta"
                  className={`block w-full text-center py-3.5 rounded-xl font-semibold text-sm transition-all duration-300 mb-8 ${
                    plan.popular
                      ? 'bg-gradient-to-r from-primary-600 to-accent-500 text-white hover:shadow-lg hover:shadow-primary-500/30 hover:scale-[1.02]'
                      : 'bg-white/[0.06] text-white hover:bg-white/[0.1] border border-white/10'
                  }`}
                >
                  {plan.cta}
                </a>

                {/* Features */}
                <ul className="space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3">
                      <Check className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                      <span className="text-sm text-gray-300">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
