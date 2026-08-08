import * as React from 'react';
import { cn } from '@/lib/utils';

export interface StickyNoteCardProps extends React.HTMLAttributes<HTMLDivElement> {
  rotation?: number;
}

export const StickyNoteCard = React.forwardRef<HTMLDivElement, StickyNoteCardProps>(
  ({ className, children, rotation = 0, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'relative w-[250px] rounded-sm bg-brand-offwhite px-6 py-7 shadow-paper-md',
          className
        )}
        style={{ transform: `rotate(${rotation}deg)` }}
        {...props}
      >
        <span
          aria-hidden="true"
          className="absolute -top-3 left-1/2 h-5 w-5 -translate-x-1/2 rounded-full border-2 border-brand-offwhite bg-brand-pink shadow-pin"
        />
        {children}
      </div>
    );
  }
);
StickyNoteCard.displayName = 'StickyNoteCard';
