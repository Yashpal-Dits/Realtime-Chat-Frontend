import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Phone,
  Video,
  MoreVertical,
  Send,
  Smile,
  Paperclip,
  Image,
  Mic,
  Reply,
  MoreHorizontal,
  Trash2,
  Edit3,
  Pin,
  Bookmark,
  Check,
  CheckCheck,
  Loader2,
} from 'lucide-react';
import { useChatStore } from '../../../store/chatStore';
import { useAuthStore } from '../../../store/authStore';
import { socketManager } from '../../../lib/socket';
import { format, isToday, isYesterday } from 'date-fns';
import type { Message, Conversation } from '../../../types';

interface ChatAreaProps {
  onBack: () => void;
}

const EMOJI_LIST = ['👍', '❤️', '😂', '😮', '😢', '🎉', '🔥', '👏'];

export default function ChatArea({ onBack }: ChatAreaProps) {
  const { user } = useAuthStore();
  const {
    currentConversation,
    messages,
    fetchMessages,
    isLoadingMessages,
    hasMoreMessages,
    typingUsers,
    presenceMap,
  } = useChatStore();

  const [messageText, setMessageText] = useState('');
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState<string | null>(null);
  const [editingMessage, setEditingMessage] = useState<Message | null>(null);
  const [showMenu, setShowMenu] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const conversationId = currentConversation?.id;
  const conversationMessages = conversationId ? messages[conversationId] || [] : [];

  // Load messages for current conversation
  useEffect(() => {
    if (conversationId && (!messages[conversationId] || messages[conversationId].length === 0)) {
      fetchMessages(conversationId);
    }
  }, [conversationId]);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversationMessages.length]);

  // Focus input when conversation changes
  useEffect(() => {
    inputRef.current?.focus();
  }, [conversationId]);

  // Typing indicator
  const handleTyping = useCallback(() => {
    if (!conversationId) return;
    socketManager.startTyping(conversationId);
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socketManager.stopTyping(conversationId);
    }, 2000);
  }, [conversationId]);

  // ─── HANDLERS ──────────────────────────────────────────────────────────

  const handleSendMessage = () => {
    if (!messageText.trim() || !conversationId) return;

    if (editingMessage) {
      socketManager.editMessage(editingMessage.id, messageText);
      setEditingMessage(null);
    } else {
      socketManager.sendMessage(conversationId, messageText, 'text', replyTo?.id);
      setReplyTo(null);
    }

    setMessageText('');
    socketManager.stopTyping(conversationId);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleReaction = (messageId: string, emoji: string) => {
    socketManager.addReaction(messageId, emoji);
    setShowEmojiPicker(null);
  };

  const handleDeleteMessage = (messageId: string) => {
    socketManager.deleteMessage(messageId);
    setShowMenu(null);
  };

  const handleEditMessage = (message: Message) => {
    setEditingMessage(message);
    setMessageText(message.content || '');
    setShowMenu(null);
    inputRef.current?.focus();
  };

  // ─── HELPERS ───────────────────────────────────────────────────────────

  const getConversationName = (conv: Conversation): string => {
    if (conv.name) return conv.name;
    const other = conv.members.find((m) => m.userId !== user?.id);
    return other?.user?.displayName || 'Unknown';
  };

  const getOtherUserId = (conv: Conversation): string | undefined => {
    if (conv.type !== 'direct') return undefined;
    return conv.members.find((m) => m.userId !== user?.id)?.userId;
  };

  const isOnline = (): boolean => {
    if (!currentConversation) return false;
    const otherUserId = getOtherUserId(currentConversation);
    if (!otherUserId) return false;
    return presenceMap[otherUserId]?.status === 'online';
  };

  const getTypingText = (): string | null => {
    if (!conversationId) return null;
    const typing = typingUsers[conversationId]?.filter((id) => id !== user?.id);
    if (!typing?.length) return null;
    if (typing.length === 1) {
      const member = currentConversation?.members.find((m) => m.userId === typing[0]);
      return `${member?.user?.displayName || 'Someone'} is typing…`;
    }
    return `${typing.length} people are typing…`;
  };

  const formatMessageTime = (date: Date) => {
    if (isToday(date)) return format(date, 'h:mm a');
    if (isYesterday(date)) return `Yesterday ${format(date, 'h:mm a')}`;
    return format(date, 'MMM d, h:mm a');
  };

  const groupMessagesByDate = (msgs: Message[]) => {
    const groups: { date: string; messages: Message[] }[] = [];
    let currentDate = '';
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

  if (!currentConversation) return null;

  const typingText = getTypingText();
  const messageGroups = groupMessagesByDate(conversationMessages);
  const onlineStatus = currentConversation.type === 'direct'
    ? isOnline() ? 'Online' : 'Offline'
    : `${currentConversation.members.length} members`;

  return (
    <div className="h-full flex flex-col bg-[#06060f]">
      {/* ─── HEADER ─────────────────────────────────────────────────────── */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-white/[0.06] bg-[#0a0a18]/80 backdrop-blur-xl">
        <button
          onClick={onBack}
          className="md:hidden p-2 -ml-2 text-gray-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="relative flex-shrink-0">
          {currentConversation.avatarUrl ? (
            <img src={currentConversation.avatarUrl} alt="" className="w-10 h-10 rounded-full object-cover" />
          ) : (
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500/30 to-accent-500/30 flex items-center justify-center text-lg">
              {currentConversation.type === 'group'
                ? '👥'
                : getConversationName(currentConversation).charAt(0).toUpperCase()}
            </div>
          )}
          {currentConversation.type === 'direct' && (
            <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-[#0a0a18] ${isOnline() ? 'bg-green-500' : 'bg-gray-500'}`} />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <h2 className="font-semibold text-white truncate">
            {getConversationName(currentConversation)}
          </h2>
          <p className={`text-xs ${typingText ? 'text-primary-400' : 'text-gray-400'}`}>
            {typingText || onlineStatus}
          </p>
        </div>

        <div className="flex items-center gap-1">
          <button className="p-2 text-gray-400 hover:text-white hover:bg-white/[0.05] rounded-lg transition-colors">
            <Phone className="w-5 h-5" />
          </button>
          <button className="p-2 text-gray-400 hover:text-white hover:bg-white/[0.05] rounded-lg transition-colors">
            <Video className="w-5 h-5" />
          </button>
          <button className="p-2 text-gray-400 hover:text-white hover:bg-white/[0.05] rounded-lg transition-colors">
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* ─── MESSAGES ───────────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 scroll-smooth">
        {hasMoreMessages[conversationId!] && (
          <div className="text-center">
            <button
              onClick={() => fetchMessages(conversationId!, true)}
              disabled={isLoadingMessages}
              className="text-sm text-primary-400 hover:text-primary-300 disabled:opacity-50"
            >
              {isLoadingMessages ? <Loader2 className="w-4 h-4 animate-spin inline" /> : 'Load older messages'}
            </button>
          </div>
        )}

        {messageGroups.map((group) => (
          <div key={group.date}>
            <div className="flex items-center gap-4 my-6">
              <div className="flex-1 h-px bg-white/[0.06]" />
              <span className="text-xs text-gray-500 font-medium px-2">{group.date}</span>
              <div className="flex-1 h-px bg-white/[0.06]" />
            </div>

            <div className="space-y-1.5">
              {group.messages.map((msg) => {
                const isOwn = msg.senderId === user?.id;
                const isDeleted = msg.isDeleted;

                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className={`flex ${isOwn ? 'justify-end' : 'justify-start'} group relative`}
                  >
                    <div className={`max-w-[80%] sm:max-w-[70%]`}>
                      {!isOwn && currentConversation.type === 'group' && !isDeleted && (
                        <p className="text-xs text-primary-400 font-medium mb-0.5 ml-1">
                          {msg.sender?.displayName}
                        </p>
                      )}

                      {msg.replyToMessage && !isDeleted && (
                        <div className={`mb-1 px-3 py-1.5 rounded-lg text-xs bg-white/[0.03] border-l-2 border-primary-500/60 ${isOwn ? 'ml-auto max-w-[90%]' : 'max-w-[90%]'}`}>
                          <p className="text-primary-400/80 font-medium">{msg.replyToMessage.sender?.displayName}</p>
                          <p className="text-gray-500 truncate">{msg.replyToMessage.content}</p>
                        </div>
                      )}

                      <div className="flex items-end gap-1.5">
                        <div
                          className={`relative px-4 py-2.5 rounded-2xl ${
                            isDeleted
                              ? 'bg-white/[0.03] text-gray-500 italic'
                              : isOwn
                                ? 'bg-gradient-to-r from-primary-600 to-primary-500 text-white rounded-br-md'
                                : 'bg-white/[0.06] text-gray-200 rounded-bl-md'
                          }`}
                        >
                          {isDeleted ? (
                            <p className="text-sm">This message was deleted</p>
                          ) : (
                            <>
                              <p className="text-sm whitespace-pre-wrap break-words">{msg.content}</p>
                              <div className={`flex items-center gap-1.5 mt-1 ${isOwn ? 'justify-end' : ''}`}>
                                <span className={`text-[10px] ${isOwn ? 'text-primary-200' : 'text-gray-500'}`}>
                                  {formatMessageTime(new Date(msg.createdAt))}
                                  {msg.isEdited && ' · edited'}
                                </span>
                                {isOwn && (
                                  <span className="text-primary-200">
                                    {msg.readBy?.length > 1
                                      ? <CheckCheck className="w-3.5 h-3.5" />
                                      : <Check className="w-3.5 h-3.5" />}
                                  </span>
                                )}
                              </div>
                            </>
                          )}
                        </div>

                        {!isDeleted && (
                          <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                            <button onClick={() => setShowEmojiPicker(showEmojiPicker === msg.id ? null : msg.id)} className="p-1.5 text-gray-500 hover:text-white hover:bg-white/[0.06] rounded-lg transition-colors">
                              <Smile className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => setReplyTo(msg)} className="p-1.5 text-gray-500 hover:text-white hover:bg-white/[0.06] rounded-lg transition-colors">
                              <Reply className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => setShowMenu(showMenu === msg.id ? null : msg.id)} className="p-1.5 text-gray-500 hover:text-white hover:bg-white/[0.06] rounded-lg transition-colors">
                              <MoreHorizontal className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>

                      {msg.reactions?.length > 0 && (
                        <div className={`flex flex-wrap gap-1 mt-1 ${isOwn ? 'justify-end' : ''}`}>
                          {Object.entries(
                            msg.reactions.reduce((acc, r) => {
                              acc[r.emoji] = (acc[r.emoji] || 0) + 1;
                              return acc;
                            }, {} as Record<string, number>),
                          ).map(([emoji, count]) => (
                            <button
                              key={emoji}
                              onClick={() => handleReaction(msg.id, emoji)}
                              className="inline-flex items-center gap-1 px-2 py-0.5 bg-white/[0.05] hover:bg-white/[0.08] rounded-full text-xs transition-colors cursor-pointer"
                            >
                              {emoji} {count}
                            </button>
                          ))}
                        </div>
                      )}

                      <AnimatePresence>
                        {showEmojiPicker === msg.id && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 4 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 4 }}
                            className={`absolute z-20 mt-1 p-1.5 bg-[#12122a] border border-white/[0.08] rounded-xl shadow-xl flex gap-0.5 ${isOwn ? 'right-0' : 'left-0'}`}
                          >
                            {EMOJI_LIST.map((emoji) => (
                              <button
                                key={emoji}
                                onClick={() => handleReaction(msg.id, emoji)}
                                className="p-1.5 hover:bg-white/[0.08] rounded-lg text-lg transition-colors hover:scale-110"
                              >
                                {emoji}
                              </button>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>

                      <AnimatePresence>
                        {showMenu === msg.id && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 4 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 4 }}
                            className={`absolute z-20 mt-1 py-1.5 bg-[#12122a] border border-white/[0.08] rounded-xl shadow-xl min-w-[140px] ${isOwn ? 'right-0' : 'left-0'}`}
                          >
                            <button onClick={() => { setReplyTo(msg); setShowMenu(null); }} className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-gray-300 hover:bg-white/[0.05] transition-colors">
                              <Reply className="w-4 h-4" /> Reply
                            </button>
                            {isOwn && (
                              <button onClick={() => handleEditMessage(msg)} className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-gray-300 hover:bg-white/[0.05] transition-colors">
                                <Edit3 className="w-4 h-4" /> Edit
                              </button>
                            )}
                            <button onClick={() => setShowMenu(null)} className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-gray-300 hover:bg-white/[0.05] transition-colors">
                              <Pin className="w-4 h-4" /> Pin
                            </button>
                            <button onClick={() => setShowMenu(null)} className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-gray-300 hover:bg-white/[0.05] transition-colors">
                              <Bookmark className="w-4 h-4" /> Bookmark
                            </button>
                            {isOwn && (
                              <button onClick={() => handleDeleteMessage(msg.id)} className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-red-400 hover:bg-white/[0.05] transition-colors">
                                <Trash2 className="w-4 h-4" /> Delete
                              </button>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        ))}

        <AnimatePresence>
          {typingText && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="flex items-center gap-2"
            >
              <div className="px-4 py-2.5 bg-white/[0.06] rounded-2xl rounded-bl-md">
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
              <span className="text-xs text-gray-500">{typingText}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <div ref={messagesEndRef} />
      </div>

      {/* ─── REPLY / EDIT BANNER ────────────────────────────────────────── */}
      <AnimatePresence>
        {(replyTo || editingMessage) && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="px-4 pt-2 bg-[#0a0a18] border-t border-white/[0.06] overflow-hidden"
          >
            <div className={`flex items-center gap-3 p-2.5 bg-white/[0.03] rounded-lg border-l-2 ${editingMessage ? 'border-amber-500' : 'border-primary-500'}`}>
              <div className="flex-1 min-w-0">
                <p className={`text-xs font-medium ${editingMessage ? 'text-amber-400' : 'text-primary-400'}`}>
                  {editingMessage ? 'Editing message' : `Replying to ${replyTo?.sender?.displayName}`}
                </p>
                {replyTo && <p className="text-sm text-gray-400 truncate">{replyTo.content}</p>}
              </div>
              <button
                onClick={() => { setReplyTo(null); setEditingMessage(null); setMessageText(''); }}
                className="p-1 text-gray-400 hover:text-white transition-colors text-lg"
              >
                ✕
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── INPUT ──────────────────────────────────────────────────────── */}
      <div className="px-4 py-3 bg-[#0a0a18] border-t border-white/[0.06]">
        <div className="flex items-end gap-2">
          <button className="p-2.5 text-gray-400 hover:text-white hover:bg-white/[0.05] rounded-xl transition-colors flex-shrink-0">
            <Paperclip className="w-5 h-5" />
          </button>
          <button className="p-2.5 text-gray-400 hover:text-white hover:bg-white/[0.05] rounded-xl transition-colors flex-shrink-0">
            <Image className="w-5 h-5" />
          </button>

          <div className="flex-1">
            <textarea
              ref={inputRef}
              value={messageText}
              onChange={(e) => {
                setMessageText(e.target.value);
                handleTyping();
              }}
              onKeyDown={handleKeyDown}
              placeholder="Type a message…"
              rows={1}
              className="w-full px-4 py-2.5 bg-white/[0.03] border border-white/[0.06] rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-primary-500/50 resize-none text-sm leading-relaxed"
              style={{ minHeight: '42px', maxHeight: '120px' }}
            />
          </div>

          <button className="p-2.5 text-gray-400 hover:text-white hover:bg-white/[0.05] rounded-xl transition-colors flex-shrink-0">
            <Mic className="w-5 h-5" />
          </button>

          <button
            onClick={handleSendMessage}
            disabled={!messageText.trim()}
            className="p-2.5 bg-gradient-to-r from-primary-600 to-primary-500 text-white rounded-xl hover:shadow-lg hover:shadow-primary-500/25 transition-all disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:shadow-none flex-shrink-0"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
