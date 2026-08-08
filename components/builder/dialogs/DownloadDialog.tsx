'use client';

import React from 'react';
import { PillButton } from '@/components/ui/PillButton';

interface DownloadDialogProps {
  assetUrl: string;
  onClose: () => void;
}

export function DownloadDialog({ assetUrl, onClose }: DownloadDialogProps) {
  const downloadImage = () => {
    const a = document.createElement('a');
    a.href = assetUrl;
    a.download = 'hh-goa-identity.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-sm rounded-xl bg-brand-offwhite p-6 shadow-paper-xl">
        <h3 className="font-heading text-2xl font-bold uppercase text-brand-primary">Download ID</h3>
        <p className="mt-2 text-sm text-brand-black/60">Save your ID card to your device.</p>
        
        <div className="mt-6 flex flex-col gap-3">
          <PillButton onClick={downloadImage}>Download Image</PillButton>
          <PillButton variant="outline" onClick={onClose} className="border-brand-primary/20 text-brand-black/60 hover:bg-brand-primary/10 hover:text-brand-primary">Close</PillButton>
        </div>
      </div>
    </div>
  );
}
