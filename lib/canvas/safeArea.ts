// Defines coordinates and sizing for safe areas (e.g. where the photo goes)
export interface SafeArea {
  x: number;
  y: number;
  width: number;
  height: number;
  borderRadius?: number;
}

export const ID_CARD_SAFE_AREA: SafeArea = {
  // Assuming a standard 1080x1080 frame
  x: 140, // Example coordinates, these should map to the visual design
  y: 200,
  width: 800,
  height: 600,
  borderRadius: 40, 
};

export function clipSafeArea(ctx: CanvasRenderingContext2D, safeArea: SafeArea) {
  ctx.beginPath();
  if (safeArea.borderRadius) {
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(safeArea.x, safeArea.y, safeArea.width, safeArea.height, safeArea.borderRadius);
    } else {
      // ctx.roundRect isn't available on older Safari — draw the same path by hand.
      roundedRectPath(ctx, safeArea.x, safeArea.y, safeArea.width, safeArea.height, safeArea.borderRadius);
    }
  } else {
    ctx.rect(safeArea.x, safeArea.y, safeArea.width, safeArea.height);
  }
  ctx.clip();
}

function roundedRectPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
