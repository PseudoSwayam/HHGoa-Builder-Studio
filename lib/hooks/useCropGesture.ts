'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { SafeArea } from '@/lib/canvas/safeArea';
import {
  type CropTransform,
  centeredCoverFit,
  clampTransform,
  minCoverScale,
  panTransform,
  scaleToSliderValue,
  sliderValueToScale,
  zoomAtTransform,
} from './cropMath';

const KEYBOARD_NUDGE_PX = 12; // canvas-pixel-space nudge per arrow key press
const KEYBOARD_ZOOM_STEP = 1.08;
const WHEEL_ZOOM_SENSITIVITY = 0.002;

interface UseCropGestureOptions {
  imageUrl: string | null;
  safeArea: SafeArea;
  initialCropX?: number;
  initialCropY?: number;
  initialCropScale?: number;
  onCommit: (t: CropTransform) => void;
}

/**
 * Drives pan/zoom over an <img> positioned inside a scaled-down preview box
 * standing in for the canvas engine's safe area. One transform, in canvas-pixel
 * space (same units as FrameConfig.photo.cropX/cropY/cropScale), fed by drag,
 * pinch, wheel, and keyboard alike — see cropMath.ts for the shared math.
 *
 * The transform lives in a ref during a gesture (rAF-scheduled CSS writes to
 * the <img>, never a React re-render) and is committed to the caller (usually
 * the Zustand store) only once the gesture ends.
 */
