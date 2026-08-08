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
const palmBorder = assetRegistry['palm.border'];
const seal = assetRegistry['builder.studio.seal'];

/**
 * Builder Studio creation desk. The generation pipeline stays outside this
 * shell; this component only composes the product surface around it.
 */
export function WorkspaceShell({ currentStep, left, center, right, bottom }: WorkspaceShellProps) {
  const bg = currentStep === 'photo' ? onboardingBg : workspaceBg;
  return (
    <div className="relative isolate min-h-screen overflow-x-hidden bg-brand-primary text-brand-offwhite">
      {palmBorder && (
        <img
          src={palmBorder.path}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-[4.75rem] z-0 h-8 w-full object-cover opacity-30"
        />
      )}
      {seal && (
        <img
          src={seal.path}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute right-4 top-28 z-0 hidden h-28 w-28 rotate-6 opacity-45 md:block xl:right-10"
        />
      )}
      <WorkspaceTopBar currentStep={currentStep} />

      <main className="relative z-10 mx-auto flex w-full max-w-[1540px] flex-col px-4 pb-28 pt-7 sm:px-6 md:px-8 lg:min-h-[calc(100vh-76px)] lg:px-10 lg:pb-28 lg:pt-9">
        <div className="grid gap-4 border-y-2 border-brand-accent py-5 md:grid-cols-[1.1fr_0.9fr] md:items-end lg:py-6">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-brand-accent">
              Builder Studio / Goa, India
            </p>
            <h1 className="mt-3 max-w-3xl font-heading text-[clamp(4.4rem,9vw,9.5rem)] font-bold uppercase leading-[0.72] text-brand-offwhite">
              Create Your
              <br />
              Builder Pass
            </h1>
          </div>
          <p className="max-w-xl font-mono text-sm font-semibold leading-relaxed text-brand-offwhite/78 md:justify-self-end md:text-right">
            Create your digital identity for Hacker House Goa. Add the details, tune the photo, and watch the pass take
            shape.
          </p>
        </div>

        <div className="mt-7 grid gap-5 lg:grid-cols-[minmax(360px,0.88fr)_minmax(440px,1.2fr)_minmax(260px,0.52fr)] lg:items-start">
          <div className="order-2 lg:order-1">{left}</div>

          <section
            className="order-1 overflow-hidden border-2 border-brand-accent bg-brand-primary shadow-paper-xl lg:order-2 lg:sticky lg:top-24"
            aria-label="Live Builder Pass preview"
            style={
              bg
                ? {
                    backgroundImage: `linear-gradient(rgba(11, 104, 57, 0.08), rgba(11, 104, 57, 0.22)), url('${bg.path}')`,
                    backgroundSize: 'cover',
                    backgroundPosition: currentStep === 'photo' ? '52% 52%' : '50% 48%',
                  }
                : undefined
            }
          >
            {center}
          </section>

          <div className="order-3">{right}</div>
        </div>

        <div className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-brand-accent bg-brand-primary shadow-paper-xl">
          {bottom}
        </div>
      </main>
    </div>
  );
}
