'use client';

import React from 'react';
import type { BuilderStep } from '@/lib/store/builderStore';
import { WorkspaceTopBar } from './WorkspaceTopBar';
import { assetRegistry } from '@/lib/assets';

interface WorkspaceShellProps {
  currentStep: BuilderStep;
  left: React.ReactNode;
  center: React.ReactNode;
  right: React.ReactNode;
  bottom: React.ReactNode;
}

const workspaceBg = assetRegistry['workspace'];
const onboardingBg = assetRegistry['onboarding'];

/**
 * Full-viewport desktop layout: top bar spans full width, then a
 * left-controls / center-preview / right-tips grid, with a persistent
 * bottom action bar. Collapses to a single scrolling column on mobile with
 * the preview and action bar pinned via `sticky` so the hero stays visible.
 */
export function WorkspaceShell({ currentStep, left, center, right, bottom }: WorkspaceShellProps) {
  const bg = currentStep === 'photo' ? onboardingBg : workspaceBg;
  return (
    <div className="flex min-h-screen flex-col bg-brand-primary lg:h-screen lg:overflow-hidden">
      <WorkspaceTopBar currentStep={currentStep} />

      <div className="flex flex-1 flex-col lg:grid lg:min-h-0 lg:flex-none lg:grid-cols-[320px_1fr_320px] lg:overflow-hidden">
        {/* Center preview: first in DOM on mobile (sticky hero), second visual column on desktop */}
        <div 
          className="order-first sticky top-0 z-10 bg-brand-primary lg:order-none lg:static lg:col-start-2 lg:overflow-y-auto lg:border-x lg:border-brand-white/10"
          style={bg ? { backgroundImage: `url('${bg.path}')`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined}
        >
          {center}
        </div>

        <div className="order-2 bg-brand-offwhite lg:order-none lg:col-start-1 lg:overflow-y-auto">
          {left}
        </div>

        <div className="order-3 bg-brand-offwhite lg:order-none lg:col-start-3 lg:overflow-y-auto">
          {right}
        </div>
      </div>

      <div className="sticky bottom-0 z-10 border-t border-brand-white/10 bg-brand-primary">{bottom}</div>
    </div>
  );
}
