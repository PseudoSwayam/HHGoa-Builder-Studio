'use client';

import React, { useState } from 'react';
import { BuildActionButton } from '@/components/builder/BuildActionButton';

interface PublicIdentityActionsProps {
  assetUrl: string;
}

const CREATE_YOURS_URL = 'https://builderstudio.vercel.app/';

function downloadAsset(assetUrl: string) {
  const a = document.createElement('a');
  a.href = assetUrl;
  a.download = 'hh-goa-builder-pass.png';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export function PublicIdentityActions({ assetUrl }: PublicIdentityActionsProps) {
  const [downloaded, setDownloaded] = useState(false);

  return (
    <div className="relative">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <BuildActionButton
          tone="primary"
          onClick={() => {
            downloadAsset(assetUrl);
            setDownloaded(true);
          }}
          className="w-full sm:w-auto"
        >
          Download Builder Pass
        </BuildActionButton>
        <BuildActionButton
          tone="outline"
          onClick={() => {
            window.location.href = CREATE_YOURS_URL;
          }}
          className="w-full border-brand-offwhite text-brand-offwhite hover:bg-brand-offwhite hover:text-brand-primary sm:w-auto"
        >
          Create Your Own Pass
        </BuildActionButton>
      </div>
      {downloaded && (
        <p className="mt-3 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-brand-accent">
          Download started.
        </p>
      )}
    </div>
  );
}