export function useCropGesture({
  imageUrl,
  safeArea,
  initialCropX,
  initialCropY,
  initialCropScale,
  onCommit,
}: UseCropGestureOptions) {
  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const sliderRef = useRef<HTMLInputElement>(null);

  const transformRef = useRef<CropTransform>({ offsetX: safeArea.x, offsetY: safeArea.y, scale: 1 });
  const imgNaturalRef = useRef<{ w: number; h: number } | null>(null);
  const boxWidthRef = useRef(1);
  const rafRef = useRef<number | null>(null);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartDistRef = useRef<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [ready, setReady] = useState(false);

  const k = useCallback(() => boxWidthRef.current / safeArea.width, [safeArea.width]);

  const applyVisual = useCallback(() => {
    const img = imgRef.current;
    const natural = imgNaturalRef.current;
    if (!img || !natural) return;
    const t = transformRef.current;
    const scaleFactor = k();
    img.style.width = `${natural.w * t.scale * scaleFactor}px`;
    img.style.height = `${natural.h * t.scale * scaleFactor}px`;
    img.style.transform = `translate(${(t.offsetX - safeArea.x) * scaleFactor}px, ${(t.offsetY - safeArea.y) * scaleFactor}px)`;

    if (sliderRef.current && natural) {
      const minScale = minCoverScale(natural, safeArea);
      sliderRef.current.value = String(scaleToSliderValue(t.scale, minScale));
    }
  }, [k, safeArea]);

  const schedule = useCallback(() => {
    if (rafRef.current != null) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      applyVisual();
    });
  }, [applyVisual]);

  const commit = useCallback(() => {
    onCommit(transformRef.current);
  }, [onCommit]);

  // --- Layout tracking (preview box width -> screen<->canvas conversion factor `k`) ---
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width;
      if (width) {
        boxWidthRef.current = width;
        schedule();
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [schedule]);

  // --- Image load: establish natural size + initial transform ---
  const handleImageLoad = useCallback(() => {
    const img = imgRef.current;
    if (!img) return;
    const natural = { w: img.naturalWidth, h: img.naturalHeight };
    imgNaturalRef.current = natural;

    const hasInitial = initialCropScale != null && initialCropX != null && initialCropY != null;
    transformRef.current = hasInitial
      ? clampTransform({ offsetX: initialCropX!, offsetY: initialCropY!, scale: initialCropScale! }, natural, safeArea)
      : centeredCoverFit(natural, safeArea);

    setReady(true);
    schedule();
  }, [initialCropScale, initialCropX, initialCropY, safeArea, schedule]);

  // Reset transform whenever the photo itself changes.
  useEffect(() => {
    imgNaturalRef.current = null;
    setReady(false);
  }, [imageUrl]);

  // --- Shared mutators ---
  const pan = useCallback(
    (dxCanvas: number, dyCanvas: number) => {
      const natural = imgNaturalRef.current;
      if (!natural) return;
      transformRef.current = panTransform(transformRef.current, dxCanvas, dyCanvas, natural, safeArea);
      schedule();
    },
    [safeArea, schedule]
  );

  const zoomAt = useCallback(
    (fxCanvas: number, fyCanvas: number, newScale: number) => {
      const natural = imgNaturalRef.current;
      if (!natural) return;
      transformRef.current = zoomAtTransform(transformRef.current, fxCanvas, fyCanvas, newScale, natural, safeArea);
      schedule();
    },
    [safeArea, schedule]
  );

  const zoomAtCenter = useCallback(
    (factor: number) => {
      zoomAt(safeArea.x + safeArea.width / 2, safeArea.y + safeArea.height / 2, transformRef.current.scale * factor);
      commit();
    },
    [commit, safeArea, zoomAt]
  );

  const reset = useCallback(() => {
    const natural = imgNaturalRef.current;
    if (!natural) return;
    transformRef.current = centeredCoverFit(natural, safeArea);
    schedule();
    commit();
  }, [commit, safeArea, schedule]);

  const zoomIn = useCallback(() => zoomAtCenter(KEYBOARD_ZOOM_STEP), [zoomAtCenter]);
  const zoomOut = useCallback(() => zoomAtCenter(1 / KEYBOARD_ZOOM_STEP), [zoomAtCenter]);

  // --- Pointer gestures: drag (1 pointer) + pinch (2 pointers) ---
  const onPointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    pinchStartDistRef.current = null;
    setIsDragging(true);
  }, []);

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const pointers = pointersRef.current;
      if (!pointers.has(e.pointerId)) return;
      const scaleFactor = k();
      if (scaleFactor <= 0) return;

      const prev = pointers.get(e.pointerId)!;

      if (pointers.size === 1) {
        const dx = e.clientX - prev.x;
        const dy = e.clientY - prev.y;
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        // Direct-manipulation feel: the photo follows the pointer 1:1.
        pan(dx / scaleFactor, dy / scaleFactor);
      } else if (pointers.size === 2) {
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        const values = Array.from(pointers.values());
        const a = values[0];
        const b = values[1];
        if (!a || !b) return;
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        const midScreenX = (a.x + b.x) / 2;
        const midScreenY = (a.y + b.y) / 2;
        const box = containerRef.current?.getBoundingClientRect();
        if (!box) return;
        const midCanvasX = safeArea.x + (midScreenX - box.left) / scaleFactor;
        const midCanvasY = safeArea.y + (midScreenY - box.top) / scaleFactor;

        if (pinchStartDistRef.current == null) {
          pinchStartDistRef.current = dist;
        } else if (pinchStartDistRef.current > 0) {
          const ratio = dist / pinchStartDistRef.current;
          zoomAt(midCanvasX, midCanvasY, transformRef.current.scale * ratio);
          pinchStartDistRef.current = dist;
        }
      }
    },
    [k, pan, safeArea, zoomAt]
  );

  const endPointer = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      pointersRef.current.delete(e.pointerId);
      pinchStartDistRef.current = null;
      if (pointersRef.current.size === 0) {
        setIsDragging(false);
        commit();
      }
    },
    [commit]
  );

  // --- Wheel: zoom, or pan horizontally with Shift held ---
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const scaleFactor = k();
      if (scaleFactor <= 0) return;
      const box = el.getBoundingClientRect();

      if (e.shiftKey) {
        pan(-e.deltaY / scaleFactor, 0);
      } else {
        const canvasX = safeArea.x + (e.clientX - box.left) / scaleFactor;
        const canvasY = safeArea.y + (e.clientY - box.top) / scaleFactor;
        zoomAt(canvasX, canvasY, transformRef.current.scale * Math.exp(-e.deltaY * WHEEL_ZOOM_SENSITIVITY));
      }
      commit();
    };
    // React's synthetic onWheel is passive at the root; attach natively so preventDefault works.
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [commit, k, pan, safeArea, zoomAt]);

  // --- Keyboard: arrow-key nudge, +/- zoom ---
  const onKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      const arrows: Record<string, [number, number]> = {
        ArrowUp: [0, -KEYBOARD_NUDGE_PX],
        ArrowDown: [0, KEYBOARD_NUDGE_PX],
        ArrowLeft: [-KEYBOARD_NUDGE_PX, 0],
        ArrowRight: [KEYBOARD_NUDGE_PX, 0],
      };
      const delta = arrows[e.key];
      if (delta) {
        e.preventDefault();
        pan(delta[0], delta[1]);
        commit();
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        zoomIn();
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        zoomOut();
      }
    },
    [commit, pan, zoomIn, zoomOut]
  );

  const onDoubleClick = useCallback(() => reset(), [reset]);

  const onSliderChange = useCallback(
    (value: number) => {
      const natural = imgNaturalRef.current;
      if (!natural) return;
      const minScale = minCoverScale(natural, safeArea);
      zoomAtCenter(sliderValueToScale(value, minScale) / transformRef.current.scale);
    },
    [safeArea, zoomAtCenter]
  );

  return {
    containerRef,
    imgRef,
    sliderRef,
    isDragging,
    ready,
    handleImageLoad,
    reset,
    zoomIn,
    zoomOut,
    onSliderChange,
    containerHandlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: endPointer,
      onPointerCancel: endPointer,
      onKeyDown,
      onDoubleClick,
    },
  };
}
