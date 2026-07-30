import { motion } from 'framer-motion';
import { useScrollReveal } from '../hooks/useScrollReveal';
import {
  MessageCircle,
  Video,
  Users,
  Shield,
  Zap,
  Image,
  Globe,
  Bell,
  Sparkles,
} from 'lucide-react';

const features = [
  {
    icon: MessageCircle,
    title: 'Instant Messaging',
    description: 'Messages delivered in milliseconds with read receipts, reactions, and rich media sharing.',
    gradient: 'from-blue-500 to-cyan-400',
    glow: 'shadow-blue-500/20',
  },
  {
    icon: Video,
    title: 'HD Video & Voice',
    description: 'Crystal-clear video calls with up to 50 participants. Screen sharing built right in.',
    gradient: 'from-green-500 to-emerald-400',
    glow: 'shadow-green-500/20',
  },
  {
    icon: Image,
    title: 'Stories & Reels',
    description: 'Share your moments through disappearing stories and short-form video reels.',
    gradient: 'from-pink-500 to-rose-400',
    glow: 'shadow-pink-500/20',
  },
  {
    icon: Users,
    title: 'Group Channels',
    description: 'Create groups up to 10,000 members with admin controls, polls, and shared media.',
    gradient: 'from-violet-500 to-purple-400',
    glow: 'shadow-violet-500/20',
  },
  {
    icon: Shield,
    title: 'End-to-End Encryption',
    description: 'Military-grade encryption protects every message, call, and file you share.',
    gradient: 'from-amber-500 to-orange-400',
    glow: 'shadow-amber-500/20',
  },
  {
    icon: Zap,
    title: 'Smart Replies',
    description: 'AI-powered suggestions learn your style and help you respond faster than ever.',
    gradient: 'from-primary-500 to-indigo-400',
    glow: 'shadow-primary-500/20',
  },
  {
    icon: Globe,
    title: 'Live Translation',
    description: 'Chat with anyone worldwide — messages are translated in real-time across 60+ languages.',
    gradient: 'from-teal-500 to-cyan-400',
    glow: 'shadow-teal-500/20',
  },
  {
    icon: Bell,
    title: 'Smart Notifications',
    description: 'AI prioritizes what matters. Urgent messages surface first, noise fades away.',
    gradient: 'from-red-500 to-pink-400',
    glow: 'shadow-red-500/20',
  },
  {
    icon: Sparkles,
    title: 'Custom Themes',
    description: 'Personalize every chat with themes, wallpapers, and custom emoji packs.',
    gradient: 'from-fuchsia-500 to-pink-400',
    glow: 'shadow-fuchsia-500/20',
  },
];

export default function Features() {
  const { ref, isVisible } = useScrollReveal(0.1);

  return (
    <section id="features" ref={ref} className="relative py-24 sm:py-32 bg-[#06060f] overflow-hidden">
      {/* Background accents */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary-600/5 rounded-full blur-[150px]" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-accent-500/5 rounded-full blur-[120px]" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isVisible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-sm font-medium text-primary-300 border border-primary-500/20 mb-6">
              <Sparkles className="w-4 h-4" />
              Everything You Need
            </span>
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={isVisible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight mb-6"
          >
            One app to replace{' '}
            <span className="gradient-text">them all</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={isVisible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg text-gray-400 leading-relaxed"
          >
            Why juggle between apps? Pulse brings messaging, stories, video calls, and 
            AI-powered features together in one sleek experience.
          </motion.p>
        </div>

        {/* Feature Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 30 }}
              animate={isVisible ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.1 + i * 0.06 }}
              className="group relative"
            >
              <div className="relative h-full p-6 sm:p-8 rounded-2xl bg-white/[0.02] border border-white/[0.06] hover:border-white/[0.12] transition-all duration-500 hover:bg-white/[0.04] overflow-hidden">
                {/* Hover glow */}
                <div className={`absolute -top-20 -right-20 w-40 h-40 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-10 rounded-full blur-3xl transition-opacity duration-700`} />
                
                <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${feature.gradient} ${feature.glow} shadow-lg mb-5`}>
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-white/90 transition-colors">
                  {feature.title}
                </h3>
                <p className="text-sm text-gray-400 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
