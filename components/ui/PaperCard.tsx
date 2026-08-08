import * as React from 'react';
import { cn } from '@/lib/utils'; // Using cn utility

export interface PaperCardProps extends React.HTMLAttributes<HTMLDivElement> {
  shadow?: 'sm' | 'md' | 'lg';
}

export const PaperCard = React.forwardRef<HTMLDivElement, PaperCardProps>(
  ({ className, shadow = 'lg', ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'rounded-lg bg-brand-offwhite text-brand-black',
          {
            'shadow-paper-sm': shadow === 'sm',
            'shadow-paper-md': shadow === 'md',
            'shadow-paper-lg': shadow === 'lg',
          },
          className
        )}
        {...props}
      />
    );
  }
);
PaperCard.displayName = 'PaperCard';
