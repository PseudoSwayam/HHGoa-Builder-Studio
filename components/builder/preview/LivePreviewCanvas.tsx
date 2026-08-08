'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useBuilderUserState } from '@/lib/hooks/useFrameConfig';
import { useLivePreview } from '@/lib/hooks/useLivePreview';

/**
 * The always-on hero. Never step-gated, never shows a spinner: the previous
 * render stays visible as the base layer while the next one crossfades in
 * on top, so an edit never produces a blank frame.
 */
export function LivePreviewCanvas() {
  const userState = useBuilderUserState();
  const url = useLivePreview(userState);
  const [displayUrl, setDisplayUrl] = useState<string | null>(null);
  const [incomingUrl, setIncomingUrl] = useState<string | null>(null);

  useEffect(() => {
    if (url && url !== displayUrl) setIncomingUrl(url);
  }, [url, displayUrl]);

  const hasPhoto = !!userState.photoUrl;

  return (
    <div className="flex h-full min-h-[60vh] items-center justify-center p-6 md:min-h-[70vh] lg:min-h-0 lg:p-10">
      <div className="relative aspect-square w-full max-w-[420px]">
        {!hasPhoto ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-brand-white/20 text-center text-brand-white/50">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
              <rect x="3" y="7" width="18" height="13" rx="2" />
              <circle cx="12" cy="13.5" r="3.5" />
              <path d="M8 7l1.5-2h5L16 7" />
            </svg>
            <p className="font-mono text-xs uppercase tracking-tracked">Your card preview appears here</p>
          </div>
        ) : (
          <>
            {displayUrl && (
              <img src={displayUrl} alt="Builder Card preview" className="absolute inset-0 h-full w-full rounded-2xl shadow-paper-xl" />
            )}
            {incomingUrl && (
              <motion.img
                key={incomingUrl}
                src={incomingUrl}
                alt=""
                aria-hidden={!!displayUrl}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
                onAnimationComplete={() => {
                  setDisplayUrl(incomingUrl);
                  setIncomingUrl(null);
                }}
                className="absolute inset-0 h-full w-full rounded-2xl shadow-paper-xl"
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
