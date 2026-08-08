'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { BuildActionButton } from '@/components/builder/BuildActionButton';
import { ShareDialog } from '@/components/builder/dialogs/ShareDialog';
import { DownloadDialog } from '@/components/builder/dialogs/DownloadDialog';
import { assetRegistry } from '@/lib/assets';
import { Celebration } from './Celebration';
import type { GenerateCardResult } from '@/lib/hooks/useGenerateCard';

const successBg = assetRegistry['builder.card.success'];
const logo = assetRegistry['builder.studio.logo.horizontal.cream'];

interface SuccessScreenProps {
  result: GenerateCardResult;
  onCreateAnother: () => void;
}

export function SuccessScreen({ result, onCreateAnother }: SuccessScreenProps) {
  const [showShare, setShowShare] = useState(false);
  const [showDownload, setShowDownload] = useState(false);
  const [copyLabel, setCopyLabel] = useState('Copy Link');
  const [copyImageLabel, setCopyImageLabel] = useState('Copy Image');

  const shareUrl = typeof window !== 'undefined' ? `${window.location.origin}/id/${result.slug}` : '';
  const supportsCopyImage = typeof window !== 'undefined' && !!navigator.clipboard?.write && 'ClipboardItem' in window;

  const copyLink = async () => {
    await navigator.clipboard.writeText(shareUrl);
    setCopyLabel('Copied');
    setTimeout(() => setCopyLabel('Copy Link'), 2000);
  };

  const copyImage = async () => {
    try {
      const response = await fetch(result.assetUrl);
      const blob = await response.blob();
      await navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })]);
      setCopyImageLabel('Copied');
    } catch (err) {
      console.warn('Copy image failed', err);
      setCopyImageLabel('Use Download');
    } finally {
      setTimeout(() => setCopyImageLabel('Copy Image'), 2500);
    }
  };

  return (
    <div
      className="relative isolate min-h-screen overflow-hidden bg-brand-primary px-4 py-6 text-brand-offwhite sm:px-6 md:px-8 lg:px-10"
      style={
        successBg
          ? {
              backgroundImage: `linear-gradient(rgba(11, 104, 57, 0.34), rgba(11, 104, 57, 0.76)), url('${successBg.path}')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }
          : undefined
      }
    >
      <Celebration />

      <header className="relative z-10 mx-auto flex max-w-[1500px] items-center justify-between border-b-2 border-brand-accent pb-4">
        {logo && <img src={logo.path} alt="HH Goa Builder Studio" className="h-7 w-auto sm:h-8" />}
        <Link
          href="/radar"
          className="border-b border-brand-accent pb-1 font-mono text-xs font-bold uppercase tracking-[0.14em] text-brand-offwhite/80 transition-colors hover:text-brand-accent"
        >
          View Radar
        </Link>
      </header>

      <main className="relative z-10 mx-auto grid max-w-[1500px] gap-8 py-10 lg:min-h-[calc(100vh-92px)] lg:grid-cols-[0.82fr_1.18fr] lg:items-center lg:py-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, ease: 'easeOut' }}
          className="max-w-2xl"
        >
          <div className="border-y-2 border-brand-accent py-5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-brand-accent">
              Builder Studio
            </p>
            <h1 className="mt-3 font-heading text-[clamp(4.8rem,11vw,10.5rem)] font-bold uppercase leading-[0.72]">
              Your
              <br />
              Builder Pass
              <br />
              Is Ready
            </h1>
          </div>
          <p className="mt-6 max-w-lg font-mono text-sm font-semibold leading-relaxed text-brand-offwhite/78 sm:text-base">
            Welcome to Hacker House Goa. Download your pass, share it, or open the public identity page.
          </p>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <BuildActionButton onClick={() => setShowDownload(true)}>Download Builder Pass</BuildActionButton>
            <BuildActionButton tone="light" onClick={() => setShowShare(true)}>
              Share
            </BuildActionButton>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-4 font-mono text-xs font-bold uppercase tracking-[0.12em]">
            <button
              type="button"
              onClick={copyLink}
              className="border-b border-brand-accent pb-1 text-brand-offwhite/75 transition-colors hover:text-brand-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink"
            >
              {copyLabel}
            </button>
            {supportsCopyImage && (
              <button
                type="button"
                onClick={copyImage}
                className="border-b border-brand-accent pb-1 text-brand-offwhite/75 transition-colors hover:text-brand-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink"
              >
                {copyImageLabel}
              </button>
            )}
            <Link
              href={`/id/${result.slug}`}
              className="border-b border-brand-accent pb-1 text-brand-offwhite/75 transition-colors hover:text-brand-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink"
            >
              Open Page
            </Link>
            <button
              type="button"
              onClick={onCreateAnother}
              className="border-b border-brand-accent pb-1 text-brand-offwhite/75 transition-colors hover:text-brand-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink"
            >
              Create Another
            </button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24, rotate: -3.5 }}
          animate={{ opacity: 1, y: 0, rotate: -2.4 }}
          transition={{ duration: 0.42, delay: 0.08, ease: 'easeOut' }}
          className="relative mx-auto aspect-[2/3] w-[min(74vw,520px)] max-w-[520px] origin-center"
        >
          <div className="absolute inset-0 translate-x-5 translate-y-6 bg-brand-black/30" />
          <img
            src={result.assetUrl}
            alt="Your generated Builder Pass"
            className="relative z-10 h-full w-full border-2 border-brand-primary shadow-paper-xl"
          />
        </motion.div>
      </main>

      {showShare && <ShareDialog slug={result.slug} assetUrl={result.assetUrl} onClose={() => setShowShare(false)} />}
      {showDownload && <DownloadDialog assetUrl={result.assetUrl} onClose={() => setShowDownload(false)} />}
    </div>
  );
}
