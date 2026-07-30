import { useEffect, useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useChatStore } from '../../store/chatStore';
import { socketManager } from '../../lib/socket';
import { api } from '../../lib/api';
import Sidebar from './components/Sidebar';
import ChatArea from './components/ChatArea';
import EmptyState from './components/EmptyState';
import NewChatModal from './components/NewChatModal';
import ProfileModal from './components/ProfileModal';
import FriendsPanel from './components/FriendsPanel';
import toast from 'react-hot-toast';

export default function ChatPage() {
  const { user, tokens } = useAuthStore();
  const {
    currentConversation,
    fetchConversations,
    fetchFriends,
    addMessage,
    updateMessage,
    deleteMessage,
    updateTyping,
    updatePresence,
    updateUnreadCount,
    addConversation,
    updateConversation,
  } = useChatStore();

  const [showNewChat, setShowNewChat] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showFriends, setShowFriends] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(true);

  // Initialize socket and fetch data
  useEffect(() => {
    if (!tokens?.accessToken || !user) return;

    api.setAccessToken(tokens.accessToken);

    fetchConversations();
    fetchFriends();

    socketManager.connect(tokens.accessToken, {
      onConnect: () => {
        console.log('Socket connected');
      },
      onDisconnect: () => {
        console.log('Socket disconnected');
      },
      onNewMessage: (message) => {
        addMessage(message);
        if (message.senderId !== user.id) {
          toast.success(
            `New message from ${message.sender?.displayName || 'Unknown'}`,
            { duration: 3000 },
          );
        }
      },
      onMessageUpdated: updateMessage,
      onMessageDeleted: (data) => {
        deleteMessage(data.conversationId, data.messageId);
      },
      onTypingUpdate: updateTyping,
      onPresenceUpdate: updatePresence,
      onUnreadUpdate: (data) => {
        updateUnreadCount(data.conversationId, data.unreadCount);
      },
      onConversationCreated: addConversation,
      onConversationUpdated: updateConversation,
      onError: (error) => {
        toast.error(error.message);
      },
    });

    return () => {
      socketManager.disconnect();
    };
  }, [tokens?.accessToken, user]);

  // Close sidebar on conversation select (mobile)
  useEffect(() => {
    if (currentConversation) setIsMobileSidebarOpen(false);
  }, [currentConversation]);

  // Determine what the left panel shows
  const renderLeftPanel = () => {
    if (showFriends) {
      return (
        <FriendsPanel
          onBack={() => setShowFriends(false)}
        />
      );
    }
    return (
      <Sidebar
        onNewChat={() => setShowNewChat(true)}
        onProfile={() => setShowProfile(true)}
        onSelectConversation={() => setIsMobileSidebarOpen(false)}
        onFriends={() => setShowFriends(true)}
      />
    );
  };

  return (
    <div className="h-screen bg-[#06060f] flex overflow-hidden">
      {/* Left Panel (Sidebar or Friends) */}
      <div
        className={`
          fixed inset-y-0 left-0 z-30 w-full sm:w-80
          md:relative md:z-auto md:w-96 lg:w-[400px]
          transition-transform duration-300 ease-in-out
          ${isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          md:!translate-x-0
        `}
      >
        {renderLeftPanel()}
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {currentConversation ? (
          <ChatArea onBack={() => setIsMobileSidebarOpen(true)} />
        ) : (
          <EmptyState
            onNewChat={() => setShowNewChat(true)}
            onFriends={() => {
              setShowFriends(true);
              setIsMobileSidebarOpen(true);
            }}
          />
        )}
      </div>

      {/* Mobile overlay behind sidebar */}
      {isMobileSidebarOpen && (
        <button
          className="fixed md:hidden inset-0 bg-black/50 z-20"
          onClick={() => setIsMobileSidebarOpen(false)}
          aria-label="Close sidebar"
        />
      )}

      {/* Modals */}
      <NewChatModal
        isOpen={showNewChat}
        onClose={() => setShowNewChat(false)}
      />
      <ProfileModal
        isOpen={showProfile}
        onClose={() => setShowProfile(false)}
      />
    </div>
  );
}
