import { format, formatDistanceToNowStrict, isToday, isYesterday } from 'date-fns';

/** "2:45 PM" for today, "Yesterday" for yesterday, else "Mar 5". */
export function formatMessageTime(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  if (isToday(d)) return format(d, 'p');
  if (isYesterday(d)) return 'Yesterday';
  return format(d, 'MMM d');
}

/** Compact relative time, e.g. "3m", "2h", "5d". */
export function formatRelativeTime(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return formatDistanceToNowStrict(d, { addSuffix: true });
}

/** Initials from a display name, for avatars. */
export function getInitials(name?: string | null): string {
  if (!name) return '?';
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}
