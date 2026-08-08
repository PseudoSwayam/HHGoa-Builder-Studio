'use client';

import React from 'react';
import Link from 'next/link';
import { assetRegistry } from '@/lib/assets';
import { BUILDER_STEPS, type BuilderStep } from '@/lib/store/builderStore';
import { cn } from '@/lib/utils';

const STEP_LABELS: Record<BuilderStep, string> = {
  photo: 'Photo',
  details: 'Details',
  success: 'Success',
};

const wordmark = assetRegistry['builder.studio.logo.horizontal.cream'];

export function WorkspaceTopBar({ currentStep }: { currentStep: BuilderStep }) {
  const navSteps = BUILDER_STEPS.filter((s) => s !== 'success');
  const currentIndex = navSteps.indexOf(currentStep === 'success' ? 'details' : currentStep);

  return (
    <header className="flex items-center justify-between gap-4 border-b border-brand-white/10 bg-brand-primary px-4 py-3 md:px-8">
      <Link href="/" aria-label="Exit to home" className="flex items-center gap-2 shrink-0">
        {wordmark && (
          <img src={wordmark.path} alt="HH Goa Builder Studio" className="h-6 w-auto" />
        )}
      </Link>

      {currentStep !== 'success' && (
        <ol className="flex items-center gap-2 font-mono text-xs uppercase tracking-tracked text-brand-white/60" aria-label="Builder progress">
          {navSteps.map((step, i) => (
            <li key={step} className="flex items-center gap-2">
              <span
                aria-current={i === currentIndex ? 'step' : undefined}
                className={cn(
                  'flex items-center gap-1.5 transition-colors',
                  i === currentIndex && 'text-brand-accent',
                  i < currentIndex && 'text-brand-white/90'
                )}
              >
                <span
                  className={cn(
                    'flex h-5 w-5 items-center justify-center rounded-full border text-[10px]',
                    i === currentIndex
                      ? 'border-brand-accent text-brand-accent'
                      : i < currentIndex
                        ? 'border-brand-white/90 bg-brand-white/90 text-brand-primary'
                        : 'border-brand-white/30'
                  )}
                >
                  {i + 1}
                </span>
                {STEP_LABELS[step]}
              </span>
              {i < navSteps.length - 1 && <span className="text-brand-white/20">/</span>}
            </li>
          ))}
        </ol>
      )}

      <Link
        href="/"
        className="shrink-0 font-mono text-xs uppercase tracking-tracked text-brand-white/50 transition-colors hover:text-brand-white"
      >
        Exit
      </Link>
    </header>
  );
}
