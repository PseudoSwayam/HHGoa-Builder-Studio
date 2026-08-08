'use client';

/* eslint-disable @next/next/no-img-element */
import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { renderIDCard } from '@/lib/canvas';
import { useBuilderStore } from '@/lib/store/builderStore';
import { useBuilderUserState } from '@/lib/hooks/useFrameConfig';
import { useLivePreview } from '@/lib/hooks/useLivePreview';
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

const STAGE_COPY: Record<Stage, { count: string; eyebrow: string; title: string; detail: string; short: string }> = {
  preparing: {
    count: '01 / 04',
    eyebrow: 'Preparing your identity',
    title: 'Minting\nYour Pass',
    detail: 'Your digital identity is taking shape.',
    short: 'Preparing assets',
  },
  rendering: {
    count: '02 / 04',
    eyebrow: 'Rendering artwork',
    title: 'Rendering\nYour Builder Pass',
    detail: 'Photo, name, Builder Tag, and GitHub are being pressed into the pass.',
    short: 'Rendering artwork',
  },
  uploading: {
    count: '03 / 04',
    eyebrow: 'Adding final details',
    title: 'Adding\nThe Final Details',
    detail: 'The finished pass is being secured for download and sharing.',
    short: 'Uploading pass',
  },
  'creating-page': {
    count: '04 / 04',
    eyebrow: 'Making it shareable',
    title: 'Making\nYour Pass Shareable',
    detail: 'Builder Studio is preparing the public identity page.',
    short: 'Creating share page',
  },
  done: {
    count: '04 / 04',
    eyebrow: 'Builder Pass ready',
    title: 'Your Builder Pass\nIs Ready',
    detail: 'The pass is minted.',
    short: 'Ready',
  },
};

const REVEAL_BY_STAGE: Record<Stage, number> = {
  preparing: 24,
  rendering: 58,
  uploading: 88,
  'creating-page': 97,
  done: 100,
};

type WaveProfile = {
  amp: number;
  drift: number;
  secondary: number;
  tertiary: number;
  speed: number;
};

function createWaveProfile(): WaveProfile {
  return {
    amp: 4.8 + Math.random() * 1.2,
    drift: 0.38 + Math.random() * 0.18,
    secondary: 0.92 + Math.random() * 0.34,
    tertiary: 1.72 + Math.random() * 0.48,
    speed: 0.95 + Math.random() * 0.28,
  };
}

function wavyRevealClip(reveal: number): string {
  return wavyRevealClipAt(reveal, 0, { amp: 5.2, drift: 0.46, secondary: 1.08, tertiary: 1.96, speed: 1.05 });
}

function wavyRevealClipAt(reveal: number, phase: number, profile: WaveProfile): string {
  const top = Math.max(0, Math.min(100, 100 - reveal));
  const amp = reveal <= 2 || reveal >= 99.6 ? 0 : profile.amp;
  const y = (x: number) =>
    Math.max(
      0,
      Math.min(
        100,
        top +
          Math.sin(phase + x * profile.drift) * amp +
          Math.sin(phase * 0.68 + x * profile.secondary) * amp * 0.34 +
          Math.sin(-phase * 0.82 + x * profile.tertiary) * amp * 0.12
      )
    );

  const curvePoints = Array.from({ length: 73 }, (_, index) => {
    const progress = index / 72;
    const xPercent = progress * 100;
    const sample = progress * 12;
    return `${xPercent.toFixed(2)}% ${y(sample).toFixed(2)}%`;
  });
  const points = [...curvePoints, '100% 100%', '0% 100%'];
  return `polygon(${points.join(', ')})`;
}

