import * as React from 'react';
import { cn } from '@/lib/utils';

export type SectionProps = React.HTMLAttributes<HTMLElement>;

export const Section = React.forwardRef<HTMLElement, SectionProps>(
  ({ className, ...props }, ref) => {
    return (
      <section
        ref={ref}
        className={cn('relative w-full py-20 px-5 sm:px-10 md:px-20', className)}
        {...props}
      />
    );
  }
);
Section.displayName = 'Section';

export type GridProps = React.HTMLAttributes<HTMLDivElement>;

export const Grid = React.forwardRef<HTMLDivElement, GridProps>(
  ({ className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn('mx-auto max-w-[1440px] w-full', className)}
        {...props}
      />
    );
  }
);
Grid.displayName = 'Grid';
