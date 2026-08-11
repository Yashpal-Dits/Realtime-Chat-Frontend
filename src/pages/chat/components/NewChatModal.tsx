import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search, Users, User, Plus, Loader2, Check } from 'lucide-react';
import { useChatStore } from '../../../store/chatStore';
import { useAuthStore } from '../../../store/authStore';
import { api } from '../../../lib/api';
import toast from 'react-hot-toast';
import type { User as UserType } from '../../../types';

interface NewChatModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function NewChatModal({ isOpen, onClose }: NewChatModalProps) {
  const { user } = useAuthStore();
  const { friends, createDirectConversation, createGroupConversation, setCurrentConversation } = useChatStore();

  const [tab, setTab] = useState<'direct' | 'group'>('direct');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<UserType[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<UserType[]>([]);
  const [groupName, setGroupName] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    const search = async () => {
      if (!searchQuery.trim()) {
        setSearchResults([]);
        return;
      }
      setIsSearching(true);
      try {
        const results = await api.searchUsers(searchQuery);
        setSearchResults(
          results.filter(
            (u: UserType) =>
              u.id !== user?.id &&
              !selectedUsers.some((s) => s.id === u.id) &&
              !friends.some((f) => f.id === u.id || true) === false,
          ),
        );
      } catch {
        /* swallow */
      } finally {
        setIsSearching(false);
      }
    };

    const timeout = setTimeout(search, 300);
    return () => clearTimeout(timeout);
  }, [searchQuery, user?.id, selectedUsers, friends]);

  const handleSelectUser = (selectedUser: UserType) => {
    if (tab === 'direct') {
      // Friends only for direct chat
      if (!friends.some((f) => f.id === selectedUser.id)) {
        toast.error('You can only chat with friends');
        return;
      }
      handleCreateDirectChat(selectedUser.id);
    } else {
      setSelectedUsers([...selectedUsers, selectedUser]);
      setSearchQuery('');
      setSearchResults([]);
    }
  };

  const handleRemoveUser = (uid: string) => {
    setSelectedUsers(selectedUsers.filter((u) => u.id !== uid));
  };

  const handleCreateDirectChat = async (friendId: string) => {
    setIsCreating(true);
    try {
      const conversation = await createDirectConversation(friendId);
      setCurrentConversation(conversation);
      onClose();
      toast.success('Chat started!');
    } catch (error) {
      toast.error((error as Error).message || 'Failed to create chat');
    } finally {
      setIsCreating(false);
    }
  };

  const handleCreateGroup = async () => {
    if (!groupName.trim()) {
      toast.error('Please enter a group name');
      return;
    }
    if (selectedUsers.length < 2) {
      toast.error('Select at least 2 members');
      return;
    }
    setIsCreating(true);
    try {
      const conversation = await createGroupConversation(
        groupName,
        selectedUsers.map((u) => u.id),
      );
      setCurrentConversation(conversation);
      onClose();
      toast.success('Group created!');
    } catch (error) {
      toast.error((error as Error).message || 'Failed to create group');
    } finally {
      setIsCreating(false);
    }
  };

  const handleClose = () => {
    setSearchQuery('');
    setSearchResults([]);
    setSelectedUsers([]);
    setGroupName('');
    setTab('direct');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md max-h-[85vh] bg-[#0a0a18] border border-white/[0.06] rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between p-4 border-b border-white/[0.06]">
              <h2 className="text-lg font-semibold text-white">New Chat</h2>
              <button onClick={handleClose} className="p-2 text-gray-400 hover:text-white hover:bg-white/[0.05] rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex gap-2 p-4 border-b border-white/[0.06]">
              <button
                onClick={() => { setTab('direct'); setSelectedUsers([]); }}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-colors ${tab === 'direct' ? 'bg-primary-500/20 text-primary-400' : 'text-gray-400 hover:text-white hover:bg-white/[0.03]'}`}
              >
                <User className="w-4 h-4" />
                Direct Chat
              </button>
              <button
                onClick={() => { setTab('group'); }}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-colors ${tab === 'group' ? 'bg-primary-500/20 text-primary-400' : 'text-gray-400 hover:text-white hover:bg-white/[0.03]'}`}
              >
                <Users className="w-4 h-4" />
                Group Chat
              </button>
            </div>

            {tab === 'group' && (
              <div className="px-4 pt-4">
                <input
                  type="text"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder="Group name..."
                  className="w-full px-4 py-2.5 bg-white/[0.03] border border-white/[0.06] rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-primary-500/50 text-sm"
                />
              </div>
            )}

            {tab === 'group' && selectedUsers.length > 0 && (
              <div className="px-4 pt-3 flex flex-wrap gap-2">
                {selectedUsers.map((su) => (
                  <div key={su.id} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary-500/20 text-primary-400 rounded-full text-sm">
                    <span>{su.displayName}</span>
                    <button onClick={() => handleRemoveUser(su.id)} className="hover:text-white transition-colors">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="p-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={tab === 'group' ? 'Search users to add...' : 'Search friends...'}
                  className="w-full pl-10 pr-4 py-2.5 bg-white/[0.03] border border-white/[0.06] rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-primary-500/50 text-sm"
                />
                {isSearching && <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 animate-spin" />}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-4 pb-4 min-h-0">
              {searchResults.length > 0 && (
                <div className="space-y-2 mb-4">
                  <p className="text-xs text-gray-500 font-medium uppercase tracking-wider px-1">Search Results</p>
                  {searchResults.map((result) => {
                    const isFriend = friends.some((f) => f.id === result.id);
                    const alreadySelected = selectedUsers.some((s) => s.id === result.id);
                    return (
                      <button
                        key={result.id}
                        onClick={() => handleSelectUser(result)}
                        disabled={isCreating || alreadySelected || (tab === 'direct' && !isFriend)}
                        className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/[0.03] transition-colors text-left disabled:opacity-40"
                      >
                        {result.avatarUrl ? (
                          <img src={result.avatarUrl} alt="" className="w-10 h-10 rounded-full object-cover" />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500/30 to-accent-500/30 flex items-center justify-center">
                            <User className="w-5 h-5 text-gray-400" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-white truncate">{result.displayName}</p>
                          <p className="text-sm text-gray-500">@{result.username}</p>
                        </div>
                        {tab === 'group' ? (
                          alreadySelected ? <Check className="w-5 h-5 text-primary-400" /> : <Plus className="w-5 h-5 text-gray-400" />
                        ) : isFriend ? (
                          <Plus className="w-5 h-5 text-green-400" />
                        ) : (
                          <span className="text-xs text-gray-500">not friend</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {!searchQuery && friends.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs text-gray-500 font-medium uppercase tracking-wider px-1">
                    Your Friends {tab === 'group' && '(click to add)'}
                  </p>
                  {friends
                    .filter((f) => !selectedUsers.some((s) => s.id === f.id))
                    .map((friend) => (
                      <button
                        key={friend.id}
                        onClick={() => handleSelectUser(friend)}
                        disabled={isCreating}
                        className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/[0.03] transition-colors text-left"
                      >
                        {friend.avatarUrl ? (
                          <img src={friend.avatarUrl} alt="" className="w-10 h-10 rounded-full object-cover" />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500/30 to-accent-500/30 flex items-center justify-center">
                            <User className="w-5 h-5 text-gray-400" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-white truncate">{friend.displayName}</p>
                          <p className="text-sm text-gray-500">@{friend.username}</p>
                        </div>
                        <Plus className="w-5 h-5 text-gray-400" />
                      </button>
                    ))}
                </div>
              )}

              {!searchQuery && friends.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p className="text-sm">No friends yet</p>
                  <p className="text-xs mt-1">Add friends from the People tab first</p>
                </div>
              )}
            </div>

            {tab === 'group' && (
              <div className="p-4 border-t border-white/[0.06]">
                <button
                  onClick={handleCreateGroup}
                  disabled={isCreating || selectedUsers.length < 2 || !groupName.trim()}
                  className="w-full py-3 bg-gradient-to-r from-primary-600 to-accent-500 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-primary-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isCreating ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      <Check className="w-5 h-5" />
                      Create Group ({selectedUsers.length} member{selectedUsers.length !== 1 ? 's' : ''})
                    </>
                  )}
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
