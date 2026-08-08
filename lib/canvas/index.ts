import { RenderLayerType, FrameConfig } from './layers';
import { exportCanvasToDataURL } from './exporter';
import { preloadImages } from './engine';
import { assetRegistry, type AssetKey } from '../assets';

// The Builder Pass frame is a single, fixed kit-of-parts composition — no
// frame-style picker exists (there's only one real design; see
// PAGE_ASSET_MAP.md's Duplicate Assets appendix for why every other frame/*
// asset is a piece of this same kit, not an alternate style).
const FRAME_TOP_KEY: AssetKey = 'frame.frame.top';
const FRAME_BOTTOM_KEY: AssetKey = 'frame.frame.bottom';
const FRAME_LEFT_KEY: AssetKey = 'frame.frame.left';
const FRAME_RIGHT_KEY: AssetKey = 'frame.frame.right';
const FRAME_CORNER_KEY: AssetKey = 'frame.frame.corner';
const PAPER_OVERLAY_KEY: AssetKey = 'frame.paper.overlay';
const GRADIENT_OVERLAY_KEY: AssetKey = 'frame.gradient.overlay';
const DIVIDER_KEY: AssetKey = 'frame.frame.divider';
const RIBBON_KEY: AssetKey = 'identity.builder.number.ribbon';
const BADGE_KEY: AssetKey = 'identity.verified.builder.badge';
const WATERMARK_KEY: AssetKey = 'identity.builder.watermark';

// The fixed set of assets every Builder Pass render needs, regardless of the
// user's photo/details — warmed once via preloadCardAssets() on /build mount.
export const CARD_PRELOAD_ASSET_KEYS: AssetKey[] = [
  FRAME_TOP_KEY,
  FRAME_BOTTOM_KEY,
  FRAME_LEFT_KEY,
  FRAME_RIGHT_KEY,
  FRAME_CORNER_KEY,
  PAPER_OVERLAY_KEY,
  GRADIENT_OVERLAY_KEY,
  DIVIDER_KEY,
  RIBBON_KEY,
  BADGE_KEY,
  WATERMARK_KEY,
];

export type UserState = {
  name: string;
  role: string;
  photoUrl: string | null;
  github?: string;
  cropX?: number;
  cropY?: number;
  cropScale?: number;
};

/** Present only once a slug has actually been reserved (post-Generate-click). */
export interface RenderExtras {
  qrDataUrl?: string;
  builderId?: string;
}

function buildFrameKit() {
  return {
    type: RenderLayerType.FRAME as const,
    topUrl: assetRegistry[FRAME_TOP_KEY]?.path ?? '/assets/frames/frame-frame-top.svg',
    bottomUrl: assetRegistry[FRAME_BOTTOM_KEY]?.path,
    leftUrl: assetRegistry[FRAME_LEFT_KEY]?.path,
    rightUrl: assetRegistry[FRAME_RIGHT_KEY]?.path,
    cornerUrl: assetRegistry[FRAME_CORNER_KEY]?.path,
  };
}

// Centralized once here rather than duplicated in every render call site —
// text drawn before the font has actually loaded renders in a fallback face.
// document.fonts.ready alone can resolve before Imbue/Victor Mono are even
// requested if no DOM element has used them yet, so the exact faces/weights
// drawText() actually uses are requested explicitly first (CANVAS_RENDER_SPEC.md §4).
async function waitForFonts(): Promise<void> {
  if (typeof document !== 'undefined' && document.fonts) {
    await Promise.all([
      document.fonts.load('800 68px "Imbue"'),
      document.fonts.load('700 30px "Victor Mono"'),
      document.fonts.load('400 24px "Victor Mono"'),
    ]).catch(() => {
      // A font failing to load shouldn't block rendering — fall through to
      // document.fonts.ready, which resolves once the browser has settled
      // whatever it could load.
    });
    await document.fonts.ready;
  }
}

/** Warms the fixed set of always-used Builder Pass assets. Call once on /build mount. */
export async function preloadCardAssets(): Promise<void> {
  const urls = CARD_PRELOAD_ASSET_KEYS.map((key) => assetRegistry[key]?.path).filter((p): p is string => !!p);
  await preloadImages(urls);
}

function buildDecorations() {
  return {
    paperOverlayUrl: assetRegistry[PAPER_OVERLAY_KEY]?.path,
    gradientOverlayUrl: assetRegistry[GRADIENT_OVERLAY_KEY]?.path,
    dividerUrl: assetRegistry[DIVIDER_KEY]?.path,
    ribbonUrl: assetRegistry[RIBBON_KEY]?.path,
    badgeUrl: assetRegistry[BADGE_KEY]?.path,
  };
}

export async function renderIDCard(userState: UserState, scale = 1, extras?: RenderExtras): Promise<string> {
  await waitForFonts();
  const config: FrameConfig = {
    background: {
      type: RenderLayerType.BACKGROUND,
      color: '#FFFBE8', // brand-offwhite
    },
    photo: {
      type: RenderLayerType.PHOTO,
      imageUrl: userState.photoUrl,
      cropX: userState.cropX,
      cropY: userState.cropY,
      cropScale: userState.cropScale,
    },
    frame: buildFrameKit(),
    text: {
      type: RenderLayerType.TEXT,
      name: userState.name,
      role: userState.role,
      github: userState.github,
    },
    watermark: {
      type: RenderLayerType.WATERMARK,
      watermarkUrl: assetRegistry[WATERMARK_KEY]?.path,
    },
    decorations: buildDecorations(),
    qr: extras?.qrDataUrl && extras?.builderId ? { dataUrl: extras.qrDataUrl, builderId: extras.builderId } : undefined,
  };

  return exportCanvasToDataURL(config, 1080, 1080, scale);
}

export async function renderSocialAsset(userState: UserState, format: 'square' | 'story' = 'square'): Promise<string> {
  await waitForFonts();
  // Very similar to ID card but might have different dimensions or overlay
  const frameUrl = assetRegistry['social.community.spotlight.banner']?.path || '/assets/social/social-community-spotlight-banner.svg';

  const config: FrameConfig = {
    background: {
      type: RenderLayerType.BACKGROUND,
      color: '#0B6839', // brand-primary for social
    },
    photo: {
      type: RenderLayerType.PHOTO,
      imageUrl: userState.photoUrl,
      cropX: userState.cropX,
      cropY: userState.cropY,
      cropScale: userState.cropScale,
    },
    frame: {
      type: RenderLayerType.FRAME,
      topUrl: frameUrl,
    },
    text: {
      type: RenderLayerType.TEXT,
      name: userState.name,
      role: userState.role,
    }
  };

  const width = 1080;
  const height = format === 'story' ? 1920 : 1080;

  return exportCanvasToDataURL(config, width, height);
}

export * from './engine';
export * from './layers';
export * from './exporter';
export * from './safeArea';
export * from './blobRegistry';
export * from './textRenderer';
