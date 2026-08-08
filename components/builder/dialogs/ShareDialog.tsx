'use client';

import React from 'react';
import { PillButton } from '@/components/ui/PillButton';

interface ShareDialogProps {
  slug: string;
  onClose: () => void;
}

export function ShareDialog({ slug, onClose }: ShareDialogProps) {
  const shareUrl = typeof window !== 'undefined' ? `${window.location.origin}/id/${slug}` : '';

  const copyToClipboard = () => {
    navigator.clipboard.writeText(shareUrl);
    alert('Link copied to clipboard!');
  };

  const shareToX = () => {
    const text = encodeURIComponent("Just minted my Builder Identity for Hacker House Goa!");
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${encodeURIComponent(shareUrl)}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-sm rounded-xl bg-brand-offwhite p-6 shadow-paper-xl">
        <h3 className="font-heading text-2xl font-bold uppercase text-brand-primary">Share Identity</h3>
        <p className="mt-2 text-sm text-brand-black/60">Show off your builder card to the community.</p>
        
        <div className="mt-6 flex flex-col gap-3">
          <PillButton onClick={shareToX} className="bg-brand-accent">Share on X (Twitter)</PillButton>
          <PillButton variant="outline" onClick={copyToClipboard}>Copy Link</PillButton>
          <PillButton variant="outline" onClick={onClose} className="border-brand-primary/20 text-brand-black/60 hover:bg-brand-primary/10 hover:text-brand-primary">Close</PillButton>
        </div>
      </div>
    </div>
  );
}
