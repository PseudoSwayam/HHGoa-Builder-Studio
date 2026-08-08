import { FrameConfig } from './layers';
import { ID_CARD_SAFE_AREA, clipSafeArea } from './safeArea';
import { drawText } from './textRenderer';

const imageCache = new Map<string, HTMLImageElement>();

// Helper to load images with caching
async function loadImage(url: string): Promise<HTMLImageElement> {
  if (imageCache.has(url)) return imageCache.get(url)!;
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous'; // Important for external URLs or blobs
    img.onload = () => {
      imageCache.set(url, img);
      resolve(img);
    };
    img.onerror = () => reject(new Error(`Failed to load image: ${url}`));
    img.src = url;
  });
}

/**
 * Warms the image cache for a fixed list of asset URLs, before the user has
 * uploaded anything. Safe to call repeatedly — loadImage() is itself
 * cache-aware. See lib/canvas/index.ts's preloadCardAssets() for the
 * registry-key-resolving convenience wrapper actually called from /build.
 */
export async function preloadImages(urls: string[]): Promise<void> {
  await Promise.all(
    urls.map((url) =>
      loadImage(url).catch((e) => {
        console.warn('Preload failed (non-fatal — will retry on first draw)', url, e);
      })
    )
  );
}

function drawImageAtWidth(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, width: number) {
  const height = (width / img.width) * img.height;
  ctx.drawImage(img, x, y, width, height);
  return height;
}

function drawRotatedImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  centerX: number,
  centerY: number,
  width: number,
  rotationDegrees: number
) {
  const height = (width / img.width) * img.height;
  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.rotate((rotationDegrees * Math.PI) / 180);
  ctx.drawImage(img, -width / 2, -height / 2, width, height);
  ctx.restore();
}

// The corner ornament asset is authored for the top-left position (its
// accent lines extend from the corner inward); mirroring it horizontally
// and/or vertically around its own center reuses the one asset for all four
// corners without distorting it.
function drawCorner(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  size: number,
  flipX: boolean,
  flipY: boolean
) {
  ctx.save();
  ctx.translate(x + size / 2, y + size / 2);
  ctx.scale(flipX ? -1 : 1, flipY ? -1 : 1);
  ctx.drawImage(img, -size / 2, -size / 2, size, size);
  ctx.restore();
}

