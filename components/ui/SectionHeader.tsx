import * as React from 'react';
import { cn } from '@/lib/utils';

export interface SectionHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  eyebrow: string;
  title: string;
}

export const SectionHeader = React.forwardRef<HTMLDivElement, SectionHeaderProps>(
  ({ className, eyebrow, title, ...props }, ref) => {
    return (
      <div ref={ref} className={cn('text-center', className)} {...props}>
        <p className="mb-2 font-heading text-[15px] font-extrabold uppercase tracking-tracked text-brand-accent">
          {eyebrow}
        </p>
        <h2 className="font-heading text-[42px] font-bold uppercase leading-[1.05] text-brand-white">
          {title}
        </h2>
      </div>
    );
  }
);
SectionHeader.displayName = 'SectionHeader';
