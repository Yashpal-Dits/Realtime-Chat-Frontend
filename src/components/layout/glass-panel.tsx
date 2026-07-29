import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

/** A reusable glassmorphism surface. */
export const GlassPanel = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('glass-card', className)} {...props} />
  ),
);
GlassPanel.displayName = 'GlassPanel';
