import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Plus,
  Settings,
  MessageCircle,
  Users,
  Zap,
  LogOut,
  User,
  UserPlus,
  Sun,
  Moon,
} from 'lucide-react';
import { useAuthStore } from '../../../store/authStore';
import { useChatStore } from '../../../store/chatStore';
import { useThemeStore } from '../../../store/themeStore';
import type { Conversation } from '../../../types';
import { api } from '../../../lib/api';

interface SidebarProps {
  onNewChat: () => void;
  onProfile: () => void;
  onSelectConversation: () => void;
  onFriends: () => void;
}

export default function Sidebar({
  onNewChat,
  onProfile,
  onSelectConversation,
  onFriends,
}: SidebarProps) {
  const { user, logout } = useAuthStore();
  const { theme, toggle: toggleTheme } = useThemeStore();
  const {
    conversations,
    currentConversation,
    setCurrentConversation,
    updateConversation,
    presenceMap,
    typingUsers,
    fetchPresenceForIds,
  } = useChatStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'chats' | 'groups'>('chats');

  useEffect(() => {
    const missingPeerIds: string[] = [];
    conversations.forEach((c) => {
      if (c.type === 'DIRECT' && !c.members) {
        api.getConversation(c.id).then((detail) => {
          updateConversation(detail);
          const peer = detail.members?.find((m) => m.user.id !== user?.id);
          if (peer) fetchPresenceForIds([peer.user.id]);
        }).catch(() => {});
      } else if (c.type === 'DIRECT') {
        const other = c.members?.find((m) => m.user.id !== user?.id);
        if (other && !presenceMap[other.user.id]) {
          missingPeerIds.push(other.user.id);
        }
      }
    });
    if (missingPeerIds.length) fetchPresenceForIds(missingPeerIds);
  }, [conversations.length]);

  const filteredConversations = useMemo(
    () =>
      conversations.filter((conv) => {
        const name = getConversationName(conv);
        return name.toLowerCase().includes(searchQuery.toLowerCase());
      }),
    [conversations, searchQuery, user?.id],
  );

  const directChats = filteredConversations.filter((c) => c.type === 'DIRECT');
  const groupChats = filteredConversations.filter((c) => c.type === 'GROUP');

  function getConversationName(conv: Conversation): string {
    if (conv.name) return conv.name;
    const otherMember = conv.members?.find((m) => m.user.id !== user?.id);
    if (otherMember) return otherMember.user.displayName;
    return 'Chat';
  }

  function getConversationAvatar(conv: Conversation): string {
    if (conv.avatarUrl) return conv.avatarUrl;
    if (conv.type === 'GROUP') return '👥';
    const otherMember = conv.members?.find((m) => m.user.id !== user?.id);
    return otherMember?.user?.avatarUrl || '';
  }

  function getOtherUserId(conv: Conversation): string | undefined {
    if (conv.type !== 'DIRECT') return undefined;
    return conv.members?.find((m) => m.user.id !== user?.id)?.user.id;
  }

  function isOnline(conv: Conversation): boolean {
    const other = getOtherUserId(conv);
    if (!other) return false;
    return presenceMap[other]?.status === 'online';
  }

  function getTypingText(conv: Conversation): string | null {
    const typing = typingUsers[conv.id];
    const otherTyping = typing?.filter((id) => id !== user?.id);
    if (!otherTyping?.length) return null;
    if (otherTyping.length === 1) {
      const member = conv.members?.find((m) => m.user.id === otherTyping[0]);
      return `${member?.user?.displayName || 'Someone'} is typing...`;
    }
    return `${otherTyping.length} people are typing...`;
  }

  function getLastMessagePreview(conv: Conversation): string {
    if (!conv.lastMessage) return 'No messages yet';
    const prefix = conv.lastMessage.senderId === user?.id ? 'You: ' : '';
    if (conv.type === 'GROUP' && conv.lastMessage.senderId !== user?.id && conv.members) {
      const sender = conv.members.find((m) => m.user.id === conv.lastMessage?.senderId);
      const name = sender?.user?.displayName?.split(' ')[0];
      if (name) return `${name}: ${conv.lastMessage.preview}`;
    }
    return `${prefix}${conv.lastMessage.preview}`;
  }

  return (
    <div className="h-full bg-surface border-r border-subtle flex flex-col grain">
      {/* Header */}
      <div className="p-4 pb-3">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="relative w-9 h-9 rounded-xl gradient-funky flex items-center justify-center shadow-lg shadow-[#a78bfa]/20">
              <Zap className="w-[18px] h-[18px] text-on-funky" fill="currentColor" />
            </div>
            <span className="text-lg font-bold tracking-tight text-primary">
              Pulse<span className="text-[#5eead4]">.</span>
            </span>
          </div>
          <div className="flex items-center gap-0.5">
            <IconBtn onClick={onFriends} title="People">
              <UserPlus className="w-[18px] h-[18px]" />
            </IconBtn>
            <IconBtn onClick={onNewChat} title="New chat">
              <Plus className="w-[18px] h-[18px]" />
            </IconBtn>
            <IconBtn onClick={onProfile} title="Settings">
              <Settings className="w-[18px] h-[18px]" />
            </IconBtn>
            <IconBtn onClick={toggleTheme} title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={theme}
                  initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: 90, opacity: 0, scale: 0.6 }}
                  transition={{ duration: 0.2 }}
                  className="flex"
                >
                  {theme === 'dark'
                    ? <Sun className="w-[18px] h-[18px]" />
                    : <Moon className="w-[18px] h-[18px]" />}
                </motion.span>
              </AnimatePresence>
            </IconBtn>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search conversations..."
            className="w-full pl-10 pr-4 py-2.5 bg-input border border-soft/80 rounded-xl text-primary placeholder:text-muted focus:outline-none focus:border-[#5eead4]/30 focus:bg-hover text-sm transition-all"
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex px-4 pb-3 gap-1.5">
        <TabBtn active={activeTab === 'chats'} onClick={() => setActiveTab('chats')}>
          <MessageCircle className="w-4 h-4" />
          Chats
        </TabBtn>
        <TabBtn active={activeTab === 'groups'} onClick={() => setActiveTab('groups')}>
          <Users className="w-4 h-4" />
          Groups
        </TabBtn>
      </div>

      {/* Conversations list */}
      <div className="flex-1 overflow-y-auto px-2 pb-2 space-y-0.5">
        {(activeTab === 'chats' ? directChats : groupChats).map((conv) => {
          const isActive = currentConversation?.id === conv.id;
          const typing = getTypingText(conv);
          const avatar = getConversationAvatar(conv);
          const online = isOnline(conv);
          const initials = getConversationName(conv).charAt(0).toUpperCase();

          return (
            <motion.button
              key={conv.id}
              whileHover={{ x: 2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                setCurrentConversation(conv);
                onSelectConversation();
              }}
              className={`w-full flex items-center gap-3 p-2.5 rounded-xl transition-all text-left relative ${
                isActive
                  ? 'bg-gradient-to-r from-[#5eead4]/10 via-[#a78bfa]/5 to-[#fbbf9a]/10 border border-[#5eead4]/15 shadow-sm'
                  : 'hover:bg-input border border-transparent'
              }`}
            >
              {isActive && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full bg-gradient-to-b from-[#5eead4] via-[#a78bfa] to-[#fbbf9a]" />
              )}
              <div className="relative flex-shrink-0">
                {avatar && avatar.startsWith('http') ? (
                  <img src={avatar} alt="" className="w-12 h-12 rounded-full object-cover ring-1 ring-default" />
                ) : (
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center text-lg font-medium ${
                    isActive
                      ? 'bg-gradient-to-br from-[#5eead4]/25 to-[#fbbf9a]/25 text-primary'
                      : 'bg-card text-secondary'
                  }`}>
                    {avatar || initials}
                  </div>
                )}
                {conv.type === 'DIRECT' && (
                  <span
                    className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-[2.5px] border-surface ${
                      online ? 'bg-emerald-400' : 'bg-gray-500'
                    }`}
                  />
                )}
                {conv.muted && (
                  <div className="absolute -top-0.5 -right-0.5 w-[18px] h-[18px] rounded-full bg-surface flex items-center justify-center">
                    <span className="text-[10px]">🔕</span>
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-0.5">
                  <span className={`truncate ${isActive ? 'text-primary font-semibold' : 'text-secondary font-medium'}`}>
                    {getConversationName(conv)}
                  </span>
                  {conv.lastMessage && (
                    <span className={`text-[11px] flex-shrink-0 ml-2 ${
                      conv.unreadCount > 0 ? 'text-[#5eead4] font-medium' : 'text-muted'
                    }`}>
                      {formatTime(conv.lastMessage.createdAt)}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <p className={`text-sm truncate flex-1 ${
                    typing
                      ? 'text-[#5eead4] italic'
                      : conv.unreadCount > 0
                        ? 'text-secondary font-medium'
                        : 'text-muted'
                  }`}>
                    {typing || getLastMessagePreview(conv)}
                  </p>
                  {conv.unreadCount > 0 && (
                    <span className="flex-shrink-0 min-w-[20px] h-5 px-1.5 rounded-full gradient-funky text-on-funky text-[10px] font-bold flex items-center justify-center shadow-sm">
                      {conv.unreadCount > 99 ? '99+' : conv.unreadCount}
                    </span>
                  )}
                </div>
              </div>
            </motion.button>
          );
        })}

        {(activeTab === 'chats' ? directChats : groupChats).length === 0 && (
          <div className="text-center py-14 px-4">
            <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-gradient-to-br from-[#5eead4]/10 to-[#fbbf9a]/10 flex items-center justify-center">
              <MessageCircle className="w-6 h-6 text-muted" />
            </div>
            <p className="text-sm text-muted font-medium">No {activeTab === 'chats' ? 'conversations' : 'groups'} yet</p>
            <p className="text-xs text-disabled mt-1">
              {activeTab === 'chats' ? 'Start a chat with a friend' : 'Create a group to get started'}
            </p>
            <button
              onClick={activeTab === 'chats' ? onFriends : onNewChat}
              className="mt-4 text-sm font-medium text-[#5eead4] hover:text-[#a7f3d0] transition-colors"
            >
              {activeTab === 'chats' ? 'Find people →' : 'Create group →'}
            </button>
          </div>
        )}
      </div>

      {/* User footer */}
      <div className="p-3 border-t border-subtle">
        <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-input transition-colors group">
          <button onClick={onProfile} className="flex items-center gap-3 flex-1 min-w-0">
            <div className="relative">
              {user?.avatarUrl ? (
                <img src={user.avatarUrl} alt="" className="w-10 h-10 rounded-full object-cover ring-2 ring-default" />
              ) : (
                <div className="w-10 h-10 rounded-full gradient-funky flex items-center justify-center">
                  <User className="w-5 h-5 text-on-funky" />
                </div>
              )}
              <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-400 border-[2.5px] border-surface" />
            </div>
            <div className="flex-1 text-left min-w-0">
              <p className="text-sm font-medium text-primary truncate">{user?.displayName}</p>
              <p className="text-xs text-muted truncate">@{user?.username}</p>
            </div>
          </button>
          <button
            onClick={() => logout()}
            className="p-2 text-muted hover:text-[#f8a4a4] hover:bg-[#f8a4a4]/5 rounded-lg transition-all"
            title="Logout"
          >
            <LogOut className="w-[18px] h-[18px]" />
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Small reusable helpers ───
function IconBtn({
  onClick,
  title,
  children,
}: {
  onClick: () => void;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      className="p-2 rounded-lg text-muted hover:text-primary hover:bg-hover transition-colors"
    >
      {children}
    </button>
  );
}

function TabBtn({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all ${
        active
          ? 'bg-bubble-in text-primary shadow-sm'
          : 'text-muted hover:text-secondary hover:bg-input/70'
      }`}
    >
      {children}
    </button>
  );
}

function formatTime(date: Date | string) {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'now';
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d`;
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}
