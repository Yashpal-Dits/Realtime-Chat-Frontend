import { motion } from 'framer-motion';
import { useScrollReveal } from '../hooks/useScrollReveal';

const logos = [
  { name: 'TechCrunch', letters: 'TechCrunch' },
  { name: 'Forbes', letters: 'Forbes' },
  { name: 'Wired', letters: 'WIRED' },
  { name: 'The Verge', letters: 'The Verge' },
  { name: 'ProductHunt', letters: 'Product Hunt' },
  { name: 'YCombinator', letters: 'Y Combinator' },
];

export default function SocialProof() {
  const { ref, isVisible } = useScrollReveal(0.2);

  return (
    <section ref={ref} className="relative py-16 sm:py-20 bg-[#06060f]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isVisible ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-10"
        >
          <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">
            Trusted & featured by industry leaders
          </p>
        </motion.div>

        <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-6 sm:gap-x-16">
          {logos.map((logo, i) => (
            <motion.div
              key={logo.name}
              initial={{ opacity: 0, y: 20 }}
              animate={isVisible ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="group cursor-default"
            >
              <span className="text-lg sm:text-xl font-bold text-gray-600 group-hover:text-gray-300 transition-colors duration-300 tracking-tight">
                {logo.letters}
              </span>
            </motion.div>
          ))}
        </div>

        {/* Divider */}
        <div className="mt-16 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      </div>
    </section>
  );
}
