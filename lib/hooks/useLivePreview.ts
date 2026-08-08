'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { renderIDCard, type UserState } from '@/lib/canvas';

const CACHE_SIZE = 5;

function cacheKey(u: UserState): string {
  return JSON.stringify(u);
}

/**
 * rAF-coalesced render loop around renderIDCard(). Rapid store updates (typing,
 * dragging the crop stage) collapse into at most one render per animation
 * frame; an edit that lands mid-render triggers exactly one more render after
 * the current one finishes, never a growing queue. A small LRU cache of
 * composited results means flipping back to an identical prior state (undo,
 * retyping the same value) skips drawFrame entirely.
 */
export function useLivePreview(userState: UserState): string | null {
  const [url, setUrl] = useState<string | null>(null);
  const latestRef = useRef(userState);
  latestRef.current = userState;
  const rafRef = useRef<number | null>(null);
  const runningRef = useRef(false);
  const dirtyRef = useRef(false);
  const genRef = useRef(0);
  const cacheRef = useRef<Map<string, string>>(new Map());

  const scheduleRef = useRef<() => void>(() => {});

  const runRender = useCallback(async () => {
    rafRef.current = null;
    if (runningRef.current) {
      dirtyRef.current = true;
      return;
    }
    runningRef.current = true;
    dirtyRef.current = false;

    const myGen = ++genRef.current;
    const snapshot = latestRef.current;

    if (!snapshot.photoUrl) {
      runningRef.current = false;
      if (dirtyRef.current) scheduleRef.current();
      return;
    }

    const key = cacheKey(snapshot);
    const cached = cacheRef.current.get(key);
    if (cached) {
      cacheRef.current.delete(key); // bump to most-recently-used
      cacheRef.current.set(key, cached);
      if (myGen === genRef.current) setUrl(cached);
      runningRef.current = false;
      if (dirtyRef.current) scheduleRef.current();
      return;
    }

    try {
      // renderIDCard() itself awaits document.fonts.ready — no need to duplicate it here.
      const dataUrl = await renderIDCard(snapshot);
      if (myGen === genRef.current) {
        setUrl(dataUrl);
        cacheRef.current.set(key, dataUrl);
        if (cacheRef.current.size > CACHE_SIZE) {
          const oldestKey = cacheRef.current.keys().next().value;
          if (oldestKey !== undefined) cacheRef.current.delete(oldestKey);
        }
      }
    } catch (e) {
      console.warn('Live preview render failed', e);
    } finally {
      runningRef.current = false;
      if (dirtyRef.current) scheduleRef.current();
    }
  }, []);

  const schedule = useCallback(() => {
    if (rafRef.current != null) return;
    rafRef.current = requestAnimationFrame(runRender);
  }, [runRender]);
  scheduleRef.current = schedule;

  useEffect(() => {
    schedule();
    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    };
    // Deliberately keyed on a serialization of userState, not the object
    // reference, so unrelated re-renders with an equal-by-value state don't
    // reschedule a render that would just produce the cached result anyway.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cacheKey(userState), schedule]);

  return url;
}
