/**
 * Mobile-camera JPEGs carry an EXIF orientation tag that canvas drawImage()
 * does not reliably auto-correct across browsers. This reads that tag
 * directly (a small manual parse of the JPEG APP1/EXIF segment — no
 * dependency needed) and, if it's anything but the default, bakes the
 * rotation/flip into a fresh image once at upload time so every downstream
 * consumer (crop stage, canvas engine) sees an already-correct photo.
 */
export async function correctImageOrientation(file: File): Promise<Blob> {
  const orientation = await readExifOrientation(file).catch(() => null);
  if (!orientation || orientation === 1) return file;

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImage(objectUrl);
    const { width, height } = img;
    const swapDimensions = orientation >= 5;

    const canvas = document.createElement('canvas');
    canvas.width = swapDimensions ? height : width;
    canvas.height = swapDimensions ? width : height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;

    applyOrientationTransform(ctx, orientation, width, height);
    ctx.drawImage(img, 0, 0);

    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('canvas.toBlob failed'))),
        file.type || 'image/jpeg',
        0.95
      );
    });
  } catch {
    return file; // best-effort: fall back to the original file rather than blocking the upload
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load image: ${url}`));
    img.src = url;
  });
}

async function readExifOrientation(file: File): Promise<number | null> {
  if (file.type !== 'image/jpeg') return null; // EXIF orientation is a JPEG/TIFF concern
  const buffer = await file.slice(0, 128 * 1024).arrayBuffer(); // the tag always lives near the start
  const view = new DataView(buffer);
  if (view.byteLength < 4 || view.getUint16(0) !== 0xffd8) return null; // not a JPEG (SOI marker)

  let offset = 2;
  while (offset + 4 <= view.byteLength) {
    const marker = view.getUint16(offset);
    if ((marker & 0xff00) !== 0xff00) break;
    const segmentLength = view.getUint16(offset + 2);
    if (marker === 0xffe1) return parseExifOrientation(view, offset + 4);
    offset += 2 + segmentLength;
  }
  return null;
}

function parseExifOrientation(view: DataView, exifStart: number): number | null {
  if (exifStart + 10 > view.byteLength) return null;
  if (view.getUint32(exifStart) !== 0x45786966) return null; // "Exif"

  const tiffStart = exifStart + 6;
  const littleEndian = view.getUint16(tiffStart) === 0x4949;
  const firstIfdOffset = view.getUint32(tiffStart + 4, littleEndian);
  const ifdStart = tiffStart + firstIfdOffset;
  if (ifdStart + 2 > view.byteLength) return null;

  const entryCount = view.getUint16(ifdStart, littleEndian);
  for (let i = 0; i < entryCount; i++) {
    const entryOffset = ifdStart + 2 + i * 12;
    if (entryOffset + 10 > view.byteLength) break;
    const tag = view.getUint16(entryOffset, littleEndian);
    if (tag === 0x0112) {
      return view.getUint16(entryOffset + 8, littleEndian);
    }
  }
  return null;
}

function applyOrientationTransform(ctx: CanvasRenderingContext2D, orientation: number, width: number, height: number) {
  switch (orientation) {
    case 2:
      ctx.transform(-1, 0, 0, 1, width, 0);
      break;
    case 3:
      ctx.transform(-1, 0, 0, -1, width, height);
      break;
    case 4:
      ctx.transform(1, 0, 0, -1, 0, height);
      break;
    case 5:
      ctx.transform(0, 1, 1, 0, 0, 0);
      break;
    case 6:
      ctx.transform(0, 1, -1, 0, height, 0);
      break;
    case 7:
      ctx.transform(0, -1, -1, 0, height, width);
      break;
    case 8:
      ctx.transform(0, -1, 1, 0, 0, width);
      break;
    default:
      break;
  }
}
