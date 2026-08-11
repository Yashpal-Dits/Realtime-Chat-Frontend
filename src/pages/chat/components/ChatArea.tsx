import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Phone,
  Video,
  Send,
  Smile,
  Paperclip,
  Image as ImageIcon,
  Mic,
  Reply,
  MoreHorizontal,
  Trash2,
  Edit3,
  Pin,
  Bookmark,
  Check,
  Loader2,
  X,
  Search,
  Info,
  Bell,
  BellOff,
  Copy,
  FileText,
  Play,
  Pause,
  Download,
  Users as UsersIcon,
  Sun,
  Moon,
  Clock,
  AlertCircle,
} from 'lucide-react';
import { useChatStore } from '../../../store/chatStore';
import { useAuthStore } from '../../../store/authStore';
import { useThemeStore } from '../../../store/themeStore';
import { useCallStore } from '../../../store/callStore';
import { socketManager } from '../../../lib/socket';
import { api } from '../../../lib/api';
import { getUserMedia } from '../../../lib/webrtc';
import { format, isToday, isYesterday } from 'date-fns';
import toast from 'react-hot-toast';
import type { Message, Conversation } from '../../../types';
import AiAssistant from '../../../components/AiAssistant';

interface ChatAreaProps {
  onBack: () => void;
}

const QUICK_EMOJIS = ['👍', '❤️', '😂', '😮', '😢', '🎉', '🔥', '👏', '🙏', '😍', '🤔', '👀'];

const ALL_EMOJIS = [
  '😀', '😃', '😄', '😁', '😆', '😅', '🤣', '😂', '🙂', '🙃', '😉', '😊',
  '😇', '🥰', '😍', '🤩', '😘', '😗', '😚', '😙', '😋', '😛', '😜', '🤪',
  '😝', '🤑', '🤗', '🤭', '🤫', '🤔', '🤐', '🤨', '😐', '😑', '😶', '😏',
  '😒', '🙄', '😬', '🤥', '😌', '😔', '😪', '🤤', '😴', '😷', '🤒', '🤕',
  '🤢', '🤮', '🤧', '🥵', '🥶', '🥴', '😵', '🤯', '🤠', '🥳', '😎', '🤓',
  '🧐', '😕', '😟', '🙁', '☹️', '😮', '😯', '😲', '😳', '🥺', '😦', '😧',
  '😨', '😰', '😥', '😢', '😭', '😱', '😖', '😣', '😞', '😓', '😩', '😫',
  '🥱', '😤', '😡', '😠', '🤬', '😈', '👿', '💀', '☠️', '💩', '🤡', '👹',
  '👺', '👻', '👽', '👾', '🤖', '😺', '😸', '😹', '😻', '😼', '😽', '🙀',
  '😿', '😾', '👍', '👎', '👌', '🤌', '🤏', '✌️', '🤞', '🤟', '🤘', '🤙',
  '👈', '👉', '👆', '🖕', '👇', '☝️', '👋', '🤚', '🖐️', '✋', '🖖', '👏',
  '🙌', '👐', '🤲', '🤝', '🙏', '✍️', '💪', '🦾', '❤️', '🧡', '💛', '💚',
  '💙', '💜', '🖤', '🤍', '🤎', '💔', '❣️', '💕', '💞', '💓', '💗', '💖',
  '💘', '💝', '💟', '🔥', '✨', '🎉', '🎊', '🎁', '🏆', '🥇', '⭐', '🌟',
  '💯', '✅', '❌', '⚠️', '🚫', '💬', '👀', '🙈', '🙉', '🙊', '💭', '🎵',
];

