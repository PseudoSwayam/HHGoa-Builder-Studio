import * as React from 'react';
import { cn } from '@/lib/utils';

export interface StatusPillProps extends React.HTMLAttributes<HTMLSpanElement> {
  status: 'active' | 'pending';
  children: React.ReactNode;
}

export const StatusPill = React.forwardRef<HTMLSpanElement, StatusPillProps>(
  ({ className, status, children, ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={cn(
          'inline-flex items-center rounded-full px-2.5 py-1 font-body text-[10.5px] font-bold uppercase leading-none',
          {
            'bg-brand-accent text-brand-black': status === 'active',
            'border border-black/30 bg-transparent text-black/70': status === 'pending',
          },
          className
        )}
        {...props}
      >
        {children}
      </span>
    );
  }
);
StatusPill.displayName = 'StatusPill';
