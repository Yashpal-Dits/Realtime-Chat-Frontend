import { motion } from 'framer-motion';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { Star, Quote } from 'lucide-react';

const testimonials = [
  {
    name: 'Sarah Chen',
    role: 'Product Designer at Figma',
    avatar: 'https://images.pexels.com/photos/33680700/pexels-photo-33680700.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=150&w=150',
    content: "Pulse completely changed how our remote team communicates. The speed is unreal — messages feel like they arrive before I even hit send. The UI is gorgeous too.",
    rating: 5,
  },
  {
    name: 'Marcus Rivera',
    role: 'Founder, TechFlow',
    avatar: 'https://images.pexels.com/photos/14950779/pexels-photo-14950779.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=150&w=150',
    content: "We moved our entire company from Slack + WhatsApp to Pulse. One app for everything — messaging, calls, file sharing. It's saved us hours every week.",
    rating: 5,
  },
  {
    name: 'Dr. Amara Okafor',
    role: 'Healthcare Professional',
    avatar: 'https://images.pexels.com/photos/37272329/pexels-photo-37272329.png?auto=compress&cs=tinysrgb&dpr=2&h=150&w=150',
    content: "The end-to-end encryption gives me confidence to discuss sensitive information. Plus, the translation feature lets me communicate with patients in their language.",
    rating: 5,
  },
  {
    name: 'Jordan Kim',
    role: 'Content Creator, 1.2M followers',
    avatar: 'https://images.pexels.com/photos/36434829/pexels-photo-36434829.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=150&w=150',
    content: "The Stories and community features are next level. I can engage with my audience in ways Instagram never allowed. It feels more personal and authentic.",
    rating: 5,
  },
  {
    name: 'Elena Vasquez',
    role: 'Student, MIT',
    avatar: 'https://images.pexels.com/photos/3868767/pexels-photo-3868767.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=150&w=150',
    content: "Group study sessions are 10x better with Pulse. Video calls, screen sharing, file drops — all in one place. And the battery usage is incredibly low.",
    rating: 5,
  },
  {
    name: 'David Park',
    role: 'Engineering Manager at Google',
    avatar: 'https://images.pexels.com/photos/20434733/pexels-photo-20434733.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=150&w=150',
    content: "As an engineer, I appreciate the technical excellence. Sub-50ms delivery, offline-first architecture, and the cleanest API I've seen. Pulse is built right.",
    rating: 5,
  },
];

export default function Testimonials() {
  const { ref, isVisible } = useScrollReveal(0.1);

  return (
    <section ref={ref} className="relative py-24 sm:py-32 bg-[#06060f] overflow-hidden">
      <div className="absolute top-1/2 right-0 w-[500px] h-[500px] bg-accent-500/5 rounded-full blur-[150px]" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-primary-600/5 rounded-full blur-[120px]" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isVisible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-sm font-medium text-amber-300 border border-amber-500/20 mb-6">
              ⭐ Loved by Millions
            </span>
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={isVisible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight mb-6"
          >
            Don't take our word.{' '}
            <span className="gradient-text">Take theirs.</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={isVisible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg text-gray-400"
          >
            Join 2 million+ people who've already made the switch to Pulse.
          </motion.p>
        </div>

        {/* Testimonial Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 30 }}
              animate={isVisible ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.15 + i * 0.08 }}
              className="group"
            >
              <div className="relative h-full p-6 sm:p-8 rounded-2xl bg-white/[0.02] border border-white/[0.06] hover:border-white/[0.12] transition-all duration-500 hover:bg-white/[0.04]">
                <Quote className="w-8 h-8 text-primary-500/30 mb-4" />
                
                {/* Stars */}
                <div className="flex items-center gap-0.5 mb-4">
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <Star key={j} className="w-4 h-4 text-amber-400" fill="currentColor" />
                  ))}
                </div>

                <p className="text-sm text-gray-300 leading-relaxed mb-6">
                  "{t.content}"
                </p>

                <div className="flex items-center gap-3 mt-auto">
                  <img
                    src={t.avatar}
                    alt={t.name}
                    className="w-10 h-10 rounded-full object-cover border-2 border-white/10"
                    loading="lazy"
                  />
                  <div>
                    <div className="text-sm font-semibold text-white">{t.name}</div>
                    <div className="text-xs text-gray-500">{t.role}</div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
