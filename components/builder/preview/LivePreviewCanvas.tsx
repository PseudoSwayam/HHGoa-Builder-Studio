'use client';

import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useBuilderUserState } from '@/lib/hooks/useFrameConfig';
import { useLivePreview } from '@/lib/hooks/useLivePreview';

/**
 * Always-on Builder Pass preview. It uses the same SVG renderer as final
 * generation, with intentional placeholder text until the user enters data.
 */
export function LivePreviewCanvas() {
  const userState = useBuilderUserState();
  const previewState = useMemo(
    () => ({
      ...userState,
      name: userState.name || 'YOUR NAME',
      role: userState.role || 'BUILDER TAG',
      github: userState.github || 'GITHUB',
    }),
    [userState]
  );
  const url = useLivePreview(previewState);
  const hasPhoto = !!userState.photoUrl;

  return (
    <div className="relative flex min-h-[520px] items-center justify-center overflow-hidden p-5 sm:min-h-[620px] sm:p-8 lg:min-h-[660px] xl:min-h-[700px]">
      <div className="pointer-events-none absolute left-5 top-5 z-10 border-y-2 border-brand-accent py-2 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-brand-accent">
        Your Builder Pass
      </div>
      <div className="pointer-events-none absolute left-5 top-16 z-30 hidden max-w-[72px] text-left font-mono text-[9px] uppercase leading-relaxed tracking-[0.1em] text-brand-primary/76 sm:block">
        Live preview updates as you build.
      </div>
      <motion.div
        initial={{ opacity: 0, y: 16, rotate: -2.8 }}
        animate={{ opacity: 1, y: 0, rotate: -2.4 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="relative z-20 mt-2 aspect-[2/3] w-[min(72vw,390px)] max-w-[390px] origin-center sm:mt-4 sm:w-[min(54vw,430px)] lg:mt-2 lg:w-[min(27vw,430px)] xl:mt-0"
      >
        <div className="absolute inset-0 translate-x-4 translate-y-5 bg-brand-black/28" />
        <div className="absolute -left-4 top-8 h-[72%] w-2 bg-brand-pink shadow-paper-sm" aria-hidden="true" />
        {url ? (
          <img
            key={url}
            src={url}
            alt={hasPhoto ? 'Builder Pass live preview' : 'Empty Builder Pass preview'}
            className="absolute inset-0 h-full w-full border-2 border-brand-primary shadow-paper-xl animate-in fade-in duration-200"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center border-2 border-brand-accent bg-brand-offwhite font-mono text-xs font-bold uppercase tracking-tracked text-brand-primary shadow-paper-xl">
            Preparing preview
          </div>
        )}
        {!hasPhoto && (
          <div className="absolute -bottom-4 left-8 z-30 bg-brand-accent px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-brand-primary shadow-paper-sm">
            Add photo to begin
          </div>
        )}
      </motion.div>
    </div>
  );
}
