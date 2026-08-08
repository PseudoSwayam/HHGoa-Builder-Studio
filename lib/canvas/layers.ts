export enum RenderLayerType {
  BACKGROUND = 0,
  PHOTO = 1,
  FRAME = 2,
  TEXT = 3,
  WATERMARK = 4,
}

// These types dictate the draw order in the engine.
// They match the BUILD_PLAN invariant.
export interface BaseLayerConfig {
  type: RenderLayerType;
}

export interface BackgroundLayer extends BaseLayerConfig {
  type: RenderLayerType.BACKGROUND;
  color: string;
}

export interface PhotoLayer extends BaseLayerConfig {
  type: RenderLayerType.PHOTO;
  imageUrl: string | null;
  cropX?: number;
  cropY?: number;
  cropScale?: number;
}

// The frame is a kit of parts (top/bottom/left/right edge strips + one
// corner ornament, reused/mirrored into all four corners) — drawing a single
// piece stretched to fill the canvas distorts it badly. See engine.ts.
export interface FrameLayer extends BaseLayerConfig {
  type: RenderLayerType.FRAME;
  topUrl: string;
  bottomUrl?: string;
  leftUrl?: string;
  rightUrl?: string;
  cornerUrl?: string;
}

export interface TextLayer extends BaseLayerConfig {
  type: RenderLayerType.TEXT;
  name: string;
  role: string;
  github?: string;
}

export interface WatermarkLayer extends BaseLayerConfig {
  type: RenderLayerType.WATERMARK;
  watermarkUrl?: string; // Optional
}

// Optional decorative asset URLs composited around the photo/text — every
// field is optional and independently fail-soft (see engine.ts): a missing
// decoration degrades gracefully rather than breaking the render.
export interface DecorationLayer {
  paperOverlayUrl?: string;
  gradientOverlayUrl?: string;
  dividerUrl?: string;
  ribbonUrl?: string;
  badgeUrl?: string;
}

// Only present once a slug has actually been reserved (post-Generate) — see
// lib/canvas/index.ts. Absent during live-preview editing, by design.
export interface QrLayer {
  dataUrl: string;
  builderId: string;
}

export type FrameConfig = {
  background: BackgroundLayer;
  photo: PhotoLayer;
  frame: FrameLayer;
  text: TextLayer;
  watermark?: WatermarkLayer;
  decorations?: DecorationLayer;
  qr?: QrLayer;
};