export default function ChatArea({ onBack }: ChatAreaProps) {
  const { user } = useAuthStore();
  const { theme: _theme, toggle: toggleTheme } = useThemeStore();
  if (user?.id) (window as any).__pulseMe = user.id;
  const { startOutgoing } = useCallStore();
  const {
    currentConversation,
    messages,
    fetchMessages,
    isLoadingMessages,
    hasMoreMessages,
    messageCursors,
    typingUsers,
    presenceMap,
    toggleMute,
    togglePinMessage,
    toggleBookmarkMessage,
    searchMessages,
    searchResults,
    isSearching,
    searchQuery,
    setSearchQuery,
    showSearch,
    setShowSearch,
    showInfo,
    setShowInfo,
  } = useChatStore();

  const [messageText, setMessageText] = useState('');
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState<string | null>(null);
  const [showFullEmoji, setShowFullEmoji] = useState(false);
  const [editingMessage, setEditingMessage] = useState<Message | null>(null);
  const [showMenu, setShowMenu] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [voiceDuration, setVoiceDuration] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const recordTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const conversationId = currentConversation?.id;
  const conversationMessages = useMemo(
    () => (conversationId ? messages[conversationId] || [] : []),
    [messages, conversationId],
  );

  // Load messages
  useEffect(() => {
    if (conversationId) {
      fetchMessages(conversationId);
    }
    setMessageText('');
    setReplyTo(null);
    setEditingMessage(null);
    setShowSearch(false);
    setSearchQuery('');
  }, [conversationId]);

  // Scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversationMessages.length, currentConversation?.id]);

  // Focus input
  useEffect(() => {
    inputRef.current?.focus();
  }, [conversationId, editingMessage?.id]);

  // Debounced search
  useEffect(() => {
    if (!showSearch || !conversationId) return;
    const t = setTimeout(() => {
      searchMessages(conversationId, searchQuery);
    }, 300);
    return () => clearTimeout(t);
  }, [searchQuery, showSearch, conversationId]);

  const handleTyping = useCallback(() => {
    if (!conversationId) return;
    socketManager.startTyping(conversationId);
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socketManager.stopTyping(conversationId);
    }, 2000);
  }, [conversationId]);

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      if (recordTimerRef.current) clearInterval(recordTimerRef.current);
    };
  }, []);

  // ─── Send message ──────────────────────────────────────────────────
  const handleSendMessage = () => {
    if (!messageText.trim() || !conversationId || !user) return;
    setIsSending(true);
    const content = messageText.trim();
    const replyId = replyTo?.id;
    setMessageText('');
    setReplyTo(null);
    socketManager.stopTyping(conversationId);

    if (editingMessage) {
      socketManager.editMessage(editingMessage.id, content, (msg, err) => {
        setIsSending(false);
        if (err || !msg) {
          toast.error(err?.message || 'Failed to edit');
          setMessageText(content);
        } else {
          setEditingMessage(null);
        }
        inputRef.current?.focus();
      });
      return;
    }

    // Optimistic message so UI feels instant (single grey clock).
    const tempId = `tmp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const optimistic: Message = {
      id: tempId,
      tempId,
      conversationId,
      sender: { ...user },
      type: 'TEXT',
      content,
      media: null,
      replyTo: replyId ?? null,
      reactions: {},
      editedAt: null,
      isDeleted: false,
      metadata: null,
      pinnedBy: null,
      pinnedAt: null,
      bookmarked: false,
      createdAt: new Date().toISOString(),
      pending: true,
      status: 'sending',
      failed: false,
    };
    useChatStore.getState().addOptimisticMessage(optimistic);

    socketManager.sendMessage(
      conversationId,
      content,
      'TEXT',
      replyId,
      undefined,
      (msg, err) => {
        setIsSending(false);
        if (err || !msg) {
          toast.error(err?.message || 'Failed to send message');
          useChatStore.getState().markFailed(tempId);
          setMessageText(content);
          if (replyId) setReplyTo(replyTo);
        } else {
          // Server confirmed → single grey tick ('sent'). Delivered/read
          // will come later via socket receipts.
          useChatStore.getState().confirmMessage(tempId, { ...msg, tempId: undefined });
          inputRef.current?.focus();
        }
      },
      tempId,
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    } else if (e.key === 'Escape') {
      if (editingMessage) {
        setEditingMessage(null);
        setMessageText('');
      }
      if (replyTo) setReplyTo(null);
      if (showEmojiPicker) setShowEmojiPicker(null);
      if (showMenu) setShowMenu(null);
    }
  };

  // ─── Reactions ─────────────────────────────────────────────────────
  const handleReaction = (messageId: string, emoji: string) => {
    // Check if user already reacted with this emoji
    const msg = conversationMessages.find((m) => m.id === messageId);
    const existing = msg?.reactions?.[emoji] || [];
    const mine = user?.id && existing.includes(user.id);
    if (mine) {
      socketManager.removeReaction(messageId, emoji);
    } else {
      socketManager.addReaction(messageId, emoji);
    }
    setShowEmojiPicker(null);
    setShowFullEmoji(false);
  };

  const handleDelete = (messageId: string) => {
    socketManager.deleteMessage(messageId, (res) => {
      if (res?.ok) {
        // handled via socket event MESSAGE_DELETED
      }
    });
    setShowMenu(null);
  };

  const handleEdit = (message: Message) => {
    setEditingMessage(message);
    setMessageText(message.content || '');
    setShowMenu(null);
  };

  const handleCopy = (content: string) => {
    navigator.clipboard?.writeText(content);
    toast.success('Copied!');
    setShowMenu(null);
  };

  const handleReply = (msg: Message) => {
    setReplyTo(msg);
    setShowMenu(null);
    inputRef.current?.focus();
  };

  // ─── File Upload ──────────────────────────────────────────────────
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !conversationId || !user) return;
    setUploading(file.name);
    try {
      const result = await api.uploadFile(file);
      const msgType = file.type.startsWith('image/')
        ? 'IMAGE'
        : file.type.startsWith('video/')
          ? 'VIDEO'
          : file.type.startsWith('audio/')
            ? 'VOICE'
            : 'FILE';
      const tempId = `tmp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const optimistic: Message = {
        id: tempId,
        tempId,
        conversationId,
        sender: { ...user },
        type: msgType as Message['type'],
        content: null,
        media: {
          url: result.url,
          type: msgType as Message['type'],
          mimeType: result.mimeType || file.type,
          sizeBytes: result.sizeBytes || file.size,
          width: result.width,
          height: result.height,
          durationSec: result.durationSec,
          originalName: file.name,
        },
        replyTo: null,
        reactions: {},
        editedAt: null,
        isDeleted: false,
        metadata: null,
        pinnedBy: null,
        pinnedAt: null,
        bookmarked: false,
        createdAt: new Date().toISOString(),
        pending: true,
        status: 'sending',
        failed: false,
      };
      useChatStore.getState().addOptimisticMessage(optimistic);

      socketManager.sendMediaMessage(conversationId, {
        url: result.url,
        type: msgType,
        mimeType: result.mimeType || file.type,
        sizeBytes: result.sizeBytes || file.size,
        width: result.width,
        height: result.height,
        durationSec: result.durationSec,
        originalName: file.name,
      }, undefined, (msg, err) => {
        if (err || !msg) {
          toast.error(err?.message || 'Failed to send media');
          useChatStore.getState().markFailed(tempId);
        } else {
          useChatStore.getState().confirmMessage(tempId, { ...msg, tempId: undefined });
        }
      }, tempId);
    } catch (err) {
      toast.error((err as Error).message || 'Upload failed');
    } finally {
      setUploading(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      if (imageInputRef.current) imageInputRef.current.value = '';
    }
  };

  // ─── Voice recording (simple simulation: sends audio file via browser MediaRecorder)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      recordedChunksRef.current = [];
      mr.ondataavailable = (e) => {
        if (e.data.size > 0) recordedChunksRef.current.push(e.data);
      };
      mr.onstop = async () => {
        const blob = new Blob(recordedChunksRef.current, { type: 'audio/webm' });
        stream.getTracks().forEach((t) => t.stop());
        if (!conversationId || !user) return;
        setUploading('voice');
        try {
          const file = new File([blob], `voice-${Date.now()}.webm`, { type: 'audio/webm' });
          const result = await api.uploadFile(file);
          const tempId = `tmp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
          const optimistic: Message = {
            id: tempId,
            tempId,
            conversationId,
            sender: { ...user },
            type: 'VOICE',
            content: null,
            media: {
              url: result.url,
              type: 'VOICE',
              mimeType: 'audio/webm',
              sizeBytes: blob.size,
              durationSec: voiceDuration,
              originalName: file.name,
            },
            replyTo: null,
            reactions: {},
            editedAt: null,
            isDeleted: false,
            metadata: null,
            pinnedBy: null,
            pinnedAt: null,
            bookmarked: false,
            createdAt: new Date().toISOString(),
            pending: true,
            status: 'sending',
            failed: false,
          };
          useChatStore.getState().addOptimisticMessage(optimistic);
          socketManager.sendMediaMessage(conversationId, {
            url: result.url,
            type: 'VOICE',
            mimeType: 'audio/webm',
            sizeBytes: blob.size,
            durationSec: voiceDuration,
            originalName: file.name,
          }, undefined, (msg, err) => {
            if (err || !msg) {
              toast.error('Failed to send voice message');
              useChatStore.getState().markFailed(tempId);
            } else {
              useChatStore.getState().confirmMessage(tempId, { ...msg, tempId: undefined });
            }
          }, tempId);
        } catch (err) {
          toast.error('Voice message failed');
        } finally {
          setUploading(null);
        }
      };
      mr.start();
      mediaRecorderRef.current = mr;
      setRecording(true);
      setVoiceDuration(0);
      recordTimerRef.current = setInterval(() => setVoiceDuration((d) => d + 1), 1000);
    } catch {
      toast.error('Microphone access denied');
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    if (recordTimerRef.current) clearInterval(recordTimerRef.current);
    setRecording(false);
  };

  const toggleRecord = () => {
    if (recording) stopRecording();
    else startRecording();
  };

  // ─── Helpers ──────────────────────────────────────────────────────
  const getConversationName = (conv: Conversation): string => {
    if (conv.name) return conv.name;
    const other = conv.members?.find((m) => m.user.id !== user?.id);
    return other?.user?.displayName || 'Unknown';
  };

  const getOtherUserId = (conv: Conversation): string | undefined => {
    if (conv.type !== 'DIRECT') return undefined;
    return conv.members?.find((m) => m.user.id !== user?.id)?.user.id;
  };

  const isOnline = (): boolean => {
    if (!currentConversation) return false;
    const other = getOtherUserId(currentConversation);
    if (!other) return false;
    return presenceMap[other]?.status === 'online';
  };

  const getTypingText = (): string | null => {
    if (!conversationId) return null;
    const typing = typingUsers[conversationId]?.filter((id) => id !== user?.id);
    if (!typing?.length) return null;
    if (typing.length === 1) {
      const member = currentConversation?.members?.find((m) => m.user.id === typing[0]);
      return `${member?.user?.displayName || 'Someone'} is typing…`;
    }
    return `${typing.length} people are typing…`;
  };

  const formatVoiceDuration = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const groupMessagesByDate = (msgs: Message[]) => {
    const groups: { date: string; messages: Message[] }[] = [];
    let currentDate = '';
    // messages come in reverse order (newest first in store). reverse to chronological
    [...msgs].reverse().forEach((msg) => {
      const msgDate = new Date(msg.createdAt);
      let dateStr = '';
      if (isToday(msgDate)) dateStr = 'Today';
      else if (isYesterday(msgDate)) dateStr = 'Yesterday';
      else dateStr = format(msgDate, 'MMMM d, yyyy');
      if (dateStr !== currentDate) {
        currentDate = dateStr;
        groups.push({ date: dateStr, messages: [] });
      }
      groups[groups.length - 1].messages.push(msg);
    });
    return groups;
  };

  const hasUserReacted = (msg: Message, emoji: string) => {
    if (!user?.id) return false;
    return (msg.reactions?.[emoji] || []).includes(user.id);
  };

  if (!currentConversation) return null;

  const typingText = getTypingText();
  const messageGroups = showSearch && searchQuery.trim()
    ? [{ date: 'Search Results', messages: searchResults }]
    : groupMessagesByDate(conversationMessages);

  const otherId = getOtherUserId(currentConversation);
  const onlineStatus =
    currentConversation.type === 'DIRECT'
      ? isOnline()
        ? 'Online'
        : otherId && presenceMap[otherId]?.lastSeenAt
          ? `Last seen ${formatDistance(new Date(presenceMap[otherId].lastSeenAt as string))}`
          : 'Offline'
      : `${currentConversation.memberCount} members`;

  function formatDistance(date: Date) {
    return formatDistanceToNowCompat(date);
  }

  // ── Start a voice/video call ──────────────────────────────────────
  async function startCall(type: 'voice' | 'video') {
    if (!currentConversation || !user) return;
    if (currentConversation.type !== 'DIRECT') {
      toast('Group calls coming soon!');
      return;
    }
    const other = currentConversation.members?.find((m) => m.user.id !== user.id);
    if (!other) {
      toast.error('Could not find the other user');
      return;
    }
    if (useCallStore.getState().status !== 'idle') {
      toast.error('You are already in a call');
      return;
    }

    // Request mic/camera HERE (inside the user gesture) so the browser shows
    // the permission prompt in direct response to the button click.
    let stream: MediaStream | null = null;
    try {
      stream = await getUserMedia(type === 'video');
    } catch (e: any) {
      toast.error(e?.message || 'Microphone/camera permission denied');
      return;
    }

    socketManager.callInvite(
      other.user.id,
      currentConversation.id,
      type,
      (res, err) => {
        if (!res?.ok || !res.callId) {
          stream?.getTracks().forEach((t) => t.stop());
          toast.error(err?.message || 'Could not start call');
          return;
        }
        startOutgoing({
          callId: res.callId,
          remoteUserId: other.user.id,
          remoteUser: other.user,
          conversationId: currentConversation.id,
          type,
          localStream: stream,
        });
      },
    );
  }

  return (
    <div className="h-full flex flex-col bg-app">
      {/* Hidden file inputs */}
      <input
        type="file"
        ref={imageInputRef}
        accept="image/*,video/*"
        className="hidden"
        onChange={handleFileUpload}
      />
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        onChange={handleFileUpload}
      />

      {/* ─── HEADER ─────────────────────────────────────────────────── */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-soft bg-surface/80 backdrop-blur-xl z-10">
        <button onClick={onBack} className="md:hidden p-2 -ml-2 text-muted hover:text-primary">
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="relative flex-shrink-0">
          {currentConversation.avatarUrl ? (
            <img src={currentConversation.avatarUrl} alt="" className="w-10 h-10 rounded-full object-cover" />
          ) : (
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#5eead4]/15 to-[#fbbf9a]/15 flex items-center justify-center text-lg">
              {currentConversation.type === 'GROUP' ? (
                <UsersIcon className="w-5 h-5 text-secondary" />
              ) : (
                getConversationName(currentConversation).charAt(0).toUpperCase()
              )}
            </div>
          )}
          {currentConversation.type === 'DIRECT' && (
            <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-surface ${isOnline() ? 'bg-emerald-400' : 'bg-gray-500'}`} />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <h2 className="font-semibold text-primary truncate">{getConversationName(currentConversation)}</h2>
          <p className={`text-xs ${typingText ? 'text-[#5eead4]' : 'text-muted'}`}>
            {typingText || (uploading ? `Uploading ${uploading}...` : onlineStatus)}
          </p>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            title={_theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="md:hidden p-2 rounded-lg text-muted hover:text-primary hover:bg-hover transition-colors"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={_theme}
                initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
                animate={{ rotate: 0, opacity: 1, scale: 1 }}
                exit={{ rotate: 90, opacity: 0, scale: 0.6 }}
                transition={{ duration: 0.2 }}
                className="flex"
              >
                {_theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </motion.span>
            </AnimatePresence>
          </button>
          <button
            onClick={() => setShowSearch(!showSearch)}
            className={`p-2 rounded-lg transition-colors ${showSearch ? 'bg-[#5eead4]/10 text-[#5eead4]' : 'text-muted hover:text-primary hover:bg-hover'}`}
            title="Search"
          >
            <Search className="w-5 h-5" />
          </button>
          <button
            onClick={() => toggleMute(currentConversation.id)}
            className="p-2 text-muted hover:text-primary hover:bg-hover rounded-lg transition-colors"
            title={currentConversation.muted ? 'Unmute' : 'Mute'}
          >
            {currentConversation.muted ? <BellOff className="w-5 h-5" /> : <Bell className="w-5 h-5" />}
          </button>
          <button
            onClick={() => startCall('voice')}
            className="p-2 text-muted hover:text-primary hover:bg-hover rounded-lg transition-colors"
            title="Voice call"
          >
            <Phone className="w-5 h-5" />
          </button>
          <button
            onClick={() => startCall('video')}
            className="p-2 text-muted hover:text-primary hover:bg-hover rounded-lg transition-colors"
            title="Video call"
          >
            <Video className="w-5 h-5" />
          </button>
          <button
            onClick={() => setShowInfo(!showInfo)}
            className={`p-2 rounded-lg transition-colors ${showInfo ? 'bg-[#5eead4]/10 text-[#5eead4]' : 'text-muted hover:text-primary hover:bg-hover'}`}
            title="Info"
          >
            <Info className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Search bar */}
      <AnimatePresence>
        {showSearch && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-b border-soft bg-surface overflow-hidden"
          >
            <div className="p-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search messages..."
                  className="w-full pl-10 pr-10 py-2 bg-input border border-soft rounded-xl text-primary placeholder:text-disabled focus:outline-none focus:border-[#5eead4]/40 text-sm"
                />
                {isSearching && <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted animate-spin" />}
                {searchQuery && !isSearching && (
                  <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-primary">
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Messages + Info Panel */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        {/* Messages */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1 scroll-smooth">
            {!showSearch && hasMoreMessages[conversationId!] && messageCursors[conversationId!] && (
              <div className="text-center pb-2">
                <button
                  onClick={() => fetchMessages(conversationId!, true)}
                  disabled={isLoadingMessages}
                  className="text-sm text-[#5eead4] hover:text-[#a7f3d0] disabled:opacity-50"
                >
                  {isLoadingMessages ? <Loader2 className="w-4 h-4 animate-spin inline" /> : 'Load older messages'}
                </button>
              </div>
            )}

            {messageGroups.map((group) => (
              <div key={group.date}>
                <div className="flex items-center gap-4 my-6">
                  <div className="flex-1 h-px bg-bubble-in" />
                  <span className="text-xs text-muted font-medium px-2">{group.date}</span>
                  <div className="flex-1 h-px bg-bubble-in" />
                </div>
                <div className="space-y-1.5">
                  {group.messages.map((msg) => (
                    <MessageBubble
                      key={msg.id}
                      msg={msg}
                      isOwn={msg.sender?.id === user?.id}
                      isGroup={currentConversation.type === 'GROUP'}
                      showEmojiPicker={showEmojiPicker === msg.id}
                      setShowEmojiPicker={setShowEmojiPicker}
                      showMenu={showMenu === msg.id}
                      setShowMenu={setShowMenu}
                      showFullEmoji={showFullEmoji && showEmojiPicker === msg.id}
                      setShowFullEmoji={setShowFullEmoji}
                      onReaction={handleReaction}
                      onReply={() => handleReply(msg)}
                      onEdit={() => handleEdit(msg)}
                      onDelete={() => handleDelete(msg.id)}
                      onCopy={() => handleCopy(msg.content || '')}
                      onPin={() => { togglePinMessage(msg.id, msg.conversationId); setShowMenu(null); }}
                      onBookmark={() => { toggleBookmarkMessage(msg.id); setShowMenu(null); }}
                      hasUserReacted={hasUserReacted}
                      highlighted={showSearch && searchQuery.trim().length > 0}
                    />
                  ))}
                  {group.messages.length === 0 && !isSearching && (
                    <p className="text-center text-sm text-muted py-8">No messages found</p>
                  )}
                </div>
              </div>
            ))}

            <AnimatePresence>
              {typingText && !showSearch && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  className="flex items-center gap-2 pt-2"
                >
                  <div className="px-4 py-2.5 bg-bubble-in rounded-2xl rounded-bl-md">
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
              )}
            </AnimatePresence>

            <div ref={messagesEndRef} />
          </div>

          {/* Reply / Edit banner */}
          <AnimatePresence>
            {(replyTo || editingMessage) && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="px-4 pt-2 bg-surface border-t border-soft overflow-hidden"
              >
                <div className={`flex items-center gap-3 p-2.5 bg-input rounded-lg border-l-2 ${editingMessage ? 'border-amber-500' : 'border-[#5eead4]'}`}>
                  <div className="flex-1 min-w-0">
                    <p className={`text-xs font-medium ${editingMessage ? 'text-amber-400' : 'text-[#5eead4]'}`}>
                      {editingMessage ? 'Editing message' : `Replying to ${replyTo?.sender?.displayName}`}
                    </p>
                    {replyTo && <p className="text-sm text-muted truncate">{replyTo.content || (replyTo.media ? '📎 Attachment' : '')}</p>}
                  </div>
                  <button
                    onClick={() => { setReplyTo(null); setEditingMessage(null); setMessageText(''); }}
                    className="p-1 text-muted hover:text-primary text-lg"
                  >
                    ✕
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Input */}
          <div className="px-4 py-3 bg-surface border-t border-soft">
            {recording && (
              <div className="mb-2 flex items-center justify-between p-2 bg-red-500/10 border border-red-500/30 rounded-xl">
                <div className="flex items-center gap-2">
                  <motion.div animate={{ opacity: [1, 0.3, 1] }} transition={{ repeat: Infinity, duration: 1 }} className="w-3 h-3 rounded-full bg-red-500" />
                  <span className="text-sm text-red-400 font-medium">Recording… {formatVoiceDuration(voiceDuration)}</span>
                </div>
                <button onClick={stopRecording} className="px-4 py-1.5 bg-red-500 text-primary text-sm font-semibold rounded-lg">
                  Send
                </button>
              </div>
            )}
            <div className="flex items-end gap-2">
              <button
                onClick={() => imageInputRef.current?.click()}
                disabled={recording}
                className="p-2.5 text-muted hover:text-primary hover:bg-hover rounded-xl transition-colors flex-shrink-0 disabled:opacity-30"
                title="Attach image"
              >
                <ImageIcon className="w-5 h-5" />
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={recording}
                className="p-2.5 text-muted hover:text-primary hover:bg-hover rounded-xl transition-colors flex-shrink-0 disabled:opacity-30"
                title="Attach file"
              >
                <Paperclip className="w-5 h-5" />
              </button>

              <div className="flex-1 relative">
                <textarea
                  ref={inputRef}
                  value={messageText}
                  onChange={(e) => {
                    setMessageText(e.target.value);
                    handleTyping();
                  }}
                  onKeyDown={handleKeyDown}
                  placeholder={recording ? '' : editingMessage ? 'Edit message…' : 'Type a message…'}
                  rows={1}
                  disabled={recording}
                  className="w-full pl-4 pr-16 py-2.5 bg-input border border-soft rounded-xl text-primary placeholder:text-disabled focus:outline-none focus:border-[#5eead4]/40 resize-none text-sm leading-relaxed disabled:opacity-50"
                  style={{ minHeight: '42px', maxHeight: '120px' }}
                />
                <div className="absolute right-2 bottom-1.5 flex items-center gap-0.5">
                  <AiAssistant onInsert={(text) => setMessageText(text)} currentText={messageText} />
                  <button
                    onClick={() => setShowFullEmoji(!showFullEmoji)}
                    className="p-1 text-muted hover:text-primary rounded"
                    title="Emoji"
                  >
                    <Smile className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <button
                onClick={toggleRecord}
                disabled={!!messageText.trim()}
                className={`p-2.5 rounded-xl transition-colors flex-shrink-0 disabled:opacity-30 ${
                  recording ? 'bg-red-500 text-primary' : 'text-muted hover:text-primary hover:bg-hover'
                }`}
                title={recording ? 'Stop recording' : 'Voice message'}
              >
                <Mic className="w-5 h-5" />
              </button>

              <button
                onClick={handleSendMessage}
                disabled={!messageText.trim() || isSending || recording}
                className="p-2.5 gradient-funky rounded-xl hover:shadow-lg hover:shadow-[#a78bfa]/30 transition-all disabled:opacity-30 disabled:cursor-not-allowed flex-shrink-0"
              >
                {isSending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
              </button>
            </div>

            {/* Full emoji panel */}
            <AnimatePresence>
              {showFullEmoji && (
                <motion.div
                  initial={{ opacity: 0, y: 10, height: 0 }}
                  animate={{ opacity: 1, y: 0, height: 'auto' }}
                  exit={{ opacity: 0, y: 10, height: 0 }}
                  className="mt-2 p-2 bg-elevated border border-default rounded-xl overflow-hidden"
                >
                  <div className="max-h-48 overflow-y-auto grid grid-cols-10 gap-1">
                    {ALL_EMOJIS.map((e, i) => (
                      <button
                        key={i}
                        onClick={() => {
                          setMessageText((t) => t + e);
                          setShowFullEmoji(false);
                          inputRef.current?.focus();
                        }}
                        className="p-1.5 hover:bg-active rounded-lg text-xl transition-colors hover:scale-110"
                      >
                        {e}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Info Panel */}
        <AnimatePresence>
          {showInfo && <InfoPanel />}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ─── Message Bubble ────────────────────────────────────────────────────────
function formatDistanceToNowCompat(date: Date) {
  const now = Date.now();
  const diff = Math.floor((now - date.getTime()) / 1000);
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

interface MessageBubbleProps {
  msg: Message;
  isOwn: boolean;
  isGroup: boolean;
  showEmojiPicker: boolean;
  setShowEmojiPicker: (id: string | null) => void;
  showMenu: boolean;
  setShowMenu: (id: string | null) => void;
  showFullEmoji: boolean;
  setShowFullEmoji: (v: boolean) => void;
  onReaction: (id: string, emoji: string) => void;
  onReply: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onCopy: () => void;
  onPin: () => void;
  onBookmark: () => void;
  hasUserReacted: (msg: Message, emoji: string) => boolean;
  highlighted: boolean;
}

function MessageBubble({
  msg,
  isOwn,
  isGroup,
  showEmojiPicker,
  setShowEmojiPicker,
  showMenu,
  setShowMenu,
  showFullEmoji,
  setShowFullEmoji,
  onReaction,
  onReply,
  onEdit,
  onDelete,
  onCopy,
  onPin,
  onBookmark,
  hasUserReacted,
  highlighted,
}: MessageBubbleProps) {
  const [voicePlaying, setVoicePlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const toggleVoice = () => {
    if (!audioRef.current && msg.media?.url) {
      audioRef.current = new Audio(msg.media.url);
      audioRef.current.onended = () => setVoicePlaying(false);
    }
    if (voicePlaying) {
      audioRef.current?.pause();
      setVoicePlaying(false);
    } else {
      audioRef.current?.play();
      setVoicePlaying(true);
    }
  };

  const renderMedia = () => {
    if (!msg.media) return null;
    const { url, type, mimeType, originalName, sizeBytes } = msg.media;
    if (type === 'IMAGE' || mimeType?.startsWith('image/')) {
      return (
        <a href={url} target="_blank" rel="noopener noreferrer" className="block mb-1 max-w-xs">
          <img src={url} alt="" className="rounded-xl max-h-80 w-full object-cover" loading="lazy" />
        </a>
      );
    }
    if (type === 'VIDEO' || mimeType?.startsWith('video/')) {
      return (
        <video src={url} controls className="rounded-xl max-h-80 max-w-xs mb-1" />
      );
    }
    if (type === 'VOICE' || mimeType?.startsWith('audio/')) {
      const dur = msg.media.durationSec || 0;
      return (
        <div className={`flex items-center gap-3 py-2 min-w-[200px] ${isOwn ? '' : ''}`}>
          <button
            onClick={toggleVoice}
            className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition ${
              isOwn ? 'bubble-self-media hover:bubble-self-media' : 'bubble-in-media hover:bubble-in-media'
            }`}
          >
            {voicePlaying
              ? <Pause className={`w-5 h-5 ${isOwn ? 'icon-self' : 'icon-in'}`} />
              : <Play className={`w-5 h-5 ml-0.5 ${isOwn ? 'icon-self' : 'icon-in'}`} />}
          </button>
          <div className="flex-1">
            <div className="flex gap-0.5 items-end h-6">
              {Array.from({ length: 20 }).map((_, i) => (
                <div
                  key={i}
                  className={`w-1 bg-current opacity-60 rounded-full ${isOwn ? 'icon-self' : 'icon-in'}`}
                  style={{ height: `${30 + Math.sin(i * 0.5) * 40 + Math.random() * 30}%` }}
                />
              ))}
            </div>
            <p className={`text-[10px] opacity-70 mt-1`}>
              {dur ? `${Math.floor(dur / 60)}:${Math.floor(dur % 60).toString().padStart(2, '0')}` : '0:00'}
            </p>
          </div>
        </div>
      );
    }
    // File
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className={`flex items-center gap-3 p-3 rounded-xl mb-1 min-w-[220px] max-w-xs transition-colors ${
        isOwn ? 'bubble-self-media hover:bubble-self-media' : 'bubble-in-file hover:bg-active'
      }`}>
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${isOwn ? 'bg-[var(--bubble-self-media-bg)]' : 'bubble-in-media'}`}>
          <FileText className={`w-5 h-5 ${isOwn ? 'icon-self' : 'icon-in'}`} />
        </div>
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-medium truncate ${isOwn ? 'icon-self' : ''}`}>{originalName || 'File'}</p>
          <p className={`text-xs opacity-70`}>{sizeBytes ? formatBytes(sizeBytes) : ''}</p>
        </div>
        <Download className={`w-4 h-4 opacity-70 flex-shrink-0 ${isOwn ? 'icon-self' : 'icon-in'}`} />
      </a>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={`flex ${isOwn ? 'justify-end' : 'justify-start'} group relative ${highlighted ? 'bg-yellow-500/10 -mx-2 px-2 py-1 rounded-lg' : ''}`}
    >
      <div className="max-w-[85%] sm:max-w-[70%]">
        {!isOwn && isGroup && !msg.isDeleted && msg.sender && (
          <p className="text-xs text-[#5eead4] font-medium mb-0.5 ml-1">{msg.sender.displayName}</p>
        )}

        {/* Reply-to preview */}
        {msg.replyTo && !msg.isDeleted && (
          <div className={`mb-1 px-3 py-1.5 rounded-lg text-xs bg-input border-l-2 border-[#5eead4]/60 ${isOwn ? 'ml-auto max-w-[90%]' : 'max-w-[90%]'}`}>
            <p className="text-[#5eead4]/80 font-medium">Reply</p>
            <p className="text-muted truncate">Message</p>
          </div>
        )}

        <div className="flex items-end gap-1.5">
          {!isOwn && !isGroup && (
            <div className="w-7 h-7 rounded-full overflow-hidden flex-shrink-0 self-end mb-0.5">
              {msg.sender?.avatarUrl ? (
                <img src={msg.sender.avatarUrl} alt="" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#5eead4]/15 to-[#fbbf9a]/15 flex items-center justify-center text-xs font-bold">
                  {msg.sender?.displayName?.charAt(0) || '?'}
                </div>
              )}
            </div>
          )}
          <div
            className={`relative px-4 py-2.5 rounded-2xl ${
              msg.isDeleted
                ? 'bg-input text-muted italic'
                : isOwn
                  ? 'bg-bubble-self bg-bubble-self-text rounded-br-md shadow-md shadow-[#a78bfa]/15'
                  : 'bg-elevated text-secondary rounded-bl-md border border-subtle'
            }`}
          >
            {msg.isDeleted ? (
              <p className="text-sm">This message was deleted</p>
            ) : (
              <>
                {renderMedia()}
                {msg.content && <p className="text-sm whitespace-pre-wrap break-words">{msg.content}</p>}
                <div className={`flex items-center gap-1.5 mt-1 ${isOwn ? 'justify-end' : ''}`}>
                  {!msg.isDeleted && (
                    <>
                      <span className={`text-[10px] ${isOwn ? 'text-bubble-self-sub' : 'text-muted'}`}>
                        {formatMessageTime(new Date(msg.createdAt))}
                        {msg.editedAt && ' · edited'}
                        {msg.pinnedBy && ' · 📌'}
                        {msg.bookmarked && ' · 🔖'}
                      </span>
                      {isOwn && <MessageTick status={msg.status} pending={!!msg.pending} failed={!!msg.failed} />}
                    </>
                  )}
                </div>
              </>
            )}
          </div>

          {!msg.isDeleted && (
            <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 self-end">
              <button onClick={() => setShowEmojiPicker(showEmojiPicker ? null : msg.id)} className="p-1.5 text-muted hover:text-primary hover:bg-bubble-in rounded-lg" title="React">
                <Smile className="w-3.5 h-3.5" />
              </button>
              <button onClick={onReply} className="p-1.5 text-muted hover:text-primary hover:bg-bubble-in rounded-lg" title="Reply">
                <Reply className="w-3.5 h-3.5" />
              </button>
              <button onClick={() => setShowMenu(showMenu ? null : msg.id)} className="p-1.5 text-muted hover:text-primary hover:bg-bubble-in rounded-lg" title="More">
                <MoreHorizontal className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Reactions */}
        {!msg.isDeleted && msg.reactions && Object.keys(msg.reactions).length > 0 && (
          <div className={`flex flex-wrap gap-1 mt-1 ${isOwn ? 'justify-end' : ''} pl-8`}>
            {Object.entries(msg.reactions)
              .filter(([, uids]) => uids.length > 0)
              .map(([emoji, uids]) => (
                <button
                  key={emoji}
                  onClick={() => onReaction(msg.id, emoji)}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs transition-colors ${
                    hasUserReacted(msg, emoji)
                      ? 'bg-[#5eead4]/20 border border-[#5eead4]/40'
                      : 'bg-hover hover:bg-active border border-transparent'
                  }`}
                >
                  {emoji} {uids.length}
                </button>
              ))}
          </div>
        )}

        {/* Quick emoji picker */}
        <AnimatePresence>
          {showEmojiPicker && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 4 }}
              className={`absolute z-20 mt-1 p-1.5 bg-elevated border border-default rounded-xl shadow-xl flex flex-col gap-0.5 ${isOwn ? 'right-0' : 'left-8'}`}
            >
              <div className="flex gap-0.5">
                {QUICK_EMOJIS.slice(0, 8).map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => onReaction(msg.id, emoji)}
                    className={`p-1.5 hover:bg-active rounded-lg text-lg hover:scale-110 ${hasUserReacted(msg, emoji) ? 'bg-[#5eead4]/10' : ''}`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
              <button onClick={() => setShowFullEmoji(!showFullEmoji)} className="text-xs text-muted hover:text-primary py-1">
                {showFullEmoji ? 'Less' : 'More…'}
              </button>
              {showFullEmoji && (
                <div className="max-h-40 overflow-y-auto grid grid-cols-8 gap-0.5 pt-1 border-t border-default">
                  {ALL_EMOJIS.map((e, i) => (
                    <button
                      key={i}
                      onClick={() => onReaction(msg.id, e)}
                      className="p-1 hover:bg-active rounded text-lg hover:scale-110"
                    >
                      {e}
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Message menu */}
        <AnimatePresence>
          {showMenu && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 4 }}
              className={`absolute z-20 mt-1 py-1.5 bg-elevated border border-default rounded-xl shadow-xl min-w-[160px] ${isOwn ? 'right-0' : 'left-8'}`}
            >
              {msg.content && (
                <button onClick={onCopy} className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-secondary hover:bg-hover">
                  <Copy className="w-4 h-4" /> Copy text
                </button>
              )}
              <button onClick={onReply} className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-secondary hover:bg-hover">
                <Reply className="w-4 h-4" /> Reply
              </button>
              <button onClick={onPin} className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-secondary hover:bg-hover">
                <Pin className="w-4 h-4" /> {msg.pinnedBy ? 'Unpin' : 'Pin'}
              </button>
              <button onClick={onBookmark} className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-secondary hover:bg-hover">
                <Bookmark className="w-4 h-4" /> {msg.bookmarked ? 'Remove bookmark' : 'Bookmark'}
              </button>
              {isOwn && msg.content && (
                <button onClick={onEdit} className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-secondary hover:bg-hover">
                  <Edit3 className="w-4 h-4" /> Edit
                </button>
              )}
              {isOwn && (
                <button onClick={onDelete} className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-red-400 hover:bg-hover">
                  <Trash2 className="w-4 h-4" /> Delete
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

/**
 * WhatsApp-style message ticks.
 *  • Clock icon            → sending (pending)
 *  • single grey check     → sent
 *  • double grey checks    → delivered to recipient
 *  • double blue checks    → read by recipient
 *  • red alert circle      → failed to send
 */
function MessageTick({
  status,
  pending,
  failed,
}: {
  status?: 'sending' | 'sent' | 'delivered' | 'read';
  pending: boolean;
  failed: boolean;
}) {
  const sub = 'text-bubble-self-sub';
  const cls = `w-[14px] h-[14px] ${sub} shrink-0`;
  if (failed) {
    return <AlertCircle className={`${cls} !text-red-400`} aria-label="Failed to send" />;
  }
  if (pending || status === 'sending') {
    return <Clock className={cls} aria-label="Sending" />;
  }
  if (status === 'read') {
    // Blue read ticks
    return (
      <span className="relative shrink-0 w-[18px] h-[14px]" aria-label="Read">
        <Check className="absolute left-0 top-0 w-[14px] h-[14px] text-sky-400" strokeWidth={3} />
        <Check className="absolute left-[6px] top-0 w-[14px] h-[14px] text-sky-400" strokeWidth={3} />
      </span>
    );
  }
  if (status === 'delivered') {
    return (
      <span className="relative shrink-0 w-[18px] h-[14px]" aria-label="Delivered">
        <Check className={`absolute left-0 top-0 w-[14px] h-[14px] ${sub}`} strokeWidth={3} />
        <Check className={`absolute left-[6px] top-0 w-[14px] h-[14px] ${sub}`} strokeWidth={3} />
      </span>
    );
  }
  // default: sent (single tick)
  return <Check className={cls} strokeWidth={3} aria-label="Sent" />;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function formatMessageTime(date: Date) {
  if (isToday(date)) return format(date, 'h:mm a');
  if (isYesterday(date)) return `Yesterday ${format(date, 'h:mm a')}`;
  return format(date, 'MMM d, h:mm a');
}

// ─── Info Side Panel ──────────────────────────────────────────────────
import { formatDistanceToNow } from 'date-fns';

function InfoPanel() {
  const {
    currentConversation,
    setShowInfo,
    messages,
  } = useChatStore();
  const { user } = useAuthStore();
  const [tab, setTab] = useState<'media' | 'files' | 'members'>('members');
  if (!currentConversation) return null;

  const convMessages = messages[currentConversation.id] || [];
  const mediaMsgs = convMessages.filter((m) => m.media && (m.media.type === 'IMAGE' || m.media.type === 'VIDEO'));
  const fileMsgs = convMessages.filter((m) => m.media && m.media.type === 'FILE');

  return (
    <motion.div
      initial={{ width: 0, opacity: 0 }}
      animate={{ width: 300, opacity: 1 }}
      exit={{ width: 0, opacity: 0 }}
      className="border-l border-soft bg-surface flex-shrink-0 overflow-hidden flex flex-col"
    >
      <div className="p-4 border-b border-soft flex items-center justify-between">
        <h3 className="font-semibold text-primary">
          {currentConversation.type === 'DIRECT' ? 'Contact info' : 'Group info'}
        </h3>
        <button onClick={() => setShowInfo(false)} className="p-1 text-muted hover:text-primary">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-6 text-center border-b border-soft">
        {currentConversation.avatarUrl ? (
          <img src={currentConversation.avatarUrl} alt="" className="w-20 h-20 rounded-full mx-auto object-cover mb-3" />
        ) : (
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#5eead4]/15 to-[#fbbf9a]/15 flex items-center justify-center text-2xl mx-auto mb-3">
            {currentConversation.name?.charAt(0).toUpperCase() || '?'}
          </div>
        )}
        <h4 className="text-primary font-semibold">
          {currentConversation.name ||
            currentConversation.members?.find((m) => m.user.id !== user?.id)?.user.displayName}
        </h4>
        <p className="text-xs text-muted mt-1">
          Created {formatDistanceToNow(new Date(currentConversation.createdAt), { addSuffix: true })}
        </p>
        {currentConversation.description && (
          <p className="text-sm text-muted mt-3">{currentConversation.description}</p>
        )}
      </div>

      <div className="flex border-b border-soft">
        {(['members', 'media', 'files'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-3 text-xs font-medium capitalize transition-colors ${
              tab === t ? 'text-[#5eead4] border-b-2 border-[#5eead4]' : 'text-muted hover:text-primary'
            }`}
          >
            {t}
            {t === 'members' && ` (${currentConversation.memberCount})`}
            {t === 'media' && ` (${mediaMsgs.length})`}
            {t === 'files' && ` (${fileMsgs.length})`}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        {tab === 'members' && (
          <div className="space-y-1">
            {currentConversation.members?.map((m) => (
              <div key={m.user.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-input">
                {m.user.avatarUrl ? (
                  <img src={m.user.avatarUrl} alt="" className="w-9 h-9 rounded-full object-cover" />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#5eead4]/15 to-[#fbbf9a]/15 flex items-center justify-center text-sm">
                    {m.user.displayName.charAt(0)}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-primary truncate">
                    {m.user.displayName} {m.user.id === user?.id && <span className="text-muted text-xs">(you)</span>}
                  </p>
                  <p className="text-xs text-muted capitalize">{m.role.toLowerCase()}</p>
                </div>
              </div>
            ))}
          </div>
        )}
        {tab === 'media' && (
          mediaMsgs.length === 0 ? (
            <p className="text-center text-sm text-muted py-8">No media yet</p>
          ) : (
            <div className="grid grid-cols-3 gap-1">
              {mediaMsgs.map((m) =>
                m.media?.url ? (
                  <a key={m.id} href={m.media.url} target="_blank" rel="noopener noreferrer">
                    {m.media.type === 'IMAGE' || m.media.mimeType?.startsWith('image/') ? (
                      <img src={m.media.url} alt="" className="aspect-square object-cover rounded-lg" />
                    ) : (
                      <div className="aspect-square bg-hover rounded-lg flex items-center justify-center">
                        <Play className="w-6 h-6 text-muted" />
                      </div>
                    )}
                  </a>
                ) : null,
              )}
            </div>
          )
        )}
        {tab === 'files' && (
          fileMsgs.length === 0 ? (
            <p className="text-center text-sm text-muted py-8">No files yet</p>
          ) : (
            <div className="space-y-2">
              {fileMsgs.map((m) =>
                m.media ? (
                  <a
                    key={m.id}
                    href={m.media.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 p-2 rounded-lg hover:bg-input"
                  >
                    <FileText className="w-5 h-5 text-muted flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-primary truncate">{m.media.originalName || 'File'}</p>
                      <p className="text-xs text-muted">{m.media.sizeBytes ? formatBytes(m.media.sizeBytes) : ''}</p>
                    </div>
                  </a>
                ) : null,
              )}
            </div>
          )
        )}
      </div>
    </motion.div>
  );
}
