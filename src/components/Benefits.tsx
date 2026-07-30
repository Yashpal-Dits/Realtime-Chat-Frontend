import { motion } from 'framer-motion';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { Lock, Gauge, Battery, CloudOff, Palette, Accessibility } from 'lucide-react';

const benefits = [
  {
    icon: Lock,
    title: 'Privacy First',
    description: 'Your data belongs to you. Zero ads, zero tracking, zero compromises. We never sell your information.',
    stat: '0',
    statLabel: 'Data sold. Ever.',
  },
  {
    icon: Gauge,
    title: 'Blazing Fast',
    description: 'Built on cutting-edge infrastructure for sub-50ms message delivery anywhere on Earth.',
    stat: '<50ms',
    statLabel: 'Message delivery',
  },
  {
    icon: Battery,
    title: 'Battery Friendly',
    description: 'Optimized to use 60% less battery than competing apps. Stay connected all day, every day.',
    stat: '60%',
    statLabel: 'Less battery usage',
  },
  {
    icon: CloudOff,
    title: 'Works Offline',
    description: 'Queue messages when offline. They send instantly when you reconnect — never miss a beat.',
    stat: '100%',
    statLabel: 'Offline reliability',
  },
  {
    icon: Palette,
    title: 'Your Style',
    description: 'Thousands of themes, fonts, and customizations. Make Pulse uniquely yours.',
    stat: '1000+',
    statLabel: 'Custom themes',
  },
  {
    icon: Accessibility,
    title: 'For Everyone',
    description: 'Accessibility-first design ensures everyone can connect, regardless of ability.',
    stat: 'AAA',
    statLabel: 'WCAG compliance',
  },
];

export default function Benefits() {
  const { ref, isVisible } = useScrollReveal(0.1);

  return (
    <section ref={ref} className="relative py-24 sm:py-32 bg-[#06060f] overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1200px] h-[600px] bg-gradient-to-b from-primary-600/5 to-transparent rounded-full blur-[150px]" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isVisible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-sm font-medium text-green-300 border border-green-500/20 mb-6">
              💪 Built Different
            </span>
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={isVisible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight mb-6"
          >
            Why millions{' '}
            <span className="gradient-text">choose Pulse</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={isVisible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg text-gray-400 leading-relaxed"
          >
            We obsess over the details so you don't have to. Here's what sets Pulse apart from everything else.
          </motion.p>
        </div>

        {/* Benefits Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {benefits.map((benefit, i) => (
            <motion.div
              key={benefit.title}
              initial={{ opacity: 0, y: 30 }}
              animate={isVisible ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.15 + i * 0.08 }}
              className="group relative"
            >
              <div className="relative h-full p-8 rounded-2xl bg-gradient-to-b from-white/[0.04] to-white/[0.01] border border-white/[0.06] hover:border-white/[0.12] transition-all duration-500 overflow-hidden">
                {/* Corner accent */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-primary-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                
                <benefit.icon className="w-8 h-8 text-primary-400 mb-5" strokeWidth={1.5} />
                
                {/* Stat highlight */}
                <div className="mb-4">
                  <span className="text-3xl font-extrabold gradient-text">{benefit.stat}</span>
                  <p className="text-xs text-gray-500 mt-1">{benefit.statLabel}</p>
                </div>

                <h3 className="text-lg font-semibold text-white mb-2">{benefit.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{benefit.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
