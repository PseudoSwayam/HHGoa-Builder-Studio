import { assetRegistry } from '@/lib/assets';
import { centeredCoverFit, type ImageSize } from '@/lib/hooks/cropMath';
import { ID_CARD_SAFE_AREA, SVG_CARD_HEIGHT, SVG_CARD_WIDTH } from './safeArea';
import type { RenderExtras, UserState } from './index';

const BUILDER_PASS_PATH = assetRegistry['builderpass']?.path ?? '/assets/builder/builderpass.svg';
const PHOTO_PLACEHOLDER_RE = /(<g id="PHOTO_PLACEHOLDER"[\s\S]*?<\/g>)/;

let templatePromise: Promise<string> | null = null;
const imageInfoCache = new Map<string, Promise<{ dataUrl: string; size: ImageSize }>>();

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function fitFontSize(text: string, baseSize: number, softLimit: number, minSize: number): number {
  if (text.length <= softLimit) return baseSize;
  return Math.max(minSize, Math.round(baseSize * (softLimit / text.length)));
}

async function svgTemplate(): Promise<string> {
  if (!templatePromise) {
    templatePromise = fetch(BUILDER_PASS_PATH).then((response) => {
      if (!response.ok) throw new Error('Failed to load Builder Pass template.');
      return response.text();
    });
  }
  return templatePromise;
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

function loadImageSize(dataUrl: string): Promise<ImageSize> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve({ w: image.naturalWidth, h: image.naturalHeight });
    image.onerror = () => reject(new Error('Failed to load Builder Pass photo.'));
    image.src = dataUrl;
  });
}

async function getImageInfo(url: string): Promise<{ dataUrl: string; size: ImageSize }> {
  const cached = imageInfoCache.get(url);
  if (cached) return cached;

  const promise = (async () => {
    const dataUrl = url.startsWith('data:') ? url : await blobToDataUrl(await (await fetch(url)).blob());
    const size = await loadImageSize(dataUrl);
    return { dataUrl, size };
  })();

  imageInfoCache.set(url, promise);
  return promise;
}

function replaceText(svg: string, id: string, value: string, fontSize: number): string {
  const pattern = new RegExp(`(<text\\b(?=[^>]*id="${id}")[^>]*)(>)([\\s\\S]*?)(</text>)`);
  return svg.replace(pattern, (_match, open: string, closeOpen: string, _content: string, close: string) => {
    const fittedOpen = open.replace(/font-size="[^"]*"/, `font-size="${fontSize}"`);
    return `${fittedOpen}${closeOpen}${escapeXml(value)}${close}`;
  });
}

function injectSvgDefinition(svg: string): string {
  const cx = ID_CARD_SAFE_AREA.x + ID_CARD_SAFE_AREA.width / 2;
  const cy = ID_CARD_SAFE_AREA.y + ID_CARD_SAFE_AREA.height / 2;
  const radius = Math.min(ID_CARD_SAFE_AREA.width, ID_CARD_SAFE_AREA.height) / 2;
  const clip = `<clipPath id="builder-pass-photo-clip"><circle cx="${cx}" cy="${cy}" r="${radius}"/></clipPath>`;
  return svg.replace('</defs>', `${clip}</defs>`);
}

async function photoMarkup(userState: UserState): Promise<string> {
  if (!userState.photoUrl) return '';

  const { dataUrl, size } = await getImageInfo(userState.photoUrl);
  const fallback = centeredCoverFit(size, ID_CARD_SAFE_AREA);
  const offsetX = userState.cropX ?? fallback.offsetX;
  const offsetY = userState.cropY ?? fallback.offsetY;
  const scale = userState.cropScale ?? fallback.scale;

  return `<g id="USER_PHOTO" clip-path="url(#builder-pass-photo-clip)"><image href="${dataUrl}" x="${offsetX}" y="${offsetY}" width="${size.w * scale}" height="${size.h * scale}" preserveAspectRatio="none"/></g>`;
}

function qrMarkup(extras?: RenderExtras): string {
  if (!extras?.qrDataUrl) return '';
  return `<rect x="811" y="1314" width="166" height="166" fill="#FFFBE8"/><image href="${extras.qrDataUrl}" x="811" y="1314" width="166" height="166" preserveAspectRatio="none"/>`;
}

function injectPhoto(svg: string, markup: string): string {
  if (!markup) return svg;
  return svg.replace(PHOTO_PLACEHOLDER_RE, `$1${markup}`);
}

function injectQr(svg: string, markup: string): string {
  if (!markup) return svg;
  return svg.replace('<g id="qr-ticks"', `${markup}<g id="qr-ticks"`);
}

export async function buildBuilderPassSvg(userState: UserState, extras?: RenderExtras): Promise<string> {
  const name = userState.name || 'YOUR NAME';
  const role = userState.role || 'BUILDER TAG';
  const github = userState.github || 'GITHUB';

  let svg = await svgTemplate();
  svg = injectSvgDefinition(svg);
  svg = svg.replace('<svg ', `<svg data-builder-pass="canonical" `);
  svg = injectPhoto(svg, await photoMarkup(userState));
  svg = injectQr(svg, qrMarkup(extras));
  svg = replaceText(svg, 'NAME_PLACEHOLDER', name, fitFontSize(name, 84, 18, 52));
  svg = replaceText(svg, 'BUILDER_TAG_PLACEHOLDER', role, fitFontSize(role, 29, 22, 20));
  svg = replaceText(svg, 'GITHUB_PLACEHOLDER', github, fitFontSize(github, 40, 16, 26));
  return svg;
}

function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function loadSvgImage(svg: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Failed to render Builder Pass SVG.'));
    image.src = svgToDataUrl(svg);
  });
}

export async function renderBuilderPassSvgToDataUrl(
  userState: UserState,
  scale = 1,
  extras?: RenderExtras
): Promise<string> {
  const svg = await buildBuilderPassSvg(userState, extras);
  const image = await loadSvgImage(svg);
  const canvas = document.createElement('canvas');
  canvas.width = SVG_CARD_WIDTH * scale;
  canvas.height = SVG_CARD_HEIGHT * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not create Builder Pass export canvas.');
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/png');
}

export async function createBuilderPassSvgElement(
  userState: UserState,
  extras?: RenderExtras
): Promise<SVGSVGElement> {
  const svg = await buildBuilderPassSvg(userState, extras);
  return new DOMParser().parseFromString(svg, 'image/svg+xml').documentElement as unknown as SVGSVGElement;
}

export { BUILDER_PASS_PATH };
