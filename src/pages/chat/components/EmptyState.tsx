import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, Plus, Zap, UserPlus, Sun, Moon } from 'lucide-react';
import { useThemeStore } from '../../../store/themeStore';

interface EmptyStateProps {
  onNewChat: () => void;
  onFriends?: () => void;
}

export default function EmptyState({ onNewChat, onFriends }: EmptyStateProps) {
  const { theme, toggle } = useThemeStore();

  return (
    <div className="h-full flex flex-col items-center justify-center bg-app p-8 relative overflow-hidden grain">
      {/* Ambient gradient blobs */}
      <div aria-hidden className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] rounded-full blur-[140px] bg-[#5eead4]/[0.05]" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] rounded-full blur-[140px] bg-[#fbbf9a]/[0.04]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full blur-[140px] bg-[#a78bfa]/[0.04]" />
      </div>

      {/* Theme toggle (always visible; on desktop the sidebar also has one) */}
      <button
        onClick={toggle}
        aria-label="Toggle theme"
        className="absolute top-4 right-4 z-10 p-2.5 rounded-xl bg-surface/70 backdrop-blur border border-soft text-muted hover:text-primary hover:border-hover transition-all"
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
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </motion.span>
        </AnimatePresence>
      </button>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative text-center max-w-md z-10"
      >
        {/* Logo cluster */}
        <div className="relative mb-8 w-28 h-28 mx-auto">
          <motion.div
            animate={{ rotate: [0, 8, -4, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute inset-0 rounded-[28px] bg-gradient-to-br from-[#5eead4]/20 via-[#a78bfa]/10 to-[#fbbf9a]/20 blur-sm"
          />
          <div className="relative w-28 h-28 rounded-[28px] bg-gradient-to-br from-[#5eead4]/15 via-[#a78bfa]/10 to-[#fbbf9a]/15 border border-default backdrop-blur-xl flex items-center justify-center">
            <MessageCircle className="w-12 h-12 text-[#5eead4]" strokeWidth={1.5} />
          </div>
          <motion.div
            animate={{ y: [-4, 6, -4], rotate: [-5, 8, -5] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -top-3 -right-3 w-12 h-12 rounded-2xl gradient-funky flex items-center justify-center shadow-lg shadow-[#fbbf9a]/20"
          >
            <Zap className="w-6 h-6 text-on-funky" fill="currentColor" />
          </motion.div>
          <motion.div
            animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0.9, 0.5] }}
            transition={{ duration: 3, repeat: Infinity }}
            className="absolute -bottom-2 -left-2 w-8 h-8 rounded-full bg-[#a78bfa]/30 blur-md"
          />
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-primary mb-3">
          Welcome to <span className="gradient-text">Pulse</span>
        </h1>
        <p className="text-muted mb-8 leading-relaxed text-[15px]">
          Real-time conversations that feel alive. Find friends, create groups, and chat with an interface that gets out of your way.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          {onFriends && (
            <motion.button
              whileHover={{ scale: 1.02, y: -1 }}
              whileTap={{ scale: 0.98 }}
              onClick={onFriends}
              className="group inline-flex items-center gap-2 px-6 py-3 gradient-funky font-semibold rounded-xl shadow-lg shadow-[#a78bfa]/20 hover:shadow-[#5eead4]/30 transition-all"
            >
              <UserPlus className="w-[18px] h-[18px]" />
              Find People
            </motion.button>
          )}
          <motion.button
            whileHover={{ scale: 1.02, y: -1 }}
            whileTap={{ scale: 0.98 }}
            onClick={onNewChat}
            className="inline-flex items-center gap-2 px-6 py-3 bg-card border border-default text-primary font-semibold rounded-xl hover:bg-hover hover:border-hover transition-all"
          >
            <Plus className="w-[18px] h-[18px]" />
            New Chat
          </motion.button>
        </div>

        <p className="text-xs text-disabled mt-8 flex items-center justify-center gap-2">
          <kbd className="px-2 py-0.5 bg-active/60 rounded-md border border-default font-mono text-[11px] text-muted">
            ⌘N
          </kbd>
          <span>to start a new chat</span>
        </p>
      </motion.div>
    </div>
  );
}
