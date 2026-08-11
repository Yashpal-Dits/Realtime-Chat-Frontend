import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X, Send, Loader2, Wand2 } from 'lucide-react';
import { api } from '../lib/api';
import toast from 'react-hot-toast';

interface AiAssistantProps {
  onInsert: (text: string) => void;
  currentText?: string;
}

const QUICK_PROMPTS = [
  { label: '✨ Rephrase', prompt: 'Rephrase this message to sound more polished and friendly, keeping the same meaning:\n\n' },
  { label: '😂 Make funny', prompt: 'Make this message funnier while keeping the core meaning:\n\n' },
  { label: '💼 Professional', prompt: 'Rewrite this to be professional and formal:\n\n' },
  { label: '❤️ More warm', prompt: 'Rewrite this to be warmer, more heartfelt and friendly:\n\n' },
  { label: '📝 Summarize', prompt: 'Summarize this text in 1-2 sentences:\n\n' },
  { label: '🎯 Make concise', prompt: 'Make this message shorter and more direct, keeping the key point:\n\n' },
];

export default function AiAssistant({ onInsert, currentText = '' }: AiAssistantProps) {
  const [open, setOpen] = useState(false);
  const [customPrompt, setCustomPrompt] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [quota, setQuota] = useState<number | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      api.aiQuota().then((q) => setQuota(q.remaining)).catch(() => {});
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const generate = async (promptPrefix: string) => {
    const input = promptPrefix + (currentText ? `\n"${currentText}"` : '');
    setLoading(true);
    setResult('');
    try {
      const res = await api.aiGenerate(input);
      setResult(res.content);
      setQuota((q) => (q != null ? q - 1 : null));
    } catch (err) {
      toast.error((err as Error).message || 'AI failed');
    } finally {
      setLoading(false);
    }
  };

  const generateCustom = async () => {
    if (!customPrompt.trim()) return;
    setLoading(true);
    setResult('');
    try {
      const res = await api.aiGenerate(customPrompt);
      setResult(res.content);
      setQuota((q) => (q != null ? q - 1 : null));
      setCustomPrompt('');
    } catch (err) {
      toast.error((err as Error).message || 'AI failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative" ref={panelRef}>
      <button
        onClick={() => setOpen(!open)}
        className={`p-1.5 rounded-lg transition-colors ${open ? 'bg-[#5eead4]/10 text-[#5eead4]' : 'text-muted hover:text-[#5eead4] hover:bg-[#5eead4]/10'}`}
        title="AI writing assistant"
      >
        <Sparkles className="w-4 h-4" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            className="absolute bottom-full right-0 mb-2 w-80 bg-elevated border border-default rounded-2xl shadow-2xl z-50 overflow-hidden"
          >
            <div className="flex items-center justify-between p-3 border-b border-soft">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg gradient-funky flex items-center justify-center">
                  <Wand2 className="w-4 h-4 text-on-funky" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-primary">AI Assistant</p>
                  {quota != null && (
                    <p className="text-[10px] text-muted">{quota} generations left today</p>
                  )}
                </div>
              </div>
              <button onClick={() => setOpen(false)} className="p-1 text-muted hover:text-primary">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 space-y-2 max-h-80 overflow-y-auto">
              <p className="text-xs text-muted">
                {currentText ? 'Refine your message:' : 'Ask AI to help you write:'}
              </p>

              <div className="grid grid-cols-2 gap-1.5">
                {QUICK_PROMPTS.map((q) => (
                  <button
                    key={q.label}
                    onClick={() => generate(q.prompt)}
                    disabled={loading}
                    className="text-xs px-2 py-2 bg-input hover:bg-bubble-in border border-soft rounded-lg text-secondary hover:text-primary transition-colors disabled:opacity-50"
                  >
                    {q.label}
                  </button>
                ))}
              </div>

              <div className="pt-2 border-t border-soft">
                <p className="text-xs text-muted mb-2">Custom prompt:</p>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={customPrompt}
                    onChange={(e) => setCustomPrompt(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && generateCustom()}
                    placeholder="Tell me a joke…"
                    className="flex-1 px-3 py-2 bg-input border border-soft rounded-lg text-primary placeholder:text-disabled text-xs focus:outline-none focus:border-[#5eead4]/40"
                  />
                  <button
                    onClick={generateCustom}
                    disabled={loading || !customPrompt.trim()}
                    className="p-2 bg-[#5eead4]/10 text-[#5eead4] hover:bg-[#5eead4]/20 rounded-lg disabled:opacity-50"
                  >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {loading && (
                <div className="flex items-center justify-center py-6 gap-2 text-muted text-sm">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  AI is thinking…
                </div>
              )}

              {result && !loading && (
                <div className="pt-2 border-t border-soft">
                  <p className="text-xs text-muted mb-2">Result:</p>
                  <div className="p-3 bg-gradient-to-br from-[#5eead4]/8 to-[#fbbf9a]/8 border border-[#5eead4]/20 rounded-lg text-sm text-secondary whitespace-pre-wrap max-h-40 overflow-y-auto">
                    {result}
                  </div>
                  <button
                    onClick={() => {
                      onInsert(result);
                      setOpen(false);
                      setResult('');
                    }}
                    className="w-full mt-2 py-2 gradient-funky text-on-funky text-xs font-semibold rounded-lg hover:shadow-lg transition-all flex items-center justify-center gap-1"
                  >
                    Insert into message
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
