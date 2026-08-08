import React from 'react';
import type { BuilderStep } from '@/lib/store/builderStore';

const TIPS: Record<'photo' | 'details', string[]> = {
  photo: [
    'A clear, front-facing photo crops best.',
    'Drag to reposition, scroll or pinch to zoom.',
    'Double-click the photo to reset positioning.',
  ],
  details: [
    'GitHub — just the handle, no @ or full URL.',
    'Your name, Builder Tag, and GitHub show up on the card itself.',
    'A verified badge and a scannable QR to your share page are added when you generate.',
  ],
};

export function TipsPanel({ step, isOffline }: { step: BuilderStep; isOffline: boolean }) {
  if (step === 'success') return null;
  const tips = TIPS[step];

  return (
    <>
      <div>
        <h3 className="font-mono text-xs font-bold uppercase tracking-tracked text-brand-primary/60">Tips</h3>
        <ul className="mt-3 space-y-2.5 text-sm text-brand-black/70">
          {tips.map((tip) => (
            <li key={tip} className="flex gap-2">
              <span aria-hidden className="text-brand-accent">
                ·
              </span>
              {tip}
            </li>
          ))}
        </ul>
      </div>

      {isOffline && (
        <div className="rounded-lg border border-brand-pink/30 bg-brand-pink/5 p-3 text-sm text-brand-pink">
          You&rsquo;re offline. Reconnect before generating your card.
        </div>
      )}
    </>
  );
}
