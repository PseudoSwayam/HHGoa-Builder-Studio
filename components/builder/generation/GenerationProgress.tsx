'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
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
import { BuildActionButton } from '@/components/builder/BuildActionButton';
import { assetRegistry } from '@/lib/assets';

const FINAL_EXPORT_SCALE = 2;

type Stage = 'preparing' | 'rendering' | 'uploading' | 'creating-page' | 'done';

const STAGE_LABELS: Record<Stage, string> = {
  preparing: 'Preparing assets',
  rendering: 'Rendering artwork',
  uploading: 'Uploading pass',
  'creating-page': 'Creating share page',
  done: 'Done',
};

const STAGE_ORDER: Stage[] = ['preparing', 'rendering', 'uploading', 'creating-page', 'done'];
const successBg = assetRegistry['builder.card.success'];
const seal = assetRegistry['builder.studio.seal'];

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
  const attemptIdRef = useRef(0);
  const reducedMotion = useReducedMotion();

  const run = async () => {
    const myAttempt = ++attemptIdRef.current;
    const isStale = () => attemptIdRef.current !== myAttempt;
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
      pendingReservation = null;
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
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-brand-primary p-4"
      style={
        successBg
          ? {
              backgroundImage: `linear-gradient(rgba(11, 104, 57, 0.48), rgba(11, 104, 57, 0.82)), url('${successBg.path}')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }
          : undefined
      }
    >
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 18, rotate: -1.5 }}
        animate={reducedMotion ? undefined : { opacity: 1, y: 0, rotate: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="relative w-full max-w-xl border-2 border-brand-accent bg-brand-offwhite p-6 text-brand-black shadow-paper-xl sm:p-8"
      >
        {seal && (
          <img
            src={seal.path}
            alt=""
            aria-hidden="true"
            className="absolute -right-4 -top-5 h-20 w-20 rotate-6 shadow-paper-sm"
          />
        )}

        {error ? (
          <div className="space-y-6">
            <div className="border-b-2 border-brand-primary pb-5">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-brand-pink">
                Builder Studio
              </p>
              <h3 className="mt-2 font-heading text-6xl font-bold uppercase leading-[0.76] text-brand-primary">
                Generation
                <br />
                Failed
              </h3>
              <p className="mt-4 font-mono text-sm leading-relaxed text-brand-black/65">{error}</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <BuildActionButton tone="outline" onClick={handleCancel} className="flex-1 text-brand-primary">
                Cancel
              </BuildActionButton>
              <BuildActionButton onClick={() => setRetryCount((c) => c + 1)} className="flex-1">
                Try Again
              </BuildActionButton>
            </div>
          </div>
        ) : (
          <div className="space-y-7">
            <div className="border-b-2 border-brand-primary pb-5">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-brand-pink">
                Building your pass
              </p>
              <h3 className="mt-2 font-heading text-6xl font-bold uppercase leading-[0.76] text-brand-primary">
                Please
                <br />
                Wait
              </h3>
            </div>
            <ul className="divide-y divide-brand-primary/20 border-y border-brand-primary/20" aria-live="polite">
              {STAGE_ORDER.filter((s) => s !== 'done').map((s, i) => {
                const isComplete = i < currentIndex;
                const isActive = i === currentIndex;
                return (
                  <li key={s} className="flex items-center justify-between gap-4 py-3 font-mono text-sm">
                    <span className={isComplete || isActive ? 'text-brand-black' : 'text-brand-black/35'}>
                      0{i + 1} {STAGE_LABELS[s]}
                    </span>
                    <span
                      className={
                        isComplete
                          ? 'border border-brand-primary bg-brand-primary px-2 py-1 text-[10px] font-bold uppercase text-brand-offwhite'
                          : isActive
                            ? 'border border-brand-pink px-2 py-1 text-[10px] font-bold uppercase text-brand-pink'
                            : 'border border-brand-primary/20 px-2 py-1 text-[10px] font-bold uppercase text-brand-black/30'
                      }
                    >
                      {isComplete ? 'Done' : isActive ? 'Now' : 'Next'}
                    </span>
                  </li>
                );
              })}
            </ul>
            <AnimatePresence>
              {stage !== 'done' && (
                <motion.div exit={{ opacity: 0 }}>
                  <BuildActionButton tone="outline" onClick={handleCancel} className="w-full text-brand-primary">
                    Cancel
                  </BuildActionButton>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </motion.div>
    </div>
  );
}