const STAGE_ORDER: Stage[] = ['preparing', 'rendering', 'uploading', 'creating-page', 'done'];
const successBg = assetRegistry['builder.card.success'];
const logo = assetRegistry['builder.studio.logo.horizontal.cream'];
const palmBorder = assetRegistry['palm.border'];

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
  const [mintedPassUrl, setMintedPassUrl] = useState<string | null>(null);
  const [animatedReveal, setAnimatedReveal] = useState(7);
  const [wavePhase, setWavePhase] = useState(0);
  const attemptIdRef = useRef(0);
  const stageRef = useRef<Stage>('preparing');
  const revealRef = useRef(7);
  const waveProfileRef = useRef<WaveProfile>({ amp: 5.2, drift: 0.46, secondary: 1.08, tertiary: 1.96, speed: 1.05 });
  const reducedMotion = useReducedMotion();
  const livePreviewUrl = useLivePreview(userState);

  const setVisualStage = (nextStage: Stage) => {
    stageRef.current = nextStage;
    setStage(nextStage);
  };

  const setRevealValue = (value: number) => {
    revealRef.current = value;
    setAnimatedReveal(value);
  };

  const waitForRevealToFinish = async () => {
    if (reducedMotion) {
      setRevealValue(100);
      return;
    }

    await new Promise<void>((resolve) => {
      const check = () => {
        if (revealRef.current >= 99.4) {
          setRevealValue(100);
          resolve();
          return;
        }
        window.setTimeout(check, 40);
      };
      check();
    });
  };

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
    setVisualStage('preparing');
    setMintedPassUrl(null);
    setRevealValue(7);
    setWavePhase(Math.random() * Math.PI * 2);
    waveProfileRef.current = createWaveProfile();

    try {
      const reserved = await reserveCardSlug(data.name ?? userState.name);
      pendingReservation = reserved;
      const shareUrl = `${window.location.origin}/id/${reserved.slug}`;
      const qrDataUrl = await generateQrDataUrl(shareUrl);
      if (isStale()) return void (await bailOut());

      setVisualStage('rendering');
      const dataUrl = await renderIDCard(userState, FINAL_EXPORT_SCALE, {
        qrDataUrl,
        builderId: reserved.slug,
      });
      if (isStale()) return void (await bailOut());
      setMintedPassUrl(dataUrl);

      setVisualStage('uploading');
      const result = await generateMutation.mutateAsync({
        ...data,
        photoDataUrl: dataUrl,
        slug: reserved.slug,
        cardId: reserved.cardId,
      });
      pendingReservation = null;
      if (isStale()) return;

      setVisualStage('creating-page');
      if (isStale()) return;

      setVisualStage('done');
      await waitForRevealToFinish();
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

  useEffect(() => {
    stageRef.current = stage;
  }, [stage]);

  useEffect(() => {
    if (reducedMotion) {
      setRevealValue(REVEAL_BY_STAGE[stage]);
      return;
    }

    let last = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const deltaSeconds = Math.min(0.12, Math.max(0.01, (now - last) / 1000));
      last = now;
      const profile = waveProfileRef.current;

      setWavePhase((phase) => (phase + deltaSeconds * profile.speed) % (Math.PI * 2));
      setAnimatedReveal((current) => {
        const currentStage = stageRef.current;
        const target = REVEAL_BY_STAGE[currentStage];
        let next = current;
        if (currentStage === 'done') {
          const remainingToFull = 100 - current;
          next = current + Math.max(18, remainingToFull * 0.72) * deltaSeconds;
          next = Math.min(100, next);
          revealRef.current = next;
          return next;
        }

        const remaining = target - current;
        if (remaining <= 0.18) {
          const drift = Math.sin(now / 520) * 0.04;
          next = Math.max(7, Math.min(target - 0.08, current + drift));
          revealRef.current = next;
          return next;
        }

        const stagePressure = currentStage === 'preparing' ? 0.95 : currentStage === 'creating-page' ? 1.15 : 1.1;
        const risePerSecond = (6.5 + Math.max(0, remaining) * 0.28) * stagePressure;
        next = Math.min(target - 0.08, current + risePerSecond * deltaSeconds);
        revealRef.current = next;
        return next;
      });
    }, 33);

    return () => window.clearInterval(timer);
  }, [reducedMotion, retryCount, stage]);

  const handleCancel = () => {
    attemptIdRef.current++;
    generateMutation.cancel();
    onCancel();
  };

  const currentIndex = STAGE_ORDER.indexOf(stage);
  const visibleStages = STAGE_ORDER.filter((s) => s !== 'done');
  const copy = STAGE_COPY[stage];
  const displayPassUrl = mintedPassUrl ?? livePreviewUrl;
  const revealPercent = REVEAL_BY_STAGE[stage];
  const colorClip = reducedMotion ? wavyRevealClip(revealPercent) : wavyRevealClipAt(animatedReveal, wavePhase, waveProfileRef.current);
  const progressPercent = ((Math.min(currentIndex, visibleStages.length - 1) + 1) / visibleStages.length) * 100;

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-brand-primary p-4 text-brand-offwhite sm:p-6"
      style={
        successBg
          ? {
              backgroundImage: `linear-gradient(rgba(11, 104, 57, 0.52), rgba(11, 104, 57, 0.84)), url('${successBg.path}')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }
          : undefined
      }
    >
      <div className="pointer-events-none absolute inset-0 bg-brand-primary/18" aria-hidden="true" />
      <div className="relative mx-auto flex min-h-full w-full max-w-[1480px] flex-col">
        <header className="flex items-center justify-between border-b-2 border-brand-accent pb-4">
          {logo && <img src={logo.path} alt="HH Goa Builder Studio" className="h-7 w-auto sm:h-8" />}
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-brand-offwhite/72">
            Minting Identity
          </span>
        </header>

        {palmBorder && (
          <img
            src={palmBorder.path}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute left-0 right-0 top-16 h-8 w-full object-cover opacity-35"
          />
        )}

        {error ? (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 18, rotate: -1 }}
            animate={reducedMotion ? undefined : { opacity: 1, y: 0, rotate: 0 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
            className="m-auto w-full max-w-xl border-2 border-brand-accent bg-brand-offwhite p-6 text-brand-black shadow-paper-xl sm:p-8"
          >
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
          </motion.div>
        ) : (
          <main className="grid flex-1 items-center gap-6 py-5 md:gap-8 md:py-10 lg:grid-cols-[0.78fr_1.22fr] lg:gap-12">
            <motion.section
              initial={reducedMotion ? false : { opacity: 0, y: 18 }}
              animate={reducedMotion ? undefined : { opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="order-2 mx-auto w-full max-w-xl lg:order-1 lg:mx-0"
              aria-live="polite"
            >
              <div className="border-y-2 border-brand-accent py-5">
                <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-brand-accent">
                  Builder Studio / Goa, India
                </p>
                <h3 className="mt-3 whitespace-pre-line font-heading text-[clamp(4.25rem,10vw,9rem)] font-bold uppercase leading-[0.72] text-brand-offwhite">
                  {copy.title}
                </h3>
              </div>
              <p className="mt-5 max-w-md font-mono text-sm font-semibold leading-relaxed text-brand-offwhite/78">
                {copy.detail}
              </p>

              <div className="mt-7 border-y-2 border-brand-accent/75 py-4">
                <div className="flex items-end justify-between gap-4 font-mono uppercase">
                  <div>
                    <p className="text-xs font-bold tracking-[0.18em] text-brand-accent">{copy.count}</p>
                    <p className="mt-2 text-sm font-bold tracking-[0.1em] text-brand-offwhite">{copy.eyebrow}</p>
                  </div>
                  <p className="text-[10px] font-bold tracking-[0.16em] text-brand-offwhite/60">{copy.short}</p>
                </div>
                <div className="mt-4 h-1 border border-brand-accent/80 bg-brand-primary/45">
                  <motion.div
                    className="h-full bg-brand-accent"
                    initial={false}
                    animate={{ width: `${stage === 'done' ? 100 : progressPercent}%` }}
                    transition={reducedMotion ? { duration: 0 } : { duration: 0.35, ease: 'easeOut' }}
                  />
                </div>
                <div className="mt-3 grid grid-cols-4 gap-2">
                  {visibleStages.map((s, i) => {
                    const isActive = s === stage;
                    const isComplete = i < currentIndex || stage === 'done';
                    return (
                      <span
                        key={s}
                        className={
                          isActive || isComplete
                            ? 'border-t-2 border-brand-accent pt-2 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-brand-accent'
                            : 'border-t border-brand-offwhite/25 pt-2 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-brand-offwhite/38'
                        }
                      >
                        0{i + 1}
                      </span>
                    );
                  })}
                </div>
              </div>

              <AnimatePresence>
                {stage !== 'done' && (
                  <motion.div className="mt-6" exit={{ opacity: 0 }}>
                    <BuildActionButton tone="light" size="sm" onClick={handleCancel} className="text-brand-primary">
                      Cancel
                    </BuildActionButton>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.section>

            <motion.section
              initial={reducedMotion ? false : { opacity: 0, y: 24, rotate: -2.5 }}
              animate={
                reducedMotion
                  ? undefined
                  : {
                      opacity: 1,
                      y: stage === 'done' ? -6 : 0,
                      rotate: stage === 'done' ? -1.4 : -2.1,
                    }
              }
              transition={{ duration: stage === 'done' ? 0.32 : 0.42, ease: 'easeOut' }}
              className="order-1 relative mx-auto mt-3 aspect-[2/3] w-[min(66vw,330px)] max-w-[330px] origin-center sm:w-[min(48vw,480px)] sm:max-w-[430px] lg:order-2 lg:mt-0 lg:w-[min(32vw,500px)] lg:max-w-[430px]"
              aria-label="Builder Pass being minted"
            >
              <div className="absolute inset-0 translate-x-5 translate-y-7 bg-brand-black/32" />
              <div className="absolute inset-0 border-2 border-brand-accent/80 bg-brand-offwhite/80 shadow-paper-xl" />
              {displayPassUrl ? (
                <>
                  <img
                    src={displayPassUrl}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 h-full w-full border-2 border-brand-primary grayscale saturate-0 contrast-[0.92]"
                  />
                  <motion.img
                    src={displayPassUrl}
                    alt="Your Builder Pass being minted"
                    className="absolute inset-0 h-full w-full border-2 border-brand-primary"
                    initial={false}
                    animate={{ clipPath: colorClip }}
                    transition={{ duration: 0 }}
                  />
                </>
              ) : (
                <div className="absolute inset-0 flex items-center justify-center border-2 border-brand-accent bg-brand-offwhite font-mono text-xs font-bold uppercase tracking-[0.16em] text-brand-primary">
                  Preparing pass
                </div>
              )}
              <div className="absolute -bottom-4 left-8 bg-brand-accent px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-brand-primary shadow-paper-sm">
                {copy.count}
              </div>
            </motion.section>
          </main>
        )}
      </div>
    </div>
  );
}
