'use client';

import React from 'react';
import { ID_CARD_SAFE_AREA } from '@/lib/canvas/safeArea';
import { useCropGesture } from '@/lib/hooks/useCropGesture';
import type { CropTransform } from '@/lib/hooks/cropMath';
import { cn } from '@/lib/utils';

interface CropStageProps {
  photoUrl: string;
  initialCropX?: number;
  initialCropY?: number;
  initialCropScale?: number;
  onCommit: (t: CropTransform) => void;
}

export function CropStage({ photoUrl, initialCropX, initialCropY, initialCropScale, onCommit }: CropStageProps) {
  const { containerRef, imgRef, sliderRef, isDragging, handleImageLoad, reset, zoomIn, zoomOut, onSliderChange, containerHandlers } =
    useCropGesture({
      imageUrl: photoUrl,
      safeArea: ID_CARD_SAFE_AREA,
      initialCropX,
      initialCropY,
      initialCropScale,
      onCommit,
    });

  return (
    <div className="space-y-3">
      <div
        ref={containerRef}
        role="application"
        aria-label="Photo position and zoom. Drag to pan, scroll to zoom, arrow keys to nudge, plus and minus to zoom, double-click to reset."
        tabIndex={0}
        {...containerHandlers}
        style={{ touchAction: 'none', aspectRatio: `${ID_CARD_SAFE_AREA.width} / ${ID_CARD_SAFE_AREA.height}` }}
        className={cn(
          'relative w-full select-none overflow-hidden rounded-2xl bg-black/80 outline-none focus-visible:ring-2 focus-visible:ring-brand-accent',
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        )}
      >
        <img
          ref={imgRef}
          src={photoUrl}
          alt=""
          draggable={false}
          onLoad={handleImageLoad}
          className="absolute left-0 top-0 max-w-none will-change-transform"
        />
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={zoomOut}
          aria-label="Zoom out"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-brand-primary/20 text-brand-primary transition-colors hover:bg-brand-primary/10"
        >
          −
        </button>
        <input
          ref={sliderRef}
          type="range"
          min={0}
          max={1}
          step={0.01}
          defaultValue={0}
          aria-label="Zoom"
          onChange={(e) => onSliderChange(Number(e.target.value))}
          className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-brand-primary/15 accent-brand-primary"
        />
        <button
          type="button"
          onClick={zoomIn}
          aria-label="Zoom in"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-brand-primary/20 text-brand-primary transition-colors hover:bg-brand-primary/10"
        >
          +
        </button>
        <button
          type="button"
          onClick={reset}
          className="shrink-0 font-mono text-xs uppercase tracking-tracked text-brand-primary/60 underline-offset-4 transition-colors hover:text-brand-primary hover:underline"
        >
          Reset
        </button>
      </div>
      <p className="font-mono text-xs text-brand-black/40">
        Drag to reposition · scroll to zoom · double-click to reset
      </p>
    </div>
  );
}