export async function drawFrame(
  ctx: CanvasRenderingContext2D,
  config: FrameConfig,
  canvasWidth: number,
  canvasHeight: number
) {
  // Layer 0 - Background Fill
  ctx.fillStyle = config.background.color;
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  // Layer 0.5 - Paper texture overlay (subtle, full-bleed, beneath the photo)
  if (config.decorations?.paperOverlayUrl) {
    try {
      const paperImg = await loadImage(config.decorations.paperOverlayUrl);
      ctx.save();
      ctx.globalAlpha = 0.18;
      ctx.drawImage(paperImg, 0, 0, canvasWidth, canvasHeight);
      ctx.restore();
    } catch (e) {
      console.warn('Failed to draw paper overlay', e);
    }
  }

  // Layer 1 - Photo (Clipped) — untouched safe-area/crop math, do not change.
  if (config.photo.imageUrl) {
    try {
      const img = await loadImage(config.photo.imageUrl);
      ctx.save();
      clipSafeArea(ctx, ID_CARD_SAFE_AREA);

      // Basic center crop for v1
      const scale = config.photo.cropScale ?? Math.max(
        ID_CARD_SAFE_AREA.width / img.width,
        ID_CARD_SAFE_AREA.height / img.height
      );

      const dw = img.width * scale;
      const dh = img.height * scale;
      // Default to center if no crop X/Y provided
      const dx = config.photo.cropX ?? ID_CARD_SAFE_AREA.x + (ID_CARD_SAFE_AREA.width - dw) / 2;
      const dy = config.photo.cropY ?? ID_CARD_SAFE_AREA.y + (ID_CARD_SAFE_AREA.height - dh) / 2;

      ctx.drawImage(img, dx, dy, dw, dh);
      ctx.restore();
    } catch (e) {
      console.warn('Failed to draw photo layer', e);
    }
  }

  // Layer 2 - Frame border, assembled from its kit of parts (top/bottom/left/
  // right edge strips + one corner ornament mirrored into all four corners).
  // Each piece is drawn at its native size — these are thin strips (e.g.
  // 1080x96), not full-canvas images; stretching a single piece to fill the
  // whole square badly distorts it, which is exactly what the old
  // single-`frameUrl`-stretched-to-canvas approach did.
  const EDGE_THICKNESS = 96;
  const CORNER_SIZE = 160;
  try {
    const topImg = await loadImage(config.frame.topUrl);
    ctx.drawImage(topImg, 0, 0, canvasWidth, EDGE_THICKNESS);
  } catch (e) {
    console.warn('Failed to draw top frame edge', e);
  }
  if (config.frame.bottomUrl) {
    try {
      const bottomImg = await loadImage(config.frame.bottomUrl);
      ctx.drawImage(bottomImg, 0, canvasHeight - EDGE_THICKNESS, canvasWidth, EDGE_THICKNESS);
    } catch (e) {
      console.warn('Failed to draw bottom frame edge', e);
    }
  }
  if (config.frame.leftUrl) {
    try {
      const leftImg = await loadImage(config.frame.leftUrl);
      ctx.drawImage(leftImg, 0, 0, EDGE_THICKNESS, canvasHeight);
    } catch (e) {
      console.warn('Failed to draw left frame edge', e);
    }
  }
  if (config.frame.rightUrl) {
    try {
      const rightImg = await loadImage(config.frame.rightUrl);
      ctx.drawImage(rightImg, canvasWidth - EDGE_THICKNESS, 0, EDGE_THICKNESS, canvasHeight);
    } catch (e) {
      console.warn('Failed to draw right frame edge', e);
    }
  }
  if (config.frame.cornerUrl) {
    try {
      const cornerImg = await loadImage(config.frame.cornerUrl);
      drawCorner(ctx, cornerImg, 0, 0, CORNER_SIZE, false, false); // top-left
      drawCorner(ctx, cornerImg, canvasWidth - CORNER_SIZE, 0, CORNER_SIZE, true, false); // top-right
      drawCorner(ctx, cornerImg, 0, canvasHeight - CORNER_SIZE, CORNER_SIZE, false, true); // bottom-left
      drawCorner(ctx, cornerImg, canvasWidth - CORNER_SIZE, canvasHeight - CORNER_SIZE, CORNER_SIZE, true, true); // bottom-right
    } catch (e) {
      console.warn('Failed to draw frame corners', e);
    }
  }

  // Layer 2.5 - Bottom-anchored gradient scrim, for text legibility over the frame art
  if (config.decorations?.gradientOverlayUrl) {
    try {
      const gradientImg = await loadImage(config.decorations.gradientOverlayUrl);
      const gh = (canvasWidth / gradientImg.width) * gradientImg.height;
      ctx.drawImage(gradientImg, 0, canvasHeight - gh, canvasWidth, gh);
    } catch (e) {
      console.warn('Failed to draw gradient overlay', e);
    }
  }

  // Layer 2.6 - Identity sticker cluster (ribbon + verified badge), overlapping
  // the photo's own corners — only once a real Builder ID exists (post-Generate).
  // The ribbon asset already has its own baked-in label artwork (it's fixed
  // vector art, not editable text) — drawing dynamic text on top of it would
  // just overlap and garble both, so it's used purely as decoration here; the
  // actual Builder ID is drawn as its own legible caption near the QR below.
  if (config.qr && config.decorations?.ribbonUrl) {
    try {
      const ribbonImg = await loadImage(config.decorations.ribbonUrl);
      const ribbonCx = ID_CARD_SAFE_AREA.x + ID_CARD_SAFE_AREA.width - 70;
      const ribbonCy = ID_CARD_SAFE_AREA.y - 10;
      drawRotatedImage(ctx, ribbonImg, ribbonCx, ribbonCy, 210, -8);
    } catch (e) {
      console.warn('Failed to draw ribbon', e);
    }
  }
  if (config.qr && config.decorations?.badgeUrl) {
    try {
      const badgeImg = await loadImage(config.decorations.badgeUrl);
      const badgeCx = ID_CARD_SAFE_AREA.x + ID_CARD_SAFE_AREA.width - 30;
      const badgeCy = ID_CARD_SAFE_AREA.y + ID_CARD_SAFE_AREA.height - 30;
      drawRotatedImage(ctx, badgeImg, badgeCx, badgeCy, 110, 6);
    } catch (e) {
      console.warn('Failed to draw verified badge', e);
    }
  }

  // Layer 3 - Text (drawn last within its band so it's never occluded)
  const textLeftX = 160;

  drawText(ctx, {
    text: config.text.name || 'Anonymous',
    x: textLeftX,
    y: 825,
    font: '800 68px "Imbue", serif',
    color: '#000000',
    maxWidth: 760,
  });

  drawText(ctx, {
    text: (config.text.role || 'Builder').toUpperCase(),
    x: textLeftX,
    y: 900,
    font: '700 30px "Victor Mono", monospace',
    color: '#FF0080',
  });

  // Layer 3.5 - Divider rule, separating Name/Tag from the GitHub footer row
  let footerY = 965;
  if (config.decorations?.dividerUrl) {
    try {
      const dividerImg = await loadImage(config.decorations.dividerUrl);
      const dh = drawImageAtWidth(ctx, dividerImg, 0, 940, canvasWidth);
      footerY = 940 + dh + 25;
    } catch (e) {
      console.warn('Failed to draw divider', e);
    }
  }

  if (config.text.github) {
    drawText(ctx, {
      text: `GITHUB · ${config.text.github}`,
      x: textLeftX,
      y: footerY,
      font: '400 24px "Victor Mono", monospace',
      color: '#666666',
      maxWidth: 620,
    });
  }

  // Layer 4 - QR + Builder ID caption (only once a real slug/share URL exists)
  if (config.qr?.dataUrl) {
    try {
      const qrImg = await loadImage(config.qr.dataUrl);
      const qrSize = 90;
      const qrX = canvasWidth - qrSize - 50;
      const qrY = footerY - 65;
      ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);
      drawText(ctx, {
        text: config.qr.builderId.toUpperCase(),
        x: qrX + qrSize / 2,
        y: qrY + qrSize + 8,
        font: '700 14px "Victor Mono", monospace',
        color: '#0B6839',
        align: 'center',
        maxWidth: qrSize + 40,
      });
    } catch (e) {
      console.warn('Failed to draw QR code', e);
    }
  }

  // Layer 5 - Watermark (unchanged position — top-right, above the photo, never contested)
  if (config.watermark?.watermarkUrl) {
    try {
      const watermarkImg = await loadImage(config.watermark.watermarkUrl);
      const ww = 150;
      const wh = (ww / watermarkImg.width) * watermarkImg.height;
      ctx.drawImage(watermarkImg, canvasWidth - ww - 40, 40, ww, wh);
    } catch (e) {
      console.warn('Failed to draw watermark', e);
    }
  }
}
