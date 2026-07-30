import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  UserPlus,
  UserCheck,
  UserX,
  Clock,
  Check,
  X,
  MessageCircle,
  Loader2,
  Users,
  Shield,
  ArrowLeft,
} from 'lucide-react';
import { useFriendsStore } from '../../../store/friendsStore';
import { useChatStore } from '../../../store/chatStore';
import { useAuthStore } from '../../../store/authStore';
import toast from 'react-hot-toast';
import type { User } from '../../../types';

interface FriendsPanelProps {
  onBack: () => void;
}

type Tab = 'discover' | 'friends' | 'incoming' | 'outgoing';

export default function FriendsPanel({ onBack }: FriendsPanelProps) {
  const { user } = useAuthStore();
  const {
    allUsers,
    friends,
    incomingRequests,
    outgoingRequests,
    isLoadingUsers,
    isLoadingFriends,
    isLoadingRequests,
    searchQuery,
    setSearchQuery,
    fetchAllUsers,
    fetchFriends,
    fetchIncomingRequests,
    fetchOutgoingRequests,
    sendRequest,
    acceptRequest,
    declineRequest,
    unfriend,
  } = useFriendsStore();

  const { createDirectConversation, setCurrentConversation } = useChatStore();

  const [activeTab, setActiveTab] = useState<Tab>('discover');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Load data on mount
  useEffect(() => {
    fetchAllUsers('');
    fetchFriends();
    fetchIncomingRequests();
    fetchOutgoingRequests();
  }, []);

  // Debounced search
  useEffect(() => {
    const t = setTimeout(() => {
      fetchAllUsers(searchQuery);
    }, 300);
    return () => clearTimeout(t);
  }, [searchQuery]);

  // Helper: check relationship status of a user
  const getFriendStatus = (
    uid: string,
  ): 'friend' | 'incoming' | 'outgoing' | 'none' => {
    if (friends.some((f) => f.id === uid)) return 'friend';
    if (incomingRequests.some((r) => r.requesterId === uid)) return 'incoming';
    if (outgoingRequests.some((r) => r.addresseeId === uid)) return 'outgoing';
    return 'none';
  };

  const getRequestId = (uid: string, direction: 'incoming' | 'outgoing') => {
    if (direction === 'incoming')
      return incomingRequests.find((r) => r.requesterId === uid)?.id;
    return outgoingRequests.find((r) => r.addresseeId === uid)?.id;
  };

  // Actions
  const handleSendRequest = async (uid: string) => {
    setActionLoading(uid);
    try {
      await sendRequest(uid);
      toast.success('Friend request sent!');
    } catch (e) {
      toast.error((e as Error).message || 'Failed to send request');
    } finally {
      setActionLoading(null);
    }
  };

  const handleAccept = async (requestId: string) => {
    setActionLoading(requestId);
    try {
      await acceptRequest(requestId);
      toast.success('Friend request accepted!');
    } catch (e) {
      toast.error((e as Error).message || 'Failed to accept');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDecline = async (requestId: string) => {
    setActionLoading(requestId);
    try {
      await declineRequest(requestId);
      toast('Request declined');
    } catch (e) {
      toast.error((e as Error).message || 'Failed to decline');
    } finally {
      setActionLoading(null);
    }
  };

  const handleUnfriend = async (uid: string) => {
    setActionLoading(uid);
    try {
      await unfriend(uid);
      toast('Unfriended');
    } catch (e) {
      toast.error((e as Error).message || 'Failed');
    } finally {
      setActionLoading(null);
    }
  };

  const handleStartChat = async (friendId: string) => {
    setActionLoading(`chat-${friendId}`);
    try {
      const conv = await createDirectConversation(friendId);
      setCurrentConversation(conv);
      onBack();
    } catch (e) {
      toast.error((e as Error).message || 'Failed to start chat');
    } finally {
      setActionLoading(null);
    }
  };

  // Filtered discover list: exclude self, show relationship status
  const discoverUsers = allUsers.filter((u) => u.id !== user?.id);

  const tabs: { key: Tab; label: string; count?: number }[] = [
    { key: 'discover', label: 'Discover' },
    { key: 'friends', label: 'Friends', count: friends.length },
    {
      key: 'incoming',
      label: 'Requests',
      count: incomingRequests.length,
    },
    { key: 'outgoing', label: 'Sent' },
  ];

  // ─── RENDER HELPERS ──────────────────────────────────────────────────

  function renderAvatar(u: User) {
    return u.avatarUrl ? (
      <img
        src={u.avatarUrl}
        alt=""
        className="w-12 h-12 rounded-full object-cover flex-shrink-0"
      />
    ) : (
      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-500/30 to-accent-500/30 flex items-center justify-center text-lg flex-shrink-0 font-semibold text-white/70">
        {u.displayName?.charAt(0)?.toUpperCase() || u.username?.charAt(0)?.toUpperCase()}
      </div>
    );
  }

  function renderUserRow(u: User) {
    const status = getFriendStatus(u.id);
    const loading = actionLoading === u.id;

    return (
      <motion.div
        key={u.id}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/[0.03] transition-colors"
      >
        {renderAvatar(u)}

        <div className="flex-1 min-w-0">
          <p className="font-medium text-white truncate text-sm">
            {u.displayName}
          </p>
          <p className="text-xs text-gray-500 truncate">@{u.username}</p>
        </div>

        {/* Action button based on status */}
        {status === 'none' && (
          <button
            onClick={() => handleSendRequest(u.id)}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-primary-500/20 text-primary-400 hover:bg-primary-500/30 transition-colors disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <UserPlus className="w-3.5 h-3.5" />
            )}
            Add
          </button>
        )}

        {status === 'outgoing' && (
          <span className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-white/[0.05] text-gray-400">
            <Clock className="w-3.5 h-3.5" />
            Pending
          </span>
        )}

        {status === 'incoming' && (
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => {
                const rid = getRequestId(u.id, 'incoming');
                if (rid) handleAccept(rid);
              }}
              disabled={!!actionLoading}
              className="p-1.5 rounded-lg bg-green-500/20 text-green-400 hover:bg-green-500/30 transition-colors disabled:opacity-50"
            >
              <Check className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                const rid = getRequestId(u.id, 'incoming');
                if (rid) handleDecline(rid);
              }}
              disabled={!!actionLoading}
              className="p-1.5 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors disabled:opacity-50"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {status === 'friend' && (
          <button
            onClick={() => handleStartChat(u.id)}
            disabled={actionLoading === `chat-${u.id}`}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-green-500/20 text-green-400 hover:bg-green-500/30 transition-colors disabled:opacity-50"
          >
            {actionLoading === `chat-${u.id}` ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <MessageCircle className="w-3.5 h-3.5" />
            )}
            Chat
          </button>
        )}
      </motion.div>
    );
  }

  return (
    <div className="h-full bg-[#0a0a18] border-r border-white/[0.06] flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-white/[0.06]">
        <div className="flex items-center gap-3 mb-4">
          <button
            onClick={onBack}
            className="p-2 -ml-2 text-gray-400 hover:text-white hover:bg-white/[0.05] rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h2 className="text-lg font-bold text-white">People</h2>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search people..."
            className="w-full pl-10 pr-4 py-2.5 bg-white/[0.03] border border-white/[0.06] rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-primary-500/50 text-sm"
          />
          {isLoadingUsers && (
            <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 animate-spin" />
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex px-3 pt-3 gap-1 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
              activeTab === tab.key
                ? 'bg-primary-500/20 text-primary-400'
                : 'text-gray-400 hover:text-white hover:bg-white/[0.03]'
            }`}
          >
            {tab.label}
            {tab.count != null && tab.count > 0 && (
              <span className="w-5 h-5 rounded-full bg-primary-500/30 text-primary-300 flex items-center justify-center text-[10px] font-bold">
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-2">
        <AnimatePresence mode="wait">
          {/* ─── DISCOVER ─── */}
          {activeTab === 'discover' && (
            <motion.div
              key="discover"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-0.5"
            >
              {discoverUsers.length === 0 && !isLoadingUsers && (
                <div className="text-center py-16 text-gray-500">
                  <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p className="text-sm">No users found</p>
                  <p className="text-xs mt-1 text-gray-600">
                    Try a different search term
                  </p>
                </div>
              )}
              {discoverUsers.map(renderUserRow)}
            </motion.div>
          )}

          {/* ─── FRIENDS ─── */}
          {activeTab === 'friends' && (
            <motion.div
              key="friends"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-0.5"
            >
              {isLoadingFriends && friends.length === 0 && (
                <div className="text-center py-16">
                  <Loader2 className="w-6 h-6 mx-auto text-gray-500 animate-spin" />
                </div>
              )}
              {!isLoadingFriends && friends.length === 0 && (
                <div className="text-center py-16 text-gray-500">
                  <UserCheck className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p className="text-sm">No friends yet</p>
                  <p className="text-xs mt-1 text-gray-600">
                    Discover people and send requests
                  </p>
                </div>
              )}
              {friends.map((f) => (
                <motion.div
                  key={f.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/[0.03] transition-colors"
                >
                  <div className="relative flex-shrink-0">
                    {renderAvatar(f)}
                    <div
                      className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-[#0a0a18] ${
                        f.status === 'online' ? 'bg-green-500' : 'bg-gray-500'
                      }`}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-white truncate text-sm">
                      {f.displayName}
                    </p>
                    <p className="text-xs text-gray-500">@{f.username}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleStartChat(f.id)}
                      disabled={actionLoading === `chat-${f.id}`}
                      className="p-2 rounded-lg bg-primary-500/20 text-primary-400 hover:bg-primary-500/30 transition-colors disabled:opacity-50"
                      title="Start chat"
                    >
                      {actionLoading === `chat-${f.id}` ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <MessageCircle className="w-4 h-4" />
                      )}
                    </button>
                    <button
                      onClick={() => handleUnfriend(f.id)}
                      disabled={actionLoading === f.id}
                      className="p-2 rounded-lg bg-white/[0.04] text-gray-400 hover:bg-red-500/20 hover:text-red-400 transition-colors disabled:opacity-50"
                      title="Unfriend"
                    >
                      {actionLoading === f.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <UserX className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}

          {/* ─── INCOMING REQUESTS ─── */}
          {activeTab === 'incoming' && (
            <motion.div
              key="incoming"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-0.5"
            >
              {isLoadingRequests && incomingRequests.length === 0 && (
                <div className="text-center py-16">
                  <Loader2 className="w-6 h-6 mx-auto text-gray-500 animate-spin" />
                </div>
              )}
              {!isLoadingRequests && incomingRequests.length === 0 && (
                <div className="text-center py-16 text-gray-500">
                  <Shield className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p className="text-sm">No pending requests</p>
                </div>
              )}
              {incomingRequests.map((req) => {
                const reqUser = req.requester;
                const loading = actionLoading === req.id;
                return (
                  <motion.div
                    key={req.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/[0.03] transition-colors"
                  >
                    {reqUser ? (
                      renderAvatar(reqUser)
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-white/[0.05] flex-shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-white truncate text-sm">
                        {reqUser?.displayName || 'Unknown'}
                      </p>
                      <p className="text-xs text-gray-500">
                        @{reqUser?.username || '?'}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleAccept(req.id)}
                        disabled={loading}
                        className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-green-500/20 text-green-400 hover:bg-green-500/30 transition-colors disabled:opacity-50"
                      >
                        {loading ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Check className="w-3.5 h-3.5" />
                        )}
                        Accept
                      </button>
                      <button
                        onClick={() => handleDecline(req.id)}
                        disabled={loading}
                        className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors disabled:opacity-50"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          )}

          {/* ─── OUTGOING REQUESTS ─── */}
          {activeTab === 'outgoing' && (
            <motion.div
              key="outgoing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-0.5"
            >
              {outgoingRequests.length === 0 && (
                <div className="text-center py-16 text-gray-500">
                  <Clock className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p className="text-sm">No pending requests</p>
                </div>
              )}
              {outgoingRequests.map((req) => {
                const reqUser = req.addressee;
                return (
                  <motion.div
                    key={req.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/[0.03] transition-colors"
                  >
                    {reqUser ? (
                      renderAvatar(reqUser)
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-white/[0.05] flex-shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-white truncate text-sm">
                        {reqUser?.displayName || 'Unknown'}
                      </p>
                      <p className="text-xs text-gray-500">
                        @{reqUser?.username || '?'}
                      </p>
                    </div>
                    <span className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-amber-500/10 text-amber-400">
                      <Clock className="w-3.5 h-3.5" />
                      Waiting
                    </span>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
