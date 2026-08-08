import React from 'react';
import type { BuilderStep } from '@/lib/store/builderStore';
import { assetRegistry } from '@/lib/assets';
import { cn } from '@/lib/utils';

const seal = assetRegistry['builder.studio.seal'];

const TIPS: Record<'photo' | 'details', string[]> = {
  photo: [
    'A clear, front-facing photo crops best.',
    'Drag to reposition, scroll or pinch to zoom.',
    'Double-click the photo to reset positioning.',
  ],
  details: [
    'GitHub is just the handle, no @ or full URL.',
    'Your name, Builder Tag, and GitHub show up on the pass.',
    'A verified badge and a scannable QR are added when you generate.',
  ],
};

interface TipsPanelProps {
  step: BuilderStep;
  isOffline: boolean;
  hasPhoto: boolean;
  detailsValid: boolean;
}

export function TipsPanel({ step, isOffline, hasPhoto, detailsValid }: TipsPanelProps) {
  if (step === 'success') return null;

  const checks = [
    { label: 'Photo selected', done: hasPhoto },
    { label: 'Identity details ready', done: detailsValid },
    { label: 'Ready to generate', done: hasPhoto && detailsValid && !isOffline },
  ];

  return (
    <div className="space-y-7">
      <div className="flex items-start justify-between gap-4 border-b-2 border-brand-primary pb-5">
        <div>
          <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-brand-pink">Creation Desk</p>
          <h2 className="mt-2 font-heading text-5xl font-bold uppercase leading-[0.78] text-brand-primary">
            Your
            <br />
            Pass
          </h2>
        </div>
        {seal && <img src={seal.path} alt="" aria-hidden="true" className="h-20 w-20 rotate-6 shadow-paper-sm" />}
      </div>

      <div>
        <h3 className="font-mono text-xs font-bold uppercase tracking-tracked text-brand-primary/65">Status</h3>
        <ul className="mt-3 divide-y divide-brand-primary/20 border-y border-brand-primary/20">
          {checks.map((check, index) => (
            <li key={check.label} className="flex items-center justify-between gap-4 py-3 font-mono text-xs uppercase">
              <span className="text-brand-black/65">0{index + 1} {check.label}</span>
              <span
                className={cn(
                  'border px-2 py-1 text-[10px] font-bold',
                  check.done
                    ? 'border-brand-primary bg-brand-primary text-brand-offwhite'
                    : 'border-brand-primary/25 text-brand-black/35'
                )}
              >
                {check.done ? 'Done' : 'Open'}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="font-mono text-xs font-bold uppercase tracking-tracked text-brand-primary/65">Notes</h3>
        <ul className="mt-3 space-y-3 font-mono text-sm leading-relaxed text-brand-black/68">
          {TIPS[step].map((tip) => (
            <li key={tip} className="border-l-2 border-brand-accent pl-3">
              {tip}
            </li>
          ))}
        </ul>
      </div>

      {isOffline && (
        <div className="border-2 border-brand-pink bg-brand-pink/5 p-4 font-mono text-sm font-semibold text-brand-pink">
          You are offline. Reconnect before generating your Builder Pass.
        </div>
      )}
    </div>
  );
}
