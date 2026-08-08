'use client';

import React, { useState } from 'react';
import { PillButton } from '@/components/ui/PillButton';
import { ShareDialog } from './ShareDialog';

export function ShareButton({ slug, className }: { slug: string; className?: string }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <PillButton variant="outline" className={className} onClick={() => setOpen(true)}>
        Share
      </PillButton>
      {open && <ShareDialog slug={slug} onClose={() => setOpen(false)} />}
    </>
  );
}
