'use client';

import React from 'react';
import { BuildActionButton } from '@/components/builder/BuildActionButton';

interface BottomActionBarProps {
  onNext: () => void;
  nextLabel: string;
  nextDisabled?: boolean;
  nextPending?: boolean;
  statusLabel: string;
}

export function BottomActionBar({
  onNext,
  nextLabel,
  nextDisabled,
  nextPending,
  statusLabel,
}: BottomActionBarProps) {
  return (
    <div className="mx-auto flex w-full max-w-[1540px] flex-col gap-3 px-4 py-4 sm:px-6 md:flex-row md:items-center md:justify-between md:px-8 lg:px-10">
      <div className="border-l-2 border-brand-accent pl-3">
        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-brand-accent">
          Builder Studio
        </p>
        <p className="mt-1 font-mono text-xs text-brand-offwhite/75">{statusLabel}</p>
      </div>
      <BuildActionButton
        onClick={onNext}
        disabled={nextDisabled || nextPending}
        className="w-full md:w-auto md:min-w-[360px]"
      >
        {nextPending ? 'Working...' : nextLabel}
      </BuildActionButton>
    </div>
  );
}
