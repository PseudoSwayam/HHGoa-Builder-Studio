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
const hhGoa = assetRegistry['hackerhouse.goa.complete.logo'];

export function WorkspaceTopBar({ currentStep }: { currentStep: BuilderStep }) {
  const navSteps = BUILDER_STEPS.filter((s) => s !== 'success');
  const currentIndex = navSteps.indexOf(currentStep === 'success' ? 'details' : currentStep);

  return (
    <header className="relative z-20 border-b-2 border-brand-accent bg-brand-primary px-4 py-4 md:px-8">
      <div className="mx-auto flex w-full max-w-[1540px] items-center justify-between gap-4">
      <Link href="/" aria-label="Back to Builder Studio homepage" className="flex shrink-0 items-center gap-3">
        {wordmark && (
          <img src={wordmark.path} alt="HH Goa Builder Studio" className="h-6 w-auto sm:h-8" />
        )}
      </Link>

      <div className="hidden items-center gap-3 md:flex">
        <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-brand-offwhite/55">
          Powered by
        </span>
        {hhGoa && <img src={hhGoa.path} alt="Hacker House Goa" className="h-7 w-auto opacity-90" />}
      </div>

      {currentStep !== 'success' && (
        <ol
          className="hidden items-center gap-2 font-mono text-xs uppercase tracking-tracked text-brand-white/60 lg:flex"
          aria-label="Builder progress"
        >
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
                    'flex h-5 w-5 items-center justify-center border text-[10px]',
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
        className="shrink-0 border-b border-brand-accent pb-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-brand-offwhite/75 transition-colors hover:text-brand-accent sm:text-xs"
      >
        Back to Builder Studio
      </Link>
      </div>
    </header>
  );
}
