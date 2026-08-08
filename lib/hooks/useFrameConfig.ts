'use client';

import { useShallow } from 'zustand/react/shallow';
import { useBuilderStore } from '@/lib/store/builderStore';
import type { UserState } from '@/lib/canvas';

/**
 * Selects exactly the store fields that affect the rendered card, via a
 * shallow-equal selector — so typing in an unrelated field, opening a dialog,
 * etc. never re-triggers a render. This is also the exact payload shape the
 * generate mutation sends, so preview and final export are built from the
 * same data by construction.
 */
export function useBuilderUserState(): UserState {
  return useBuilderStore(
    useShallow((s) => ({
      name: s.data.name || '',
      role: s.data.role || '',
      github: s.data.github,
      photoUrl: s.data.photoUrl ?? null,
      cropX: s.data.cropX,
      cropY: s.data.cropY,
      cropScale: s.data.cropScale,
    }))
  );
}
