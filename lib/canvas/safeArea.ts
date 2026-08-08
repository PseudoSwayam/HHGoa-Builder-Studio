export interface SafeArea {
  x: number;
  y: number;
  width: number;
  height: number;
  borderRadius?: number;
}

export const SVG_CARD_WIDTH = 1080;
export const SVG_CARD_HEIGHT = 1620;

export const ID_CARD_SAFE_AREA: SafeArea = {
  x: 372,
  y: 502,
  width: 336,
  height: 336,
  borderRadius: 168,
};

export function clipSafeArea(ctx: CanvasRenderingContext2D, safeArea: SafeArea) {
  ctx.beginPath();
  if (safeArea.borderRadius) {
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(safeArea.x, safeArea.y, safeArea.width, safeArea.height, safeArea.borderRadius);
    } else {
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
