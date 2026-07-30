import { motion } from 'framer-motion';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { MessageCircle, Camera, Phone, Users, Search, Settings, Star } from 'lucide-react';

const tabs = [
  {
    id: 'chat',
    label: 'Chat',
    icon: MessageCircle,
    description: 'Lightning-fast messaging with rich media, reactions, and AI-powered smart replies.',
  },
  {
    id: 'stories',
    label: 'Stories',
    icon: Camera,
    description: 'Share your day through beautiful stories that disappear after 24 hours.',
  },
  {
    id: 'calls',
    label: 'Calls',
    icon: Phone,
    description: 'Crystal-clear voice and video calls with up to 50 people simultaneously.',
  },
  {
    id: 'community',
    label: 'Communities',
    icon: Users,
    description: 'Build and grow communities around shared interests with powerful moderation tools.',
  },
];

function PhoneMockup() {
  return (
    <div className="relative w-[280px] sm:w-[320px] mx-auto">
      <div className="absolute -inset-6 bg-gradient-to-br from-primary-500/20 via-accent-500/10 to-violet-500/15 rounded-[50px] blur-3xl" />
      <div className="relative bg-[#0d0d1f] rounded-[36px] border border-white/10 shadow-2xl shadow-black/50 p-1.5">
        <div className="bg-[#111127] rounded-[30px] overflow-hidden">
          {/* Status bar */}
          <div className="flex items-center justify-between px-5 pt-2.5 pb-1.5">
            <span className="text-[10px] text-gray-400 font-medium">9:41</span>
            <div className="w-20 h-5 bg-black rounded-full" />
            <div className="flex items-center gap-0.5">
              <div className="w-3.5 h-2 border border-gray-400 rounded-sm"><div className="w-2 h-1 bg-green-400 rounded-sm m-px" /></div>
            </div>
          </div>

          {/* App Header */}
          <div className="px-4 py-3 flex items-center justify-between">
            <h3 className="text-lg font-bold text-white">Chats</h3>
            <div className="flex items-center gap-3">
              <Search className="w-5 h-5 text-gray-400" />
              <Settings className="w-5 h-5 text-gray-400" />
            </div>
          </div>

          {/* Stories Row */}
          <div className="px-4 pb-3 flex gap-3 overflow-hidden">
            <div className="flex flex-col items-center gap-1 flex-shrink-0">
              <div className="w-14 h-14 rounded-full bg-white/5 border-2 border-dashed border-white/20 flex items-center justify-center">
                <span className="text-xl">+</span>
              </div>
              <span className="text-[10px] text-gray-500">You</span>
            </div>
            {['🧑‍💻', '👩‍🎨', '🧑‍🚀', '👩‍🔬'].map((emoji, i) => (
              <div key={i} className="flex flex-col items-center gap-1 flex-shrink-0">
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 p-[2px]">
                  <div className="w-full h-full rounded-full bg-[#111127] flex items-center justify-center text-xl">
                    {emoji}
                  </div>
                </div>
                <span className="text-[10px] text-gray-400">{['Alex', 'Maya', 'Sam', 'Nia'][i]}</span>
              </div>
            ))}
          </div>

          {/* Chat List */}
          <div className="border-t border-white/5">
            {[
              { name: 'Design Team 🎨', msg: 'Check out the new mockups!', time: 'now', unread: 3, emoji: '👥' },
              { name: 'Sarah Chen', msg: 'That sunset was amazing 📸', time: '2m', unread: 1, emoji: '👩' },
              { name: 'Alex Rivera', msg: 'Voice message (0:42)', time: '15m', unread: 0, emoji: '🧑' },
              { name: 'Book Club 📚', msg: 'Next meeting is Friday!', time: '1h', unread: 0, emoji: '👥' },
              { name: 'Mom ❤️', msg: 'Call me when you can!', time: '3h', unread: 2, emoji: '👩‍🦳' },
            ].map((chat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.8 + i * 0.12 }}
                className="flex items-center gap-3 px-4 py-3 hover:bg-white/[0.03] transition-colors cursor-pointer border-b border-white/[0.03]"
              >
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-500/30 to-accent-500/30 flex items-center justify-center text-xl flex-shrink-0">
                  {chat.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-white truncate">{chat.name}</span>
                    <span className="text-[10px] text-gray-500 flex-shrink-0">{chat.time}</span>
                  </div>
                  <p className="text-xs text-gray-400 truncate mt-0.5">{chat.msg}</p>
                </div>
                {chat.unread > 0 && (
                  <div className="w-5 h-5 rounded-full bg-gradient-to-r from-primary-500 to-accent-500 flex items-center justify-center flex-shrink-0">
                    <span className="text-[10px] font-bold text-white">{chat.unread}</span>
                  </div>
                )}
              </motion.div>
            ))}
          </div>

          {/* Bottom Nav */}
          <div className="flex items-center justify-around py-3 border-t border-white/5 bg-[#0d0d1f]/50">
            {[
              { icon: MessageCircle, label: 'Chats', active: true },
              { icon: Camera, label: 'Stories', active: false },
              { icon: Phone, label: 'Calls', active: false },
              { icon: Users, label: 'People', active: false },
            ].map(({ icon: Icon, label, active }) => (
              <div key={label} className="flex flex-col items-center gap-0.5">
                <Icon className={`w-5 h-5 ${active ? 'text-primary-400' : 'text-gray-500'}`} />
                <span className={`text-[9px] ${active ? 'text-primary-400 font-medium' : 'text-gray-500'}`}>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProductShowcase() {
  const { ref, isVisible } = useScrollReveal(0.1);

  return (
    <section id="showcase" ref={ref} className="relative py-24 sm:py-32 bg-[#06060f] overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[600px] bg-primary-600/5 rounded-full blur-[200px]" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left - Phone Mockup */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={isVisible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8 }}
            className="order-2 lg:order-1"
          >
            <PhoneMockup />
          </motion.div>

          {/* Right - Content */}
          <div className="order-1 lg:order-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={isVisible ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6 }}
            >
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-sm font-medium text-accent-400 border border-accent-500/20 mb-6">
                <Star className="w-4 h-4" />
                Product Showcase
              </span>
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={isVisible ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight mb-6"
            >
              Beautifully designed.{' '}
              <span className="gradient-text">Incredibly powerful.</span>
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={isVisible ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-lg text-gray-400 leading-relaxed mb-10"
            >
              Every pixel is crafted with care. Every interaction is designed to delight. 
              Experience a messaging app that's as beautiful as it is functional.
            </motion.p>

            <div className="space-y-4">
              {tabs.map((tab, i) => (
                <motion.div
                  key={tab.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={isVisible ? { opacity: 1, x: 0 } : {}}
                  transition={{ duration: 0.5, delay: 0.3 + i * 0.1 }}
                  className="group relative p-4 rounded-xl border border-white/[0.06] hover:border-white/[0.12] bg-white/[0.02] hover:bg-white/[0.04] transition-all duration-300 cursor-pointer"
                >
                  <div className="flex items-start gap-4">
                    <div className="p-2.5 rounded-lg bg-gradient-to-br from-primary-500/20 to-accent-500/20 group-hover:from-primary-500/30 group-hover:to-accent-500/30 transition-all duration-300">
                      <tab.icon className="w-5 h-5 text-primary-400" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-white mb-1">{tab.label}</h4>
                      <p className="text-sm text-gray-400 leading-relaxed">{tab.description}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
