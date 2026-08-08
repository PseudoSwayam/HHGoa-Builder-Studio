import { RenderLayerType, FrameConfig } from './layers';
import { exportCanvasToDataURL } from './exporter';
import { preloadImages } from './engine';
import { assetRegistry, type AssetKey } from '../assets';
import { BUILDER_PASS_PATH, renderBuilderPassSvgToDataUrl } from './builderPassTemplate';

// The Builder Pass frame is a single, fixed kit-of-parts composition: no
// frame-style picker exists, because there is one canonical Builder Pass.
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

// Warmed once via preloadCardAssets() on /build mount.
export const CARD_PRELOAD_ASSET_KEYS: AssetKey[] = [
  'builderpass',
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

async function waitForFonts(): Promise<void> {
  if (typeof document !== 'undefined' && document.fonts) {
    const fonts = document.fonts as FontFaceSet & {
      load?: FontFaceSet['load'];
      ready?: Promise<FontFaceSet>;
    };

    if (typeof fonts.load === 'function') {
      await Promise.all([
        fonts.load('800 68px "Imbue"'),
        fonts.load('700 30px "Victor Mono"'),
        fonts.load('400 24px "Victor Mono"'),
      ]).catch(() => {
        // Font loading should never block the live Builder Pass preview.
      });
    }

    if (fonts.ready && typeof fonts.ready.then === 'function') {
      await fonts.ready;
    }
  }
}

/** Warms the fixed set of always-used Builder Pass assets. Call once on /build mount. */
export async function preloadCardAssets(): Promise<void> {
  const urls = CARD_PRELOAD_ASSET_KEYS.map((key) => assetRegistry[key]?.path).filter((p): p is string => !!p);
  await preloadImages(urls);
  await fetch(BUILDER_PASS_PATH).catch(() => undefined);
}

export async function renderIDCard(userState: UserState, scale = 1, extras?: RenderExtras): Promise<string> {
  await waitForFonts();
  return renderBuilderPassSvgToDataUrl(userState, scale, extras);
}

export async function renderSocialAsset(userState: UserState, format: 'square' | 'story' = 'square'): Promise<string> {
  await waitForFonts();
  const frameUrl =
    assetRegistry['social.community.spotlight.banner']?.path || '/assets/social/social-community-spotlight-banner.svg';

  const config: FrameConfig = {
    background: {
      type: RenderLayerType.BACKGROUND,
      color: '#0B6839',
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
    },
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
