'use client';

import React, { useState } from 'react';
import { PillButton } from '@/components/ui/PillButton';
import { ShareDialog } from './ShareDialog';

export function ShareButton({ slug, assetUrl, className }: { slug: string; assetUrl?: string; className?: string }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <PillButton variant="outline" className={className} onClick={() => setOpen(true)}>
        Share
      </PillButton>
      {open && <ShareDialog slug={slug} assetUrl={assetUrl} onClose={() => setOpen(false)} />}
    </>
  );
}
