import { Readable } from 'stream';
import sharp from 'sharp';
import { cloudinary } from './server';

const FOLDER = 'builder-cards';
const MAX_UPLOAD_RETRIES = 2;
const RETRY_DELAY_MS = 400;

function dataUrlToBuffer(dataUrl: string): Buffer {
  const base64 = dataUrl.split(',')[1] ?? '';
  return Buffer.from(base64, 'base64');
}

/** Lossless re-encode — a card with a crisp text layer shouldn't pay a JPEG-style quality tax. */
async function optimizePng(buffer: Buffer): Promise<Buffer> {
  return sharp(buffer).png({ compressionLevel: 9 }).toBuffer();
}

function uploadBuffer(buffer: Buffer, publicId: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: FOLDER, public_id: publicId, overwrite: true },
      (error, result) => {
        if (error || !result) reject(error ?? new Error('Cloudinary upload returned no result'));
        else resolve(result.secure_url);
      }
    );
    Readable.from(buffer).pipe(stream);
  });
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Optimizes and uploads a Builder Card PNG, retrying transient failures with
 * backoff. `publicId` should be the card's slug — same key convention the
 * Supabase row already uses.
 */
export async function uploadBuilderCard(pngDataUrl: string, publicId: string): Promise<string> {
  const buffer = await optimizePng(dataUrlToBuffer(pngDataUrl));

  let lastError: unknown;
  for (let attempt = 0; attempt <= MAX_UPLOAD_RETRIES; attempt++) {
    try {
      return await uploadBuffer(buffer, publicId);
    } catch (err) {
      lastError = err;
      if (attempt < MAX_UPLOAD_RETRIES) {
        await wait(RETRY_DELAY_MS * (attempt + 1));
      }
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Cloudinary upload failed');
}

/** Best-effort cleanup — used to roll back an orphaned upload if the Supabase write it belongs to fails. */
export async function deleteBuilderCard(publicId: string): Promise<void> {
  try {
    await cloudinary.uploader.destroy(`${FOLDER}/${publicId}`);
  } catch (err) {
    console.warn('Failed to delete orphaned Cloudinary asset', publicId, err);
  }
}
