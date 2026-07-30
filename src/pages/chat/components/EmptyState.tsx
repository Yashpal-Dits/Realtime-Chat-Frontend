import { motion } from 'framer-motion';
import { MessageCircle, Plus, Zap } from 'lucide-react';

interface EmptyStateProps {
  onNewChat: () => void;
}

export default function EmptyState({ onNewChat }: EmptyStateProps) {
  return (
    <div className="h-full flex flex-col items-center justify-center bg-[#06060f] p-8">
      {/* Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-primary-600/5 rounded-full blur-[150px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative text-center max-w-md"
      >
        <div className="relative mb-6">
          <div className="w-24 h-24 mx-auto rounded-3xl bg-gradient-to-br from-primary-500/20 to-accent-500/20 flex items-center justify-center">
            <MessageCircle className="w-12 h-12 text-primary-400" />
          </div>
          <motion.div
            animate={{ y: [-5, 5, -5] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -top-2 -right-2 w-12 h-12 rounded-xl bg-gradient-to-br from-accent-500 to-pink-500 flex items-center justify-center shadow-lg shadow-accent-500/30"
          >
            <Zap className="w-6 h-6 text-white" fill="white" />
          </motion.div>
        </div>

        <h2 className="text-2xl font-bold text-white mb-3">
          Welcome to Pulse
        </h2>
        <p className="text-gray-400 mb-8 leading-relaxed">
          Select a conversation from the sidebar or start a new chat to begin messaging. 
          Stay connected with friends and groups in real-time.
        </p>

        <button
          onClick={onNewChat}
          className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary-600 to-accent-500 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-primary-500/25 transition-all"
        >
          <Plus className="w-5 h-5" />
          Start New Chat
        </button>

        {/* Keyboard shortcut hint */}
        <p className="text-xs text-gray-600 mt-6">
          Pro tip: Press <kbd className="px-2 py-1 bg-white/[0.05] rounded border border-white/[0.1] font-mono">Ctrl + N</kbd> to start a new chat
        </p>
      </motion.div>
    </div>
  );
}
