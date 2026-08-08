import { drawFrame } from './engine';
import { FrameConfig } from './layers';

const EXPORT_RETRY_DELAY_MS = 150;

async function exportOnce(config: FrameConfig, width: number, height: number, scale: number): Promise<Blob> {
  // Use OffscreenCanvas if available (modern browsers, web workers)
  // Fallback to standard canvas in older browsers or environments that don't support OffscreenCanvas
  const pixelWidth = Math.round(width * scale);
  const pixelHeight = Math.round(height * scale);
  let canvas: HTMLCanvasElement | OffscreenCanvas;

  if (typeof OffscreenCanvas !== 'undefined') {
    canvas = new OffscreenCanvas(pixelWidth, pixelHeight);
  } else {
    canvas = document.createElement('canvas');
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  }

  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
  if (!ctx) throw new Error('Could not get 2d context for export');

  // drawFrame's coordinates are all authored in the logical width x height
  // space (e.g. 1080x1080) — scaling the context here gives a higher-resolution
  // export without touching a single coordinate in engine.ts/safeArea.ts.
  if (scale !== 1) ctx.scale(scale, scale);

  await drawFrame(ctx, config, width, height);

  if (canvas instanceof OffscreenCanvas) {
    return canvas.convertToBlob({ type: 'image/jpeg', quality: 0.92 });
  } else {
    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Canvas toBlob failed'));
      }, 'image/jpeg', 0.92);
    });
  }
}

export async function exportCanvasToBlob(
  config: FrameConfig,
  width: number = 1080,
  height: number = 1080,
  scale: number = 1
): Promise<Blob> {
  try {
    return await exportOnce(config, width, height, scale);
  } catch (err) {
    // A transient image-decode failure (e.g. a slow blob URL) is worth one
    // retry before surfacing an error to the user — most real export failures
    // aren't retryable, but the ones that are tend to succeed on attempt two.
    console.warn('Canvas export failed, retrying once', err);
    await new Promise((resolve) => setTimeout(resolve, EXPORT_RETRY_DELAY_MS));
    return exportOnce(config, width, height, scale);
  }
}

export async function exportCanvasToDataURL(
  config: FrameConfig,
  width: number = 1080,
  height: number = 1080,
  scale: number = 1
): Promise<string> {
  const blob = await exportCanvasToBlob(config, width, height, scale);
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}
