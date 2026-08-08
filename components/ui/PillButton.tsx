'use client';

import * as React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { cn } from '@/lib/utils';

export interface PillButtonProps extends HTMLMotionProps<'button'> {
  variant?: 'solid' | 'outline';
  size?: 'default' | 'sm' | 'lg';
}

export const PillButton = React.forwardRef<HTMLButtonElement, PillButtonProps>(
  ({ className, variant = 'solid', size = 'default', disabled, ...props }, ref) => {
    return (
      <motion.button
        ref={ref}
        disabled={disabled}
        whileHover={disabled ? undefined : { scale: 1.02 }}
        whileTap={disabled ? undefined : { scale: 0.98 }}
        className={cn(
          'inline-flex items-center justify-center rounded-full font-heading font-bold uppercase transition-colors focus:outline-none focus:ring-2 focus:ring-brand-pink focus:ring-offset-2 focus:ring-offset-brand-offwhite',
          {
            'bg-brand-pink text-brand-white hover:opacity-90': variant === 'solid',
            'border border-brand-pink bg-transparent text-brand-pink hover:bg-brand-pink hover:text-brand-white': variant === 'outline',
            'px-6 py-2.5 text-sm': size === 'default',
            'px-3.5 py-1.5 text-[11px]': size === 'sm',
            'px-8 py-3.5 text-base md:px-10 md:py-4 md:text-lg': size === 'lg',
          },
          className
        )}
        {...props}
      />
    );
  }
);
PillButton.displayName = 'PillButton';
