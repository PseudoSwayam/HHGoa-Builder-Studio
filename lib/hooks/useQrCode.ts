'use client';

import { useEffect, useState } from 'react';
import { generateQrDataUrl } from '@/lib/utils/qrCode';

/** Generates a brand-colored QR PNG data URL for a share URL, client-side. */
export function useQrCode(url: string | null): string | null {
  const [dataUrl, setDataUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!url) {
      setDataUrl(null);
      return;
    }
    let cancelled = false;
    generateQrDataUrl(url)
      .then((result) => {
        if (!cancelled) setDataUrl(result);
      })
      .catch((err) => console.warn('QR code generation failed', err));
    return () => {
      cancelled = true;
    };
  }, [url]);

  return dataUrl;
}
