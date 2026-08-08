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
  const {
    containerRef,
    imgRef,
    sliderRef,
    isDragging,
    handleImageLoad,
    reset,
    zoomIn,
    zoomOut,
    onSliderChange,
    containerHandlers,
  } = useCropGesture({
    imageUrl: photoUrl,
    safeArea: ID_CARD_SAFE_AREA,
    initialCropX,
    initialCropY,
    initialCropScale,
    onCommit,
  });

  return (
    <div className="space-y-4 border-t-2 border-brand-primary pt-5">
      <div>
        <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-brand-pink">Photo crop</p>
        <p className="mt-2 font-mono text-sm leading-relaxed text-brand-black/60">
          Drag the image until the Builder Pass frame feels right.
        </p>
      </div>

      <div
        ref={containerRef}
        role="application"
        aria-label="Photo position and zoom. Drag to pan, scroll to zoom, arrow keys to nudge, plus and minus to zoom, double-click to reset."
        tabIndex={0}
        {...containerHandlers}
        style={{ touchAction: 'none', aspectRatio: `${ID_CARD_SAFE_AREA.width} / ${ID_CARD_SAFE_AREA.height}` }}
        className={cn(
          'relative w-full select-none overflow-hidden border-2 border-brand-primary bg-black/85 outline-none shadow-paper-md focus-visible:ring-2 focus-visible:ring-brand-pink',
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
          className="flex h-9 w-9 shrink-0 items-center justify-center border-2 border-brand-primary font-mono text-lg font-bold text-brand-primary transition-colors hover:bg-brand-primary hover:text-brand-offwhite focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink"
        >
          -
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
          className="h-1.5 flex-1 cursor-pointer appearance-none rounded-none bg-brand-primary/20 accent-brand-pink"
        />
        <button
          type="button"
          onClick={zoomIn}
          aria-label="Zoom in"
          className="flex h-9 w-9 shrink-0 items-center justify-center border-2 border-brand-primary font-mono text-lg font-bold text-brand-primary transition-colors hover:bg-brand-primary hover:text-brand-offwhite focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink"
        >
          +
        </button>
        <button
          type="button"
          onClick={reset}
          className="shrink-0 border-b border-brand-primary pb-1 font-mono text-xs font-bold uppercase tracking-tracked text-brand-primary/65 transition-colors hover:text-brand-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink"
        >
          Reset
        </button>
      </div>
      <p className="font-mono text-xs text-brand-black/45">
        Drag to reposition / scroll to zoom / double-click to reset
      </p>
    </div>
  );
}
