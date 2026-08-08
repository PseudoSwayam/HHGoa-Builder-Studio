import type { SafeArea } from '@/lib/canvas/safeArea';

export interface CropTransform {
  offsetX: number;
  offsetY: number;
  scale: number;
}

export interface ImageSize {
  w: number;
  h: number;
}

/** The same cover-fit formula engine.ts falls back to for an un-cropped photo. */
export function minCoverScale(img: ImageSize, safeArea: SafeArea): number {
  return Math.max(safeArea.width / img.w, safeArea.height / img.h);
}

export function centeredCoverFit(img: ImageSize, safeArea: SafeArea): CropTransform {
  const scale = minCoverScale(img, safeArea);
  const dw = img.w * scale;
  const dh = img.h * scale;
  return {
    scale,
    offsetX: safeArea.x + (safeArea.width - dw) / 2,
    offsetY: safeArea.y + (safeArea.height - dh) / 2,
  };
}

/** Clamps scale to cover-fit and offsets so the image always fully covers the safe area. */
export function clampTransform(t: CropTransform, img: ImageSize, safeArea: SafeArea): CropTransform {
  const scale = Math.max(t.scale, minCoverScale(img, safeArea));
  const dw = img.w * scale;
  const dh = img.h * scale;
  const offsetX = Math.min(safeArea.x, Math.max(t.offsetX, safeArea.x + safeArea.width - dw));
  const offsetY = Math.min(safeArea.y, Math.max(t.offsetY, safeArea.y + safeArea.height - dh));
  return { offsetX, offsetY, scale };
}

export function panTransform(
  t: CropTransform,
  dxCanvas: number,
  dyCanvas: number,
  img: ImageSize,
  safeArea: SafeArea
): CropTransform {
  return clampTransform({ ...t, offsetX: t.offsetX + dxCanvas, offsetY: t.offsetY + dyCanvas }, img, safeArea);
}

/** Zooms to `newScale` while keeping the canvas point (fxCanvas, fyCanvas) visually fixed. */
export function zoomAtTransform(
  t: CropTransform,
  fxCanvas: number,
  fyCanvas: number,
  newScale: number,
  img: ImageSize,
  safeArea: SafeArea
): CropTransform {
  const ix = (fxCanvas - t.offsetX) / t.scale;
  const iy = (fyCanvas - t.offsetY) / t.scale;
  return clampTransform(
    { offsetX: fxCanvas - ix * newScale, offsetY: fyCanvas - iy * newScale, scale: newScale },
    img,
    safeArea
  );
}

/** Maps a zoom range to a 0-1 slider value for display, given the current minScale. */
export function scaleToSliderValue(scale: number, minScale: number, maxMultiplier = 4): number {
  const maxScale = minScale * maxMultiplier;
  if (maxScale <= minScale) return 0;
  return Math.min(1, Math.max(0, (scale - minScale) / (maxScale - minScale)));
}

export function sliderValueToScale(value: number, minScale: number, maxMultiplier = 4): number {
  const maxScale = minScale * maxMultiplier;
  return minScale + Math.min(1, Math.max(0, value)) * (maxScale - minScale);
}
