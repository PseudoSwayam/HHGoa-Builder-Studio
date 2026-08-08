'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { PillButton } from '@/components/ui/PillButton';
import { ShareDialog } from '@/components/builder/dialogs/ShareDialog';
import { DownloadDialog } from '@/components/builder/dialogs/DownloadDialog';
import { useQrCode } from '@/lib/hooks/useQrCode';
import { assetRegistry } from '@/lib/assets';
import { Celebration } from './Celebration';
import type { GenerateCardResult } from '@/lib/hooks/useGenerateCard';

const successBg = assetRegistry['builder.card.success'];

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
  const qrDataUrl = useQrCode(shareUrl || null);
  const supportsCopyImage = typeof window !== 'undefined' && !!navigator.clipboard?.write && 'ClipboardItem' in window;

  const copyLink = async () => {
    await navigator.clipboard.writeText(shareUrl);
    setCopyLabel('Copied!');
    setTimeout(() => setCopyLabel('Copy Link'), 2000);
  };

  const copyImage = async () => {
    try {
      const response = await fetch(result.assetUrl);
      const blob = await response.blob();
      await navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })]);
      setCopyImageLabel('Copied!');
    } catch (err) {
      console.warn('Copy image failed', err);
      setCopyImageLabel('Failed — try Download');
    } finally {
      setTimeout(() => setCopyImageLabel('Copy Image'), 2500);
    }
  };

  return (
    <div 
      className="relative flex min-h-screen flex-col items-center justify-center gap-8 bg-brand-primary px-4 py-16 text-center"
      style={successBg ? { backgroundImage: `url('${successBg.path}')`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined}
    >
      <Celebration />

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="space-y-2"
      >
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-accent text-brand-black">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden>
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
        <h1 className="font-heading text-4xl font-bold uppercase text-brand-white">Card minted</h1>
        <p className="text-sm text-brand-white/70">Welcome to Hacker House Goa.</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35, delay: 0.1 }}
        className="w-full max-w-sm overflow-hidden rounded-2xl shadow-paper-xl"
      >
        <img src={result.assetUrl} alt="Your Builder Card" className="w-full" />
      </motion.div>

      <div className="flex w-full max-w-sm flex-col gap-3">
        <div className="flex gap-3">
          <PillButton onClick={() => setShowShare(true)} className="flex-1 bg-brand-accent">
            Share
          </PillButton>
          <PillButton variant="outline" onClick={() => setShowDownload(true)} className="flex-1 border-brand-white/40 text-brand-white hover:bg-brand-white hover:text-brand-primary">
            Download
          </PillButton>
        </div>
        <div className="flex gap-3">
          <PillButton variant="outline" size="sm" onClick={copyLink} className="flex-1 border-brand-white/30 text-brand-white/80 hover:bg-brand-white hover:text-brand-primary">
            {copyLabel}
          </PillButton>
          {supportsCopyImage && (
            <PillButton variant="outline" size="sm" onClick={copyImage} className="flex-1 border-brand-white/30 text-brand-white/80 hover:bg-brand-white hover:text-brand-primary">
              {copyImageLabel}
            </PillButton>
          )}
          <Link href={`/id/${result.slug}`} className="flex-1">
            <PillButton variant="outline" size="sm" className="w-full border-brand-white/30 text-brand-white/80 hover:bg-brand-white hover:text-brand-primary">
              Open Page
            </PillButton>
          </Link>
        </div>
      </div>

      {qrDataUrl && (
        <div className="flex flex-col items-center gap-2">
          <img src={qrDataUrl} alt={`QR code linking to ${shareUrl}`} className="h-28 w-28 rounded-lg bg-brand-offwhite p-2" />
          <p className="font-mono text-xs text-brand-white/50">Scan to view your share page</p>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-center gap-4 font-mono text-sm">
        <button
          type="button"
          onClick={onCreateAnother}
          className="text-brand-white/70 underline-offset-4 transition-colors hover:text-brand-white hover:underline"
        >
          Create Another
        </button>
        <span className="text-brand-white/20">/</span>
        <Link href="/radar" className="text-brand-white/70 underline-offset-4 transition-colors hover:text-brand-white hover:underline">
          View Radar
        </Link>
      </div>

      {showShare && <ShareDialog slug={result.slug} onClose={() => setShowShare(false)} />}
      {showDownload && <DownloadDialog assetUrl={result.assetUrl} onClose={() => setShowDownload(false)} />}
    </div>
  );
}
