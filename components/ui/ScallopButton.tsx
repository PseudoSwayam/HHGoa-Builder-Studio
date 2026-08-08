'use client';

import * as React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { cn } from '@/lib/utils'; // Reuse cn from PillButton
import { assetRegistry } from '@/lib/assets';

const scallopTop = assetRegistry['top.border.for.button'];
const scallopBottom = assetRegistry['bottom.border.for.button'];

export interface ScallopButtonProps extends HTMLMotionProps<'button'> {
  children: React.ReactNode;
}

export const ScallopButton = React.forwardRef<HTMLButtonElement, ScallopButtonProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <motion.button
        ref={ref}
        className={cn(
          'animate-cta-glow fast-cta relative block overflow-hidden rounded-none border-0 bg-brand-accent p-0 focus:outline-none focus:ring-2 focus:ring-brand-primary focus:ring-offset-2',
          className
        )}
        whileHover="hover"
        whileTap="tap"
        initial="rest"
        variants={{
          rest: { scale: 1 },
          hover: { scale: 1.05 },
          tap: { scale: 0.95 },
        }}
        {...props}
      >
        <p className="absolute inset-0 flex items-center justify-center font-heading text-[32px] font-bold uppercase text-brand-primary">
          {children}
        </p>
        
        {/* The signature scalloped/ticket-stub edge (HH-Goa-Design-System.md §5) —
            tiled background-image strips, sourced through the registry rather
            than a hardcoded path (the two literal `/assets/scallop-*.svg`
            files this used to reference never existed on disk). */}
        {scallopTop && (
          <div
            aria-hidden="true"
            className="absolute left-0 top-0 h-[7px] w-full"
            style={{ backgroundImage: `url('${scallopTop.path}')`, backgroundRepeat: 'repeat-x' }}
          />
        )}
        {scallopBottom && (
          <div
            aria-hidden="true"
            className="absolute bottom-0 left-0 h-[7px] w-full"
            style={{ backgroundImage: `url('${scallopBottom.path}')`, backgroundRepeat: 'repeat-x' }}
          />
        )}
        
        {/* Invisible spacer to give the button intrinsic size matching the absolute text */}
        <div className="invisible px-10 py-4 font-heading text-[32px] font-bold uppercase">
          {children}
        </div>
      </motion.button>
    );
  }
);
ScallopButton.displayName = 'ScallopButton';
