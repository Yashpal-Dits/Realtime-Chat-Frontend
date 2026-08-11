import { useEffect, useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useChatStore } from '../../store/chatStore';
import { useCallStore } from '../../store/callStore';
import { socketManager } from '../../lib/socket';
import { api } from '../../lib/api';
import Sidebar from './components/Sidebar';
import ChatArea from './components/ChatArea';
import EmptyState from './components/EmptyState';
import NewChatModal from './components/NewChatModal';
import ProfileModal from './components/ProfileModal';
import FriendsPanel from './components/FriendsPanel';
import CallOverlay from '../../pages/chat/components/CallOverlay';
import toast from 'react-hot-toast';
import type { Message } from '../../types';

export default function ChatPage() {
  const { user, tokens } = useAuthStore();
  const {
    currentConversation,
    conversations,
    fetchConversations,
    fetchFriends,
    fetchPresenceForFriends,
    fetchPresenceForIds,
    fetchBookmarks,
    addMessage,
    confirmMessage,
    updateMessage,
    deleteMessage,
    updateReactions,
    updateTyping,
    updatePresence,
    updateUnreadCount,
    upsertConversation,
  } = useChatStore();

  const { setIncoming: setIncomingCall, endCall: endCallStore } = useCallStore();

  const [showNewChat, setShowNewChat] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showFriends, setShowFriends] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(true);

  // When a new conversation is selected, join its socket room and mark read
  useEffect(() => {
    if (!currentConversation?.id || !user?.id) return;
    const convId = currentConversation.id;

    const finishJoin = () => {
      if (!socketManager.isConnected()) return;
      socketManager.joinConversation(convId, (res) => {
        if (!res?.ok) return;
        // Find the latest message in the convo to use as the read cursor.
        const latest = useChatStore.getState().messages[convId]?.[0];
        if (latest) {
          api.markConversationRead(convId, latest.id).catch(() => {});
          socketManager.markConversationRead(convId, latest.id);
          useChatStore.getState().updateUnreadCount(convId, 0);
        }
      });
    };

    if (!currentConversation.members) {
      api.getConversation(convId).then((detail) => {
        upsertConversation(detail);
        const peer = detail.members?.find((m) => m.user.id !== user.id);
        if (peer) fetchPresenceForIds([peer.user.id]);
        setTimeout(finishJoin, 200);
      }).catch(() => {});
    } else {
      setTimeout(finishJoin, 80);
    }

    // When opening a conversation, mark it as read (up to the latest
    // message). We don't re-send delivered receipts for every historical
    // message — they'd have been marked delivered when they first arrived
    // in realtime (or they predate this device and are already read).
    // This prevents a flood of duplicate receipts on each open.
    const t = setTimeout(() => {
      const msgs = useChatStore.getState().messages[convId] || [];
      const latest = msgs[0];
      if (latest && document.visibilityState === 'visible' && socketManager.isConnected()) {
        socketManager.markConversationRead(convId, latest.id);
        api.markConversationRead(convId, latest.id).catch(() => {});
        useChatStore.getState().updateUnreadCount(convId, 0);
      }
    }, 600);
    return () => clearTimeout(t);
  }, [currentConversation?.id, user?.id]);

  // When the tab becomes visible again while a convo is open, mark it read.
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState !== 'visible') return;
      const conv = useChatStore.getState().currentConversation;
      if (!conv || !socketManager.isConnected()) return;
      const latest = useChatStore.getState().messages[conv.id]?.[0];
      if (latest) {
        socketManager.markConversationRead(conv.id, latest.id);
        api.markConversationRead(conv.id, latest.id).catch(() => {});
        useChatStore.getState().updateUnreadCount(conv.id, 0);
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);

  // Initialize socket
  useEffect(() => {
    if (!tokens?.accessToken || !user) return;

    api.setAccessToken(tokens.accessToken);

    const joinAllRooms = () => {
      const allConvos = useChatStore.getState().conversations;
      allConvos.forEach((c) => socketManager.joinConversation(c.id));
      const current = useChatStore.getState().currentConversation;
      if (current) socketManager.joinConversation(current.id);
    };

    // Fetch friends first so we have user objects for incoming-call toasts/overlay
    fetchFriends().then(() => {
      // Once friends are loaded fetch their presence
      fetchPresenceForFriends();
      // Also fetch presence for any non-friend direct-chat peers
      const state = useChatStore.getState();
      const peerIds = state.conversations
        .filter((c) => c.type === 'DIRECT' && c.members)
        .map((c) => c.members?.find((m) => m.user.id !== user.id)?.user.id)
        .filter(Boolean) as string[];
      const missing = peerIds.filter((id) => !state.friends.some((f) => f.id === id));
      if (missing.length) fetchPresenceForIds(missing);
    });
    fetchConversations().then(() => {
      if (socketManager.isConnected()) joinAllRooms();
      // after conversations load, ensure we have presence for all direct peers
      const state = useChatStore.getState();
      const peerIds = state.conversations
        .filter((c) => c.type === 'DIRECT' && c.members)
        .map((c) => c.members?.find((m) => m.user.id !== user.id)?.user.id)
        .filter(Boolean) as string[];
      fetchPresenceForIds(peerIds);
    });
    fetchBookmarks();

    socketManager.connect(tokens.accessToken, {
      onConnect: () => joinAllRooms(),
      onDisconnect: (reason) => {
        console.log('[Socket] disconnected:', reason);
      },
      onNewMessage: (message) => {
        const store = useChatStore.getState();
        const isActiveConv = message.conversationId === store.currentConversation?.id;
        const isMine = message.sender?.id === user.id;

        if (isMine) {
          // Our own message arriving back from the server (e.g. another
          // tab/device that sent it). If there's a tempId attached,
          // confirmMessage will resolve the optimistic placeholder;
          // otherwise add it normally.
          const raw = message as Message & { tempId?: string };
          if (raw.tempId) {
            confirmMessage(raw.tempId, { ...message, tempId: undefined });
          } else if (!store.messages[message.conversationId]?.some((m) => m.id === message.id)) {
            addMessage(message, { isActiveConv });
          }
        } else {
          addMessage(message, { isActiveConv });

          // Delivered receipt → sender sees double grey ticks. This fires
          // immediately because we only receive this event if the client
          // is online and has processed the message (i.e. the message
          // actually reached the device).
          socketManager.sendDeliveredReceipts(message.conversationId, [message.id]);

          // Read receipt → sender sees blue ticks. We only send this when
          // the user is *actively viewing* this conversation. Simply
          // receiving the message in the background (toast) does NOT count
          // as "seen".
          if (isActiveConv && document.visibilityState === 'visible') {
            socketManager.markConversationRead(message.conversationId, message.id);
            store.markReadByUser(message.conversationId, user.id, message.id, user.id);
            store.updateUnreadCount(message.conversationId, 0);
          }

          const name = message.sender?.displayName || 'Someone';
          let preview = '';
          switch (message.type) {
            case 'TEXT': preview = message.content || ''; break;
            case 'IMAGE': preview = '📷 Photo'; break;
            case 'VOICE': preview = '🎤 Voice message'; break;
            case 'VIDEO': preview = '🎬 Video'; break;
            case 'FILE': preview = '📎 File'; break;
            default: preview = 'New message';
          }
          if (!isActiveConv) {
            toast.success(`${name}: ${preview}`, { duration: 2500, position: 'top-right' });
          }
        }
      },
      onMessageUpdated: updateMessage,
      onMessageDeleted: (data) => deleteMessage(data),
      onReactionUpdated: (data) => updateReactions(data),
      onTypingUpdate: updateTyping,
      onPresenceUpdate: updatePresence,
      onUnreadUpdate: (data) => updateUnreadCount(data.conversationId, data.unreadCount),
      onMessagesDelivered: (data) => {
        if (!user?.id) return;
        // The other user received our messages → bump those to delivered (double grey)
        useChatStore.getState().markDelivered(data.conversationId, data.userId, data.messageIds, user.id);
      },
      onMessagesRead: (data) => {
        if (!user?.id) return;
        // The other user read up to lastReadMessageId → our earlier messages → blue ticks
        useChatStore.getState().markReadByUser(data.conversationId, data.userId, data.lastReadMessageId, user.id);
        // Unread count for this convo is 0 for the reader; for us, no change needed
      },
      onConversationCreated: (conv) => {
        upsertConversation(conv);
        socketManager.joinConversation(conv.id);
        toast.success(`New chat: ${conv.name || 'Someone started a chat'}`, { duration: 3000 });
      },
      onConversationUpdated: upsertConversation,

      // ── Incoming call ─────────────────────────────────────────────
      onCallIncoming: (data) => {
        // Don't show if we're already in a call
        if (useCallStore.getState().status !== 'idle') {
          socketManager.callReject(data.callId, 'busy');
          return;
        }
        // Look up caller in friends / conversation members
        const store = useChatStore.getState();
        const caller = store.friends.find((f) => f.id === data.callerId)
          || conversations.flatMap((c) => c.members || []).find((m) => m.user.id === data.callerId)?.user
          || { id: data.callerId, displayName: 'Someone', username: '', email: '', avatarUrl: null, bio: null, status: null, emailVerified: false, createdAt: '' };

        setIncomingCall({
          callId: data.callId,
          remoteUserId: data.callerId,
          remoteUser: caller as any,
          conversationId: data.conversationId,
          type: data.type,
        });
      },

      // Clean up call state if the remote hangs up/disconnects while we're ringing
      onCallEnded: () => { endCallStore(); },
      onCallRejected: () => { endCallStore(); },

      onError: (error) => toast.error(error.message),
    });

    return () => {
      socketManager.disconnect();
    };
  }, [tokens?.accessToken, user?.id]);

  useEffect(() => {
    if (currentConversation) setIsMobileSidebarOpen(false);
  }, [currentConversation?.id]);

  const renderLeftPanel = () => {
    if (showFriends) return <FriendsPanel onBack={() => setShowFriends(false)} />;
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
    <div className="h-screen bg-app flex overflow-hidden">
      {/* Left Panel */}
      <div
        className={`
          fixed inset-y-0 left-0 z-30 w-full sm:w-80
          md:relative md:z-auto md:w-96 lg:w-[380px]
          transition-transform duration-300 ease-in-out
          ${isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          md:!translate-x-0
        `}
      >
        {renderLeftPanel()}
      </div>

      {/* Main */}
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

      {isMobileSidebarOpen && (
        <button
          className="fixed md:hidden inset-0 bg-scrim z-20"
          onClick={() => setIsMobileSidebarOpen(false)}
          aria-label="Close sidebar"
        />
      )}

      <NewChatModal isOpen={showNewChat} onClose={() => setShowNewChat(false)} />
      <ProfileModal isOpen={showProfile} onClose={() => setShowProfile(false)} />

      {/* Full-screen call UI — visible when a call is active */}
      <CallOverlay />
    </div>
  );
}
