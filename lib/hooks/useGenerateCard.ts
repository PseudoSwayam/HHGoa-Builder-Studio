import { useCallback, useRef } from 'react';
import { useMutation } from '@tanstack/react-query';
import type { BuilderState } from '@/lib/store/builderStore';

export type GenerateCardPayload = BuilderState & {
  photoDataUrl: string | null;
  slug?: string;
  cardId?: string;
};

export interface GenerateCardResult {
  success: true;
  slug: string;
  cardId: string;
  assetUrl: string;
}

export interface ReservedSlug {
  slug: string;
  cardId: string;
}

/** Reserves a slug before the final render, so a real QR can be baked into the card. */
export async function reserveCardSlug(name: string): Promise<ReservedSlug> {
  const res = await fetch('/api/cards/reserve', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name }),
  });
  const result = await res.json();
  if (!res.ok) {
    throw new Error(result?.error || 'Failed to reserve a Builder ID.');
  }
  return result as ReservedSlug;
}

/**
 * Best-effort cleanup for a reservation that never made it to a finished
 * card (superseded attempt, cancel, or a failure before finalizing) — see
 * GenerationProgress's use of this. Never throws; a failed release just
 * leaves a harmless empty-image_url row for manual/future cleanup rather
 * than surfacing a second error on top of whatever already went wrong.
 */
export async function releaseReservedCard(cardId: string): Promise<void> {
  try {
    await fetch('/api/cards/reserve', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cardId }),
    });
  } catch (err) {
    console.warn('Failed to release an abandoned card reservation', cardId, err);
  }
}

async function postCard(payload: GenerateCardPayload, signal: AbortSignal): Promise<GenerateCardResult> {
  const res = await fetch('/api/cards', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal,
  });
  const result = await res.json();
  if (!res.ok) {
    throw new Error(result?.error || 'Failed to mint ID card.');
  }
  return result as GenerateCardResult;
}

/**
 * Wraps POST /api/cards. Exposes `cancel()` so callers (e.g. "Create Another")
 * can abort a still-in-flight generation instead of leaving it to resolve into the void.
 */
export function useGenerateCard() {
  const controllerRef = useRef<AbortController | null>(null);

  const mutation = useMutation({
    mutationFn: (payload: GenerateCardPayload) => {
      controllerRef.current = new AbortController();
      return postCard(payload, controllerRef.current.signal);
    },
  });

  const cancel = useCallback(() => {
    controllerRef.current?.abort();
  }, []);

  return { ...mutation, cancel };
}
