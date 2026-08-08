export interface TextOptions {
  text: string;
  x: number;
  y: number;
  font: string; // e.g. "800 64px 'Imbue', serif"
  color: string;
  align?: CanvasTextAlign;
  baseline?: CanvasTextBaseline;
  maxWidth?: number;
}

export function drawText(ctx: CanvasRenderingContext2D, options: TextOptions) {
  ctx.save();
  ctx.font = options.font;
  ctx.fillStyle = options.color;
  ctx.textAlign = options.align ?? 'left';
  ctx.textBaseline = options.baseline ?? 'top';

  if (options.maxWidth) {
    // Handle basic truncation if it exceeds maxWidth (simplistic for v1)
    let text = options.text;
    let width = ctx.measureText(text).width;
    if (width > options.maxWidth) {
      while (text.length > 0 && width > options.maxWidth) {
        text = text.slice(0, -1);
        width = ctx.measureText(text + '...').width;
      }
      text = text + '...';
    }
    ctx.fillText(text, options.x, options.y);
  } else {
    ctx.fillText(options.text, options.x, options.y);
  }
  ctx.restore();
}
