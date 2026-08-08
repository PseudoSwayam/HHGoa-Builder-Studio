'use client';

import React from 'react';
import { BuildActionButton } from '@/components/builder/BuildActionButton';

interface DownloadDialogProps {
  assetUrl: string;
  onClose: () => void;
}

export function DownloadDialog({ assetUrl, onClose }: DownloadDialogProps) {
  const downloadImage = () => {
    const a = document.createElement('a');
    a.href = assetUrl;
    a.download = 'hh-goa-builder-pass.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-black/72 p-4">
      <div className="w-full max-w-md border-2 border-brand-accent bg-brand-offwhite p-6 text-brand-black shadow-paper-xl">
        <div className="border-b-2 border-brand-primary pb-4">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-brand-pink">Builder Studio</p>
          <h3 className="mt-2 font-heading text-6xl font-bold uppercase leading-[0.76] text-brand-primary">
            Download
            <br />
            Pass
          </h3>
          <p className="mt-4 font-mono text-sm leading-relaxed text-brand-black/62">
            Save the finished Builder Pass image to your device.
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-3">
          <BuildActionButton onClick={downloadImage}>Download Image</BuildActionButton>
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
