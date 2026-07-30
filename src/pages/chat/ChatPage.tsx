import { useEffect, useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useChatStore } from '../../store/chatStore';
import Sidebar from './components/Sidebar';
import ChatArea from './components/ChatArea';
import EmptyState from './components/EmptyState';
import NewChatModal from './components/NewChatModal';
import ProfileModal from './components/ProfileModal';

export default function ChatPage() {
  const { user, tokens } = useAuthStore();
  const { currentConversation, fetchConversations, fetchFriends } = useChatStore();

  const [showNewChat, setShowNewChat] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(true);

  // Load data on mount
  useEffect(() => {
    if (!user || !tokens) return;
    fetchConversations();
    fetchFriends();
  }, [user, tokens]);

  // Close sidebar on conversation select (mobile)
  useEffect(() => {
    if (currentConversation) setIsMobileSidebarOpen(false);
  }, [currentConversation]);

  return (
    <div className="h-screen bg-[#06060f] flex overflow-hidden">
      {/* Sidebar – always visible on md+, slide drawer on mobile */}
      <div
        className={`
          fixed inset-y-0 left-0 z-30 w-full sm:w-80
          md:relative md:z-auto md:w-96 lg:w-[400px]
          transition-transform duration-300 ease-in-out
          ${isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          md:!translate-x-0
        `}
      >
        <Sidebar
          onNewChat={() => setShowNewChat(true)}
          onProfile={() => setShowProfile(true)}
          onSelectConversation={() => setIsMobileSidebarOpen(false)}
        />
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {currentConversation ? (
          <ChatArea onBack={() => setIsMobileSidebarOpen(true)} />
        ) : (
          <EmptyState onNewChat={() => setShowNewChat(true)} />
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
      <NewChatModal isOpen={showNewChat} onClose={() => setShowNewChat(false)} />
      <ProfileModal isOpen={showProfile} onClose={() => setShowProfile(false)} />
    </div>
  );
}
