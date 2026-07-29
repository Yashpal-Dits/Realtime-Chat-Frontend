import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Send } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/store/auth.store';
import {
  useConversations,
  useMarkConversationRead,
  useMessages,
  useSendMessage,
} from '@/hooks/queries';
import { useSocketEvent } from '@/hooks/UseSocket';
import { queryKeys } from '@/lib/constant';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getInitials, formatMessageTime } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { Conversation } from '@/types/conversation';

function nameOf(c: Conversation, myId?: string): string {
  if (c.type === 'GROUP') return c.name ?? 'Group chat';
  const other = c.participants.find((p) => p.userId !== myId);
  return other?.user?.displayName ?? 'Direct chat';
}

export function ChatPage() {
  const { conversationId } = useParams();
  const myId = useAuthStore((s) => s.user?.id);
  const qc = useQueryClient();

  const { data: conversations = [] } = useConversations();
  const activeId = conversationId ?? conversations?.[0]?.id;

  const { data, isLoading } = useMessages(activeId);
  const send = useSendMessage();
  const markRead = useMarkConversationRead();

  const [draft, setDraft] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  const active = conversations.find((c) => c.id === activeId);

  // Live updates: refresh this conversation's messages + sidebar unread counts.
  useSocketEvent('message:new', (msg) => {
    if (msg.conversationId === activeId) {
      qc.invalidateQueries({ queryKey: queryKeys.messages.byConversation(activeId) });
    }
    qc.invalidateQueries({ queryKey: queryKeys.conversations.list });
  });

  // Mark the conversation read when it opens.
  useEffect(() => {
    if (activeId && active?.lastMessage) {
      markRead.mutate({ id: activeId, lastMessageId: active.lastMessage.id });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [data]);

  const messages = data?.pages.flatMap((p) => p.items) ?? [];

  const onSend = () => {
    const text = draft.trim();
    if (!text || !activeId) return;
    send.mutate({ conversationId: activeId, content: text });
    setDraft('');
  };

  if (!activeId) {
    return (
      <div className="flex h-full items-center justify-center px-6 text-center">
        <div>
          <p className="text-lg font-medium">No conversation selected</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Pick a chat from the sidebar to start messaging.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <header className="glass flex items-center gap-3 border-b border-white/10 px-4 py-3">
        <Avatar className="h-9 w-9">
          <AvatarFallback>{getInitials(active ? nameOf(active, myId) : '')}</AvatarFallback>
        </Avatar>
        <div>
          <p className="text-sm font-semibold">{active ? nameOf(active, myId) : 'Chat'}</p>
          <p className="text-xs text-muted-foreground">
            {active?.type === 'GROUP' ? 'Group conversation' : 'Direct message'}
          </p>
        </div>
      </header>

      <div className="flex-1 space-y-3 overflow-y-auto scrollbar-thin p-4">
        {isLoading && (
          <p className="text-center text-sm text-muted-foreground">Loading messages…</p>
        )}
        {messages.map((m) => {
          const mine = m.senderId === myId;
          return (
            <div key={m.id} className={cn('flex', mine ? 'justify-end' : 'justify-start')}>
              <div
                className={cn(
                  'max-w-[75%] rounded-2xl px-3 py-2 text-sm shadow',
                  mine ? 'bg-primary text-primary-foreground' : 'glass',
                )}
              >
                <p className="whitespace-pre-wrap break-words">{m.content}</p>
                <p className={cn('mt-1 text-[10px] opacity-70', mine ? 'text-right' : 'text-left')}>
                  {formatMessageTime(m.createdAt)}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      <footer className="glass border-t border-white/10 p-3">
        <div className="flex items-center gap-2">
          <Input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                onSend();
              }
            }}
            placeholder="Type a message…"
            className="glass-input"
          />
          <Button size="icon" onClick={onSend} disabled={!draft.trim()}>
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </footer>
    </div>
  );
}
