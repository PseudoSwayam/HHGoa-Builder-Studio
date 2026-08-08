'use client';

import React from 'react';
import { PillButton } from '@/components/ui/PillButton';

interface BottomActionBarProps {
  onBack?: () => void;
  backLabel?: string;
  onNext: () => void;
  nextLabel: string;
  nextDisabled?: boolean;
  nextPending?: boolean;
}

export function BottomActionBar({
  onBack,
  backLabel = 'Back',
  onNext,
  nextLabel,
  nextDisabled,
  nextPending,
}: BottomActionBarProps) {
  return (
    <div className="mx-auto flex w-full max-w-xl items-center gap-3 px-5 py-4 md:px-10 lg:max-w-none lg:px-6">
      {onBack && (
        <PillButton variant="outline" onClick={onBack} className="border-brand-white/30 text-brand-white hover:bg-brand-white hover:text-brand-primary">
          {backLabel}
        </PillButton>
      )}
      <PillButton
        onClick={onNext}
        disabled={nextDisabled || nextPending}
        className="flex-1 bg-brand-accent text-brand-black disabled:cursor-not-allowed disabled:opacity-40"
      >
        {nextPending ? 'Working…' : nextLabel}
      </PillButton>
    </div>
  );
}
