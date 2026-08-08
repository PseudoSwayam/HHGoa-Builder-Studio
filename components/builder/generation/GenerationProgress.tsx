'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { renderIDCard } from '@/lib/canvas';
import { useBuilderStore } from '@/lib/store/builderStore';
import { useBuilderUserState } from '@/lib/hooks/useFrameConfig';
import {
  useGenerateCard,
  reserveCardSlug,
  releaseReservedCard,
  type GenerateCardResult,
} from '@/lib/hooks/useGenerateCard';
import { generateQrDataUrl } from '@/lib/utils/qrCode';
import { PillButton } from '@/components/ui/PillButton';

const FINAL_EXPORT_SCALE = 2; // minimum 2x resolution for the real, downloadable/shareable card

type Stage = 'preparing' | 'rendering' | 'uploading' | 'creating-page' | 'done';

const STAGE_LABELS: Record<Stage, string> = {
  preparing: 'Preparing assets',
  rendering: 'Rendering artwork',
  uploading: 'Uploading',
  'creating-page': 'Creating share page',
  done: 'Done',
};

const STAGE_ORDER: Stage[] = ['preparing', 'rendering', 'uploading', 'creating-page', 'done'];

async function withFloor<T>(floorMs: number, work: () => Promise<T>): Promise<T> {
  const start = performance.now();
  const result = await work();
  const elapsed = performance.now() - start;
  if (elapsed < floorMs) await new Promise((resolve) => setTimeout(resolve, floorMs - elapsed));
  return result;
}

interface GenerationProgressProps {
  onComplete: (result: GenerateCardResult) => void;
  onCancel: () => void;
}

export function GenerationProgress({ onComplete, onCancel }: GenerationProgressProps) {
  const { data } = useBuilderStore();
  const userState = useBuilderUserState();
  const generateMutation = useGenerateCard();
  const [stage, setStage] = useState<Stage>('preparing');
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  // A shared boolean here would race: React 18 Strict Mode's dev-only
  // mount->cleanup->mount double-invoke means two overlapping `run()` calls
  // can exist briefly, and the second one resetting a shared flag to `false`
  // would silently un-cancel the first — which is exactly how this produced
  // two real POST /api/cards requests (and two Supabase rows) during testing.
  // A per-invocation token makes each call check "am I still the latest
  // attempt" instead of a flag any invocation can clobber.
  const attemptIdRef = useRef(0);

  const run = async () => {
    const myAttempt = ++attemptIdRef.current;
    const isStale = () => attemptIdRef.current !== myAttempt;

    // Tracks a slug reservation this attempt made but hasn't finalized yet.
    // If this exact attempt gets superseded (Strict Mode's dev-only double
    // effect invoke, a fast retry, or Cancel) or fails before finalizing,
    // `bailOut` releases it — otherwise it'd sit in Supabase forever with an
    // empty image_url, and even show up broken in the public Radar feed.
    let pendingReservation: { slug: string; cardId: string } | null = null;
    const bailOut = async () => {
      if (pendingReservation) {
        const toRelease = pendingReservation;
        pendingReservation = null;
        await releaseReservedCard(toRelease.cardId);
      }
    };

    setError(null);
    setStage('preparing');
    try {
      const { reserved, qrDataUrl } = await withFloor(350, async () => {
        // Reserve the slug now — a real QR pointing at the actual share URL
        // can only be baked into the card once this exists.
        const slugResult = await reserveCardSlug(data.name ?? userState.name);
        pendingReservation = slugResult;
        const shareUrl = `${window.location.origin}/id/${slugResult.slug}`;
        const qr = await generateQrDataUrl(shareUrl);
        return { reserved: slugResult, qrDataUrl: qr };
      });
      if (isStale()) return void (await bailOut());

      const dataUrl = await withFloor(450, async () => {
        setStage('rendering');
        return renderIDCard(userState, FINAL_EXPORT_SCALE, {
          qrDataUrl,
          builderId: reserved.slug,
        });
      });
      if (isStale()) return void (await bailOut());

      setStage('uploading');
      const result = await generateMutation.mutateAsync({
        ...data,
        photoDataUrl: dataUrl,
        slug: reserved.slug,
        cardId: reserved.cardId,
      });
      pendingReservation = null; // finalized — nothing left to release
      if (isStale()) return;

      await withFloor(450, async () => setStage('creating-page'));
      if (isStale()) return;

      setStage('done');
      await new Promise((resolve) => setTimeout(resolve, 300));
      if (isStale()) return;
      onComplete(result);
    } catch (err) {
      await bailOut();
      if (isStale()) return;
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    }
  };

  useEffect(() => {
    run();
    return () => {
      // Intentionally reads the *live* ref at cleanup time, not a snapshot —
      // the whole point is invalidating whichever attempt is current then.
      // eslint-disable-next-line react-hooks/exhaustive-deps
      attemptIdRef.current++;
      generateMutation.cancel();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [retryCount]);

  const handleCancel = () => {
    attemptIdRef.current++;
    generateMutation.cancel();
    onCancel();
  };

  const currentIndex = STAGE_ORDER.indexOf(stage);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-primary/95 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-2xl bg-brand-offwhite p-8 shadow-paper-xl">
        {error ? (
          <div className="space-y-5 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-pink/10 text-brand-pink">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            </div>
            <div>
              <h3 className="font-heading text-xl font-bold uppercase text-brand-primary">Generation failed</h3>
              <p className="mt-1 text-sm text-brand-black/60">{error}</p>
            </div>
            <div className="flex gap-3">
              <PillButton variant="outline" onClick={handleCancel} className="flex-1">
                Cancel
              </PillButton>
              <PillButton onClick={() => setRetryCount((c) => c + 1)} className="flex-1 bg-brand-accent">
                Try again
              </PillButton>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="text-center">
              <h3 className="font-heading text-xl font-bold uppercase text-brand-primary">Minting your card</h3>
              <p className="mt-1 text-sm text-brand-black/50">This takes just a few seconds.</p>
            </div>
            <ul className="space-y-3" aria-live="polite">
              {STAGE_ORDER.filter((s) => s !== 'done').map((s, i) => {
                const isComplete = i < currentIndex;
                const isActive = i === currentIndex;
                return (
                  <li key={s} className="flex items-center gap-3 font-mono text-sm">
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                        isComplete
                          ? 'border-brand-primary bg-brand-primary text-brand-white'
                          : isActive
                            ? 'border-brand-accent text-brand-accent'
                            : 'border-brand-primary/15 text-transparent'
                      }`}
                    >
                      {isComplete ? (
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden>
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      ) : isActive ? (
                        <motion.span
                          className="h-2 w-2 rounded-full bg-brand-accent"
                          animate={{ opacity: [1, 0.3, 1] }}
                          transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
                        />
                      ) : null}
                    </span>
                    <span className={isComplete || isActive ? 'text-brand-black' : 'text-brand-black/30'}>
                      {STAGE_LABELS[s]}
                    </span>
                  </li>
                );
              })}
            </ul>
            <AnimatePresence>
              {stage !== 'done' && (
                <motion.div exit={{ opacity: 0 }}>
                  <PillButton variant="outline" onClick={handleCancel} className="w-full">
                    Cancel
                  </PillButton>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
