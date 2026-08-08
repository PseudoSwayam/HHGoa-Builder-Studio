'use client';

import * as React from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import { assetRegistry } from '@/lib/assets';
import { cn } from '@/lib/utils';

const scallopTop = assetRegistry['top.border.for.button'];
const scallopBottom = assetRegistry['bottom.border.for.button'];

interface BuildActionButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  children: React.ReactNode;
  tone?: 'primary' | 'light' | 'outline';
  size?: 'default' | 'sm';
}

export const BuildActionButton = React.forwardRef<HTMLButtonElement, BuildActionButtonProps>(
  ({ children, className, disabled, tone = 'primary', size = 'default', type = 'button', ...props }, ref) => {
    const hasScallop = tone !== 'outline';

    return (
      <motion.button
        ref={ref}
        type={type}
        disabled={disabled}
        whileHover={disabled ? undefined : { y: -2 }}
        whileTap={disabled ? undefined : { y: 1 }}
        className={cn(
          'relative inline-flex items-center justify-center rounded-none border-2 font-heading font-bold uppercase leading-none shadow-paper-md transition-[background-color,color,border-color,box-shadow,opacity] duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-45',
          size === 'default' ? 'min-h-14 px-8 py-4 text-2xl' : 'min-h-10 px-4 py-2 text-base',
          tone === 'primary' &&
            'border-brand-primary bg-brand-accent text-brand-primary focus-visible:ring-offset-brand-offwhite',
          tone === 'light' &&
            'border-brand-primary bg-brand-offwhite text-brand-primary focus-visible:ring-offset-brand-primary',
          tone === 'outline' &&
            'border-current bg-transparent text-current shadow-none hover:bg-brand-primary hover:text-brand-offwhite focus-visible:ring-offset-brand-offwhite',
          className
        )}
        {...props}
      >
        {hasScallop && scallopTop && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 h-[7px] w-full"
            style={{ backgroundImage: `url('${scallopTop.path}')`, backgroundRepeat: 'repeat-x' }}
          />
        )}
        <span className="relative z-10">{children}</span>
        {hasScallop && scallopBottom && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 h-[7px] w-full"
            style={{ backgroundImage: `url('${scallopBottom.path}')`, backgroundRepeat: 'repeat-x' }}
          />
        )}
      </motion.button>
    );
  }
);

BuildActionButton.displayName = 'BuildActionButton';
