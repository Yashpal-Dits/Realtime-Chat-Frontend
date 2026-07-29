import { Link, NavLink, Outlet } from 'react-router-dom';
import { LogOut, MessageCircle, Plus } from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import { useConversations } from '@/hooks/queries';
import { useSocketConnection } from '@/hooks/UseSocket';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/theme-toggle';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { getInitials } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { Conversation } from '@/types/conversation';

function conversationName(conversation: Conversation, myId?: string): string {
  if (conversation.type === 'GROUP') return conversation.name ?? 'Group chat';
  const other = conversation.participants.find((p) => p.userId !== myId);
  return other?.user?.displayName ?? 'Direct chat';
}

function ConversationItem({
  conversation,
  myId,
}: {
  conversation: Conversation;
  myId?: string;
}) {
  const name = conversationName(conversation, myId);
  return (
    <NavLink
      to={`/c/${conversation.id}`}
      className={({ isActive }) =>
        cn(
          'flex items-center gap-3 rounded-lg px-3 py-2 transition-colors',
          isActive ? 'bg-white/15' : 'hover:bg-white/10',
        )
      }
    >
      <Avatar className="h-9 w-9">
        <AvatarFallback>{getInitials(name)}</AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{name}</p>
        <p className="truncate text-xs text-muted-foreground">
          {conversation.lastMessage?.content ?? 'No messages yet'}
        </p>
      </div>
      {conversation.unreadCount ? (
        <span className="rounded-full bg-primary px-1.5 text-xs font-medium text-primary-foreground">
          {conversation.unreadCount}
        </span>
      ) : null}
    </NavLink>
  );
}

export function AppShell() {
  const user = useAuthStore((s) => s.user);
  const myId = user?.id;
  const logout = useAuthStore((s) => s.logout);
  const { data: conversations = [] } = useConversations();
  const { connected } = useSocketConnection();

  const onLogout = async () => {
    await logout();
    window.location.assign('/login');
  };

  return (
    <div className="flex h-full">
      <aside className="glass flex w-72 shrink-0 flex-col border-r border-white/10">
        <div className="flex items-center justify-between gap-2 p-4">
          <div className="flex items-center gap-2 font-semibold">
            <MessageCircle className="h-5 w-5 text-primary" /> Chat
          </div>
          <div className="flex items-center gap-1">
            <span
              title={connected ? 'Connected' : 'Reconnecting…'}
              className={cn(
                'h-2 w-2 rounded-full',
                connected ? 'bg-green-400' : 'animate-pulse bg-amber-400',
              )}
            />
            <ThemeToggle />
          </div>
        </div>

        <div className="px-4 pb-2">
          <Input placeholder="Search conversations" className="glass-input" />
        </div>

        <div className="flex-1 space-y-1 overflow-y-auto scrollbar-thin p-2">
          <Link
            to="/c/new"
            className="mb-1 flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-white/10 hover:text-foreground"
          >
            <Plus className="h-4 w-4" /> New conversation
          </Link>
          {conversations.map((c) => (
            <ConversationItem key={c.id} conversation={c} myId={myId} />
          ))}
          {conversations.length === 0 && (
            <p className="px-3 py-6 text-center text-sm text-muted-foreground">
              No conversations yet
            </p>
          )}
        </div>

        <div className="border-t border-white/10 p-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex w-full items-center gap-3 rounded-lg p-2 text-left transition-colors hover:bg-white/10">
                <Avatar>
                  <AvatarImage src={user?.avatarUrl ?? undefined} />
                  <AvatarFallback>{getInitials(user?.displayName)}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{user?.displayName}</p>
                  <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
                </div>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>My account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onLogout}>
                <LogOut className="h-4 w-4" /> Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col">
        <Outlet />
      </main>
    </div>
  );
}
