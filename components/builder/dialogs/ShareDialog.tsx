'use client';

import React, { useState } from 'react';
import { BuildActionButton } from '@/components/builder/BuildActionButton';

interface ShareDialogProps {
  slug: string;
  assetUrl?: string;
  onClose: () => void;
}

type ShareStatus = 'idle' | 'copied-link' | 'copied-caption' | 'copied-image' | 'instagram' | 'downloaded' | 'unsupported';

function downloadAsset(assetUrl: string) {
  const a = document.createElement('a');
  a.href = assetUrl;
  a.download = 'hh-goa-builder-pass.png';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

async function imageBlobFromUrl(assetUrl: string): Promise<Blob | null> {
  try {
    const response = await fetch(assetUrl);
    return await response.blob();
  } catch {
    return null;
  }
}

export function ShareDialog({ slug, assetUrl, onClose }: ShareDialogProps) {
  const [status, setStatus] = useState<ShareStatus>('idle');
  const shareUrl = typeof window !== 'undefined' ? `${window.location.origin}/id/${slug}` : '';
  const createYourPassLine = 'The Next Builder Could be You : https://builderstudio.vercel.app/';
  const linkedInCaption = [
    'Just minted my Builder Pass for Hacker House Goa.',
    '',
    'A digital identity for the builders, makers, and curious minds coming together to build, ship, and experiment in Goa.',
    '',
    `See the pass: ${shareUrl}`,
    '',
    'See you in Goa.',
    '',
    createYourPassLine,
  ].join('\n');
  const instagramCaption = [
    'Builder mode: ON.',
    '',
    'Just minted my Builder Pass for Hacker House Goa.',
    'Building things, meeting builders, chasing ideas.',
    '',
    shareUrl,
    '',
    '#HackerHouseGoa #BuilderStudio',
    '',
    createYourPassLine,
  ].join('\n');
  const xCaption = [
    'Just minted my Builder Pass for Hacker House Goa.',
    '',
    'A digital identity for builders, makers, and curious minds coming together in Goa.',
    '',
    'See you in Goa.',
    '',
    createYourPassLine,
  ].join('\n');

  const copyText = async (text: string, nextStatus: ShareStatus) => {
    if (!navigator.clipboard?.writeText) {
      setStatus('unsupported');
      return false;
    }

    await navigator.clipboard.writeText(text);
    setStatus(nextStatus);
    return true;
  };

  const copyLink = async () => {
    await copyText(shareUrl, 'copied-link');
  };

  const shareToX = () => {
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(xCaption)}&url=${encodeURIComponent(shareUrl)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const shareToLinkedIn = async () => {
    const target = window.open('', '_blank', 'noopener,noreferrer');
    await copyText(linkedInCaption, 'copied-caption');
    const linkedInUrl = `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(linkedInCaption)}`;
    if (target) {
      target.location.href = linkedInUrl;
    } else {
      window.open(linkedInUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const prepareInstagram = async () => {
    await copyText(instagramCaption, 'instagram');
    if (assetUrl) downloadAsset(assetUrl);
    window.open('https://www.instagram.com/', '_blank', 'noopener,noreferrer');
  };

  const copyImage = async () => {
    if (!assetUrl) {
      setStatus('unsupported');
      return;
    }

    const blob = await imageBlobFromUrl(assetUrl);
    if (!blob || !navigator.clipboard?.write || !('ClipboardItem' in window)) {
      downloadAsset(assetUrl);
      setStatus('unsupported');
      return;
    }

    try {
      await navigator.clipboard.write([new ClipboardItem({ [blob.type || 'image/png']: blob })]);
      setStatus('copied-image');
    } catch {
      downloadAsset(assetUrl);
      setStatus('unsupported');
    }
  };

  const statusText = {
    idle: 'Choose a platform. Your public pass link is ready.',
    'copied-link': 'Link copied.',
    'copied-caption': 'Caption copied. LinkedIn is opening with the pass text prepared.',
    'copied-image': 'Builder Pass image copied.',
    instagram: 'Caption copied and image download started. Open Instagram to finish the post.',
    downloaded: 'Download started.',
    unsupported: 'Clipboard image copy is unsupported here, so the image download was started instead.',
  }[status];

  const previewCaption = status === 'instagram' ? instagramCaption : linkedInCaption;

  const downloadPass = () => {
    if (!assetUrl) {
      setStatus('unsupported');
      return;
    }

    downloadAsset(assetUrl);
    setStatus('downloaded');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-black/72 p-4">
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto border-2 border-brand-accent bg-brand-offwhite p-5 text-brand-black shadow-paper-xl sm:p-6">
        <div className="border-b-2 border-brand-primary pb-4">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-brand-pink">Builder Studio</p>
          <h3 className="mt-2 font-heading text-[clamp(3.8rem,10vw,6.2rem)] font-bold uppercase leading-[0.82] text-brand-primary">
            Share
            <br />
            Identity
          </h3>
          <p className="mt-4 font-mono text-sm leading-relaxed text-brand-black/62">
            {statusText}
          </p>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <BuildActionButton onClick={shareToX}>Share on X</BuildActionButton>
          <BuildActionButton onClick={shareToLinkedIn}>LinkedIn</BuildActionButton>
          <BuildActionButton tone="light" onClick={prepareInstagram}>
            Instagram Prep
          </BuildActionButton>
          <BuildActionButton tone="light" onClick={copyLink}>
            Copy Link
          </BuildActionButton>
          <BuildActionButton tone="light" onClick={copyImage} disabled={!assetUrl}>
            Copy Image
          </BuildActionButton>
          <BuildActionButton tone="outline" onClick={downloadPass} disabled={!assetUrl} className="text-brand-primary">
            Download Image
          </BuildActionButton>
        </div>

        <div className="mt-6 border-y-2 border-brand-primary py-4">
          <label className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-brand-pink">
            Caption
          </label>
          <textarea
            value={previewCaption}
            readOnly
            className="mt-3 h-36 w-full resize-none rounded-none border-2 border-brand-primary bg-transparent p-3 font-mono text-xs leading-relaxed text-brand-black outline-none focus:border-brand-pink"
            aria-label="Social share caption"
          />
          <button
            type="button"
            onClick={() => copyText(previewCaption, 'copied-caption')}
            className="mt-3 border-b-2 border-brand-pink pb-1 font-mono text-xs font-bold uppercase tracking-[0.14em] text-brand-primary transition-colors hover:text-brand-pink focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink"
          >
            Copy Caption
          </button>
        </div>

        <div className="mt-5 flex justify-center">
          <button
            type="button"
            onClick={onClose}
            className="mx-auto mt-1 border-b border-brand-primary pb-1 font-mono text-xs font-bold uppercase tracking-[0.14em] text-brand-primary/65 transition-colors hover:text-brand-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
