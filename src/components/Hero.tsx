import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Play, MessageCircle, Heart, Image, Video, Smile } from 'lucide-react';

const chatMessages = [
  { side: 'left', text: "Hey! Did you see the new update? 🎉", time: '2:41 PM', avatar: '👩' },
  { side: 'right', text: "Yes! The video calls are amazing now ✨", time: '2:42 PM', avatar: '👨' },
  { side: 'left', text: "Let's try the group chat feature!", time: '2:42 PM', avatar: '👩' },
  { side: 'right', text: "I'm in! Adding the crew now 🚀", time: '2:43 PM', avatar: '👨' },
];

export default function Hero() {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden bg-[#06060f] pt-20">
      {/* Background Effects */}
      <div className="absolute inset-0">
        {/* Large gradient orbs */}
        <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-primary-600/15 rounded-full blur-[128px] animate-pulse-glow" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-accent-500/10 rounded-full blur-[128px] animate-pulse-glow" style={{ animationDelay: '1.5s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-violet-600/5 rounded-full blur-[150px]" />
        
        {/* Grid pattern */}
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
          backgroundSize: '60px 60px'
        }} />
      </div>

      {/* Floating elements */}
      <motion.div
        animate={{ y: [-10, 10, -10], rotate: [0, 5, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-32 left-[10%] hidden lg:block"
      >
        <div className="glass rounded-2xl p-3 shadow-2xl">
          <MessageCircle className="w-6 h-6 text-primary-400" />
        </div>
      </motion.div>
      <motion.div
        animate={{ y: [10, -10, 10], rotate: [0, -5, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-48 right-[8%] hidden lg:block"
      >
        <div className="glass rounded-2xl p-3 shadow-2xl">
          <Heart className="w-6 h-6 text-accent-400" />
        </div>
      </motion.div>
      <motion.div
        animate={{ y: [-8, 12, -8] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-40 left-[15%] hidden lg:block"
      >
        <div className="glass rounded-2xl p-3 shadow-2xl">
          <Video className="w-6 h-6 text-green-400" />
        </div>
      </motion.div>
      <motion.div
        animate={{ y: [8, -12, 8] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-32 right-[12%] hidden lg:block"
      >
        <div className="glass rounded-2xl p-3 shadow-2xl">
          <Image className="w-6 h-6 text-amber-400" />
        </div>
      </motion.div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left Content */}
          <div className="text-center lg:text-left">
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass border border-primary-500/20 mb-8"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
              </span>
              <span className="text-sm font-medium text-gray-300">
                Now live — 2M+ people connected
              </span>
            </motion.div>

            {/* Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-extrabold tracking-tight text-white leading-[1.1] mb-6"
            >
              Chat that feels{' '}
              <span className="gradient-text">instant.</span>
              <br />
              Bonds that{' '}
              <span className="gradient-text">last.</span>
            </motion.h1>

            {/* Subheadline */}
            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.45 }}
              className="text-lg sm:text-xl text-gray-400 leading-relaxed max-w-xl mx-auto lg:mx-0 mb-10"
            >
              The next-gen messaging platform that combines the best of WhatsApp, 
              Instagram, and more — all in one beautiful, blazing-fast app.
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.6 }}
              className="flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start"
            >
              <Link
                to="/register"
                className="group relative inline-flex items-center gap-2 px-8 py-4 text-base font-semibold text-white rounded-2xl overflow-hidden transition-all duration-500 hover:scale-[1.02] active:scale-[0.98] shadow-2xl shadow-primary-500/25 hover:shadow-primary-500/40 w-full sm:w-auto justify-center"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-primary-600 via-primary-500 to-accent-500" />
                <div className="absolute inset-0 bg-gradient-to-r from-primary-500 via-accent-500 to-primary-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <span className="relative">Start Chatting Free</span>
                <ArrowRight className="relative w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" />
              </Link>
              <button className="group inline-flex items-center gap-3 px-6 py-4 text-base font-medium text-gray-300 hover:text-white transition-colors duration-300 w-full sm:w-auto justify-center">
                <div className="flex items-center justify-center w-11 h-11 rounded-full glass border border-white/10 group-hover:border-white/20 transition-all duration-300 group-hover:scale-110">
                  <Play className="w-4 h-4 ml-0.5" fill="currentColor" />
                </div>
                Watch Demo
              </button>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.8 }}
              className="flex items-center gap-8 mt-12 justify-center lg:justify-start"
            >
              {[
                { value: '2M+', label: 'Active users' },
                { value: '99.9%', label: 'Uptime' },
                { value: '150+', label: 'Countries' },
              ].map((stat) => (
                <div key={stat.label} className="text-center lg:text-left">
                  <div className="text-2xl font-bold text-white">{stat.value}</div>
                  <div className="text-sm text-gray-500">{stat.label}</div>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right - Chat Preview */}
          <motion.div
            initial={{ opacity: 0, x: 60, rotateY: -10 }}
            animate={{ opacity: 1, x: 0, rotateY: 0 }}
            transition={{ duration: 1, delay: 0.5 }}
            className="relative hidden lg:block"
          >
            {/* Phone Frame */}
            <div className="relative mx-auto w-[340px]">
              {/* Glow behind phone */}
              <div className="absolute -inset-8 bg-gradient-to-br from-primary-500/20 via-accent-500/10 to-transparent rounded-[48px] blur-2xl" />
              
              {/* Phone body */}
              <div className="relative bg-[#0d0d1f] rounded-[40px] border border-white/10 shadow-2xl shadow-black/50 overflow-hidden p-1.5">
                <div className="bg-[#111127] rounded-[34px] overflow-hidden">
                  {/* Status Bar */}
                  <div className="flex items-center justify-between px-6 pt-3 pb-2">
                    <span className="text-xs text-gray-400 font-medium">9:41</span>
                    <div className="w-24 h-6 bg-black rounded-full" />
                    <div className="flex items-center gap-1">
                      <div className="w-4 h-2.5 border border-gray-400 rounded-sm">
                        <div className="w-2.5 h-1.5 bg-green-400 rounded-sm m-px" />
                      </div>
                    </div>
                  </div>

                  {/* Chat Header */}
                  <div className="flex items-center gap-3 px-4 py-3 border-b border-white/5">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-lg">
                      👥
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-semibold text-white">The Squad 🔥</div>
                      <div className="flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
                        <span className="text-xs text-gray-400">4 online</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Video className="w-5 h-5 text-gray-400" />
                      <Smile className="w-5 h-5 text-gray-400" />
                    </div>
                  </div>

                  {/* Messages */}
                  <div className="px-3 py-4 space-y-3 min-h-[360px]">
                    {chatMessages.map((msg, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: msg.side === 'left' ? -20 : 20, scale: 0.9 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        transition={{ delay: 1 + i * 0.4, duration: 0.5 }}
                        className={`flex ${msg.side === 'right' ? 'justify-end' : 'justify-start'} items-end gap-2`}
                      >
                        {msg.side === 'left' && (
                          <div className="text-lg flex-shrink-0">{msg.avatar}</div>
                        )}
                        <div
                          className={`max-w-[75%] px-4 py-2.5 rounded-2xl ${
                            msg.side === 'right'
                              ? 'bg-gradient-to-r from-primary-600 to-primary-500 text-white rounded-br-md'
                              : 'bg-white/[0.07] text-gray-200 rounded-bl-md'
                          }`}
                        >
                          <p className="text-sm leading-relaxed">{msg.text}</p>
                          <p className={`text-[10px] mt-1 ${msg.side === 'right' ? 'text-primary-200' : 'text-gray-500'}`}>
                            {msg.time}
                          </p>
                        </div>
                        {msg.side === 'right' && (
                          <div className="text-lg flex-shrink-0">{msg.avatar}</div>
                        )}
                      </motion.div>
                    ))}

                    {/* Typing indicator */}
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 3.2 }}
                      className="flex items-end gap-2"
                    >
                      <div className="text-lg">👩</div>
                      <div className="bg-white/[0.07] rounded-2xl rounded-bl-md px-4 py-3">
                        <div className="flex gap-1">
                          {[0, 1, 2].map((i) => (
                            <motion.div
                              key={i}
                              animate={{ y: [0, -4, 0] }}
                              transition={{ duration: 0.6, delay: i * 0.15, repeat: Infinity }}
                              className="w-1.5 h-1.5 rounded-full bg-gray-400"
                            />
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  </div>

                  {/* Message Input */}
                  <div className="px-3 pb-4">
                    <div className="flex items-center gap-2 bg-white/[0.05] rounded-full px-4 py-2.5 border border-white/5">
                      <Smile className="w-5 h-5 text-gray-500 flex-shrink-0" />
                      <span className="text-sm text-gray-500 flex-1">Type a message...</span>
                      <Image className="w-5 h-5 text-gray-500 flex-shrink-0" />
                      <div className="w-8 h-8 rounded-full bg-gradient-to-r from-primary-500 to-accent-500 flex items-center justify-center flex-shrink-0">
                        <ArrowRight className="w-4 h-4 text-white" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Bottom gradient fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#06060f] to-transparent" />
    </section>
  );
}
