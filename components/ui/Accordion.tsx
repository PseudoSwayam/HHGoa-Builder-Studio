'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

export interface AccordionProps {
  items: { question: string; answer: string }[];
  className?: string;
}

export function Accordion({ items, className }: AccordionProps) {
  const [openIndex, setOpenIndex] = React.useState<number | null>(null);

  return (
    <div className={cn('space-y-6', className)}>
      {items.map((item, index) => {
        const isOpen = openIndex === index;
        return (
          <div key={index} className="flex flex-col">
            {/* Top Divider Placeholder */}
            <div
              className="h-[10px] w-full"
              style={{ backgroundImage: "url('/assets/illustrations/illo-leaf-divider.svg')", backgroundRepeat: 'repeat-x', backgroundSize: 'contain' }}
            />
            
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={`faq-panel-${index}`}
              onClick={() => setOpenIndex(isOpen ? null : index)}
              className="flex w-full items-center justify-between gap-4 py-4 text-left focus:outline-none focus:ring-2 focus:ring-brand-accent focus:ring-offset-2 focus:ring-offset-brand-primary"
            >
              <p className="font-heading text-[34px] capitalize text-brand-white">{item.question}</p>
              <motion.span
                animate={{ rotate: isOpen ? 45 : 0 }}
                transition={{ duration: 0.3 }}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-brand-white text-2xl text-brand-white"
              >
                +
              </motion.span>
            </button>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={`faq-panel-${index}`}
                  role="region"
                  initial={{ height: 0, opacity: 0, y: -4 }}
                  animate={{ height: 'auto', opacity: 1, y: 0 }}
                  exit={{ height: 0, opacity: 0, y: -4 }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                  className="overflow-hidden"
                >
                  <p className="pb-4 font-mono text-[22px] capitalize text-brand-goldenrod">
                    {item.answer}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Bottom Divider Placeholder */}
            <div
              className="h-[10px] w-full"
              style={{ backgroundImage: "url('/assets/illustrations/illo-leaf-divider.svg')", backgroundRepeat: 'repeat-x', backgroundSize: 'contain' }}
            />
          </div>
        );
      })}
    </div>
  );
}
