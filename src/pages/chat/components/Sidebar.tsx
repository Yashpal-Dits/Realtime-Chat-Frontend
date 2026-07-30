import { useState } from 'react';
import { motion } from 'framer-motion';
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
} from 'lucide-react';
import { useAuthStore } from '../../../store/authStore';
import { useChatStore } from '../../../store/chatStore';
import { formatDistanceToNow } from 'date-fns';
import type { Conversation } from '../../../types';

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
  const {
    conversations,
    currentConversation,
    setCurrentConversation,
    presenceMap,
    typingUsers,
  } = useChatStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'chats' | 'groups'>('chats');

  const filteredConversations = conversations.filter((conv) => {
    const name = getConversationName(conv);
    return name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const directChats = filteredConversations.filter((c) => c.type === 'direct');
  const groupChats = filteredConversations.filter((c) => c.type === 'group');

  function getConversationName(conv: Conversation): string {
    if (conv.name) return conv.name;
    const otherMember = conv.members.find((m) => m.userId !== user?.id);
    return otherMember?.user?.displayName || 'Unknown';
  }

  function getConversationAvatar(conv: Conversation): string {
    if (conv.avatarUrl) return conv.avatarUrl;
    if (conv.type === 'group') return '👥';
    const otherMember = conv.members.find((m) => m.userId !== user?.id);
    return otherMember?.user?.avatarUrl || '';
  }

  function getOtherUserId(conv: Conversation): string | undefined {
    if (conv.type !== 'direct') return undefined;
    return conv.members.find((m) => m.userId !== user?.id)?.userId;
  }

  function isOnline(conv: Conversation): boolean {
    const otherUserId = getOtherUserId(conv);
    if (!otherUserId) return false;
    return presenceMap[otherUserId]?.status === 'online';
  }

  function getTypingText(conv: Conversation): string | null {
    const typing = typingUsers[conv.id];
    if (!typing?.length) return null;
    if (typing.length === 1) {
      const member = conv.members.find((m) => m.userId === typing[0]);
      return `${member?.user?.displayName || 'Someone'} is typing...`;
    }
    return `${typing.length} people are typing...`;
  }

  const handleSelectConversation = (conv: Conversation) => {
    setCurrentConversation(conv);
    onSelectConversation();
  };

  return (
    <div className="h-full bg-[#0a0a18] border-r border-white/[0.06] flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-white/[0.06]">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" fill="white" />
            </div>
            <span className="text-lg font-bold text-white">Pulse</span>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={onFriends}
              className="p-2 rounded-lg hover:bg-white/[0.05] text-gray-400 hover:text-white transition-colors"
              aria-label="People"
              title="People"
            >
              <UserPlus className="w-5 h-5" />
            </button>
            <button
              onClick={onNewChat}
              className="p-2 rounded-lg hover:bg-white/[0.05] text-gray-400 hover:text-white transition-colors"
              aria-label="New chat"
              title="New chat"
            >
              <Plus className="w-5 h-5" />
            </button>
            <button
              onClick={onProfile}
              className="p-2 rounded-lg hover:bg-white/[0.05] text-gray-400 hover:text-white transition-colors"
              aria-label="Settings"
              title="Settings"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search conversations..."
            className="w-full pl-10 pr-4 py-2.5 bg-white/[0.03] border border-white/[0.06] rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-primary-500/50 text-sm"
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex px-4 pt-4 gap-2">
        <button
          onClick={() => setActiveTab('chats')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeTab === 'chats'
              ? 'bg-primary-500/20 text-primary-400'
              : 'text-gray-400 hover:text-white hover:bg-white/[0.03]'
          }`}
        >
          <MessageCircle className="w-4 h-4" />
          Chats
        </button>
        <button
          onClick={() => setActiveTab('groups')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeTab === 'groups'
              ? 'bg-primary-500/20 text-primary-400'
              : 'text-gray-400 hover:text-white hover:bg-white/[0.03]'
          }`}
        >
          <Users className="w-4 h-4" />
          Groups
        </button>
      </div>

      {/* Conversation List */}
      <div className="flex-1 overflow-y-auto p-2">
        {(activeTab === 'chats' ? directChats : groupChats).map((conv) => {
          const isActive = currentConversation?.id === conv.id;
          const typing = getTypingText(conv);
          const avatar = getConversationAvatar(conv);
          const online = isOnline(conv);

          return (
            <motion.button
              key={conv.id}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => handleSelectConversation(conv)}
              className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${
                isActive
                  ? 'bg-primary-500/20 border border-primary-500/30'
                  : 'hover:bg-white/[0.03] border border-transparent'
              }`}
            >
              {/* Avatar */}
              <div className="relative flex-shrink-0">
                {avatar.startsWith('http') ? (
                  <img
                    src={avatar}
                    alt=""
                    className="w-12 h-12 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-500/30 to-accent-500/30 flex items-center justify-center text-xl">
                    {avatar ||
                      getConversationName(conv).charAt(0).toUpperCase()}
                  </div>
                )}
                {conv.type === 'direct' && (
                  <div
                    className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-[#0a0a18] ${
                      online ? 'bg-green-500' : 'bg-gray-500'
                    }`}
                  />
                )}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0 text-left">
                <div className="flex items-center justify-between mb-0.5">
                  <span className="font-medium text-white truncate">
                    {getConversationName(conv)}
                  </span>
                  {conv.lastMessage && (
                    <span className="text-xs text-gray-500 flex-shrink-0 ml-2">
                      {formatDistanceToNow(new Date(conv.lastMessage.createdAt), {
                        addSuffix: false,
                      })}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <p
                    className={`text-sm truncate ${
                      typing ? 'text-primary-400' : 'text-gray-400'
                    }`}
                  >
                    {typing || conv.lastMessage?.content || 'No messages yet'}
                  </p>
                  {conv.unreadCount > 0 && (
                    <span className="flex-shrink-0 w-5 h-5 rounded-full bg-gradient-to-r from-primary-500 to-accent-500 text-white text-xs font-bold flex items-center justify-center">
                      {conv.unreadCount > 9 ? '9+' : conv.unreadCount}
                    </span>
                  )}
                </div>
              </div>
            </motion.button>
          );
        })}

        {(activeTab === 'chats' ? directChats : groupChats).length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <MessageCircle className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="text-sm">
              No {activeTab === 'chats' ? 'conversations' : 'groups'} yet
            </p>
            {activeTab === 'chats' ? (
              <button
                onClick={onFriends}
                className="mt-3 text-primary-400 hover:text-primary-300 text-sm font-medium"
              >
                Find people to chat with
              </button>
            ) : (
              <button
                onClick={onNewChat}
                className="mt-3 text-primary-400 hover:text-primary-300 text-sm font-medium"
              >
                Create a group
              </button>
            )}
          </div>
        )}
      </div>

      {/* User Profile */}
      <div className="p-3 border-t border-white/[0.06]">
        <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/[0.03] transition-colors">
          <button
            onClick={onProfile}
            className="flex items-center gap-3 flex-1"
          >
            {user?.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt=""
                className="w-10 h-10 rounded-full object-cover"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                <User className="w-5 h-5 text-white" />
              </div>
            )}
            <div className="flex-1 text-left">
              <p className="text-sm font-medium text-white truncate">
                {user?.displayName}
              </p>
              <p className="text-xs text-gray-500">@{user?.username}</p>
            </div>
          </button>
          <button
            onClick={() => logout()}
            className="p-2 text-gray-400 hover:text-red-400 transition-colors"
            aria-label="Logout"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
