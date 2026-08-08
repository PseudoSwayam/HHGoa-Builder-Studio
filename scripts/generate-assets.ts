import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import sizeOf from 'image-size';

const ASSETS_DIR = path.join(process.cwd(), 'public', 'assets');
const OUTPUT_FILE = path.join(process.cwd(), 'lib', 'assets', 'assetRegistry.ts');

interface RawAsset {
  id: string;
  name: string;
  category: string;
  path: string;
  relativePath: string;
  width: number;
  height: number;
  fileType: string;
  dominantExtension: string;
  fileSizeBytes: number;
  hash: string;
  aspectRatio: number;
  orientation: string;
  isBuilderAsset: boolean;
  isLandingAsset: boolean;
  isSocialAsset: boolean;
  isCommunityAsset: boolean;
  isMarketingAsset: boolean;
  intendedPages: string[];
  tags: string[];
  recommendedRenderSize: string;
  preloadPriority: string;
  cacheStrategy: string;
  supportsLazyLoading: boolean;
  responsiveCandidate: boolean;
  preloadCandidate: boolean;
  retinaRecommended: boolean;
}

function walkDir(dir: string, fileList: string[] = []): string[] {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const filePath = path.join(dir, file);
    if (fs.statSync(filePath).isDirectory()) {
      walkDir(filePath, fileList);
    } else {
      // Ignore hidden files and irrelevant files
      if (!file.startsWith('.') && file !== 'README.md') {
        fileList.push(filePath);
      }
    }
  }
  return fileList;
}

function generateHash(filePath: string): string {
  const fileBuffer = fs.readFileSync(filePath);
  const hashSum = crypto.createHash('sha256');
  hashSum.update(fileBuffer);
  return hashSum.digest('hex');
}

function checkSvgSyntax(filePath: string): boolean {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    return content.includes('<svg') && content.includes('</svg>');
  } catch {
    return false;
  }
}

function determineCategory(relativePath: string): string {
  const parts = relativePath.split(/[\\/]/);
  const rawCat = parts[0] || 'misc';
  
  if (rawCat === 'brand') return 'logos';
  if (rawCat === 'identity') return 'builder';
  
  return rawCat;
}

function extractTags(filename: string, category: string): string[] {
  const basename = path.parse(filename).name;
  const parts = basename.split(/[-_.]/);
  return Array.from(new Set([...parts, category])).filter(t => t.length > 2);
}

export function generateAssets() {
  console.log('Scanning assets directory...');
  if (!fs.existsSync(ASSETS_DIR)) {
    console.error('Assets directory not found:', ASSETS_DIR);
    process.exit(1);
  }

  const allFiles = walkDir(ASSETS_DIR);
  const registry: Record<string, RawAsset> = {};

  let duplicateHashes = 0;
  const hashCache: Record<string, string> = {};

  for (const filePath of allFiles) {
    const stat = fs.statSync(filePath);
    if (stat.size === 0) {
      console.warn(`[WARN] Empty file detected: ${filePath}`);
      continue;
    }

    const relativeToPublic = path.relative(path.join(process.cwd(), 'public'), filePath).replace(/\\/g, '/');
    const relativeToAssets = path.relative(ASSETS_DIR, filePath).replace(/\\/g, '/');
    
    const ext = path.extname(filePath).toLowerCase().substring(1);
    const validExts = ['svg', 'png', 'jpg', 'jpeg', 'webp', 'gif'];
    if (!validExts.includes(ext)) {
      console.warn(`[WARN] Skipping non-image file: ${filePath}`);
      continue;
    }

    const hash = generateHash(filePath);
    if (hashCache[hash]) {
      console.warn(`[WARN] Duplicate hash detected: ${filePath} is identical to ${hashCache[hash]}`);
      duplicateHashes++;
    }
    hashCache[hash] = relativeToPublic;

    if (ext === 'svg' && !checkSvgSyntax(filePath)) {
      console.warn(`[WARN] Invalid SVG syntax: ${filePath}`);
    }

    let width = 0;
    let height = 0;
    try {
      const dims = sizeOf(fs.readFileSync(filePath));
      width = dims.width || 0;
      height = dims.height || 0;
    } catch (e) {
      if (ext === 'svg') {
        const content = fs.readFileSync(filePath, 'utf8');
        const widthMatch = content.match(/width="([\d.]+)"/);
        const heightMatch = content.match(/height="([\d.]+)"/);
        const viewBoxMatch = content.match(/viewBox="[\d.]+\s+[\d.]+\s+([\d.]+)\s+([\d.]+)"/);
        
        if (widthMatch && heightMatch) {
          width = parseFloat(widthMatch[1] as string);
          height = parseFloat(heightMatch[1] as string);
        } else if (viewBoxMatch) {
          width = parseFloat(viewBoxMatch[1] as string);
          height = parseFloat(viewBoxMatch[2] as string);
        }
      }
      if (width === 0 || height === 0) {
        console.warn(`[WARN] Could not parse dimensions for ${filePath}`);
      }
    }

    const category = determineCategory(relativeToAssets);
    const basename = path.parse(filePath).name;
    const id = basename.replace(/[-_]/g, '.');

    // If ID already exists in registry, append hash suffix
    let finalId = id;
    if (registry[finalId]) {
      console.warn(`[WARN] Duplicate ID detected for ${finalId}. Appending hash.`);
      finalId = `${id}.${hash.substring(0, 6)}`;
    }

    const aspectRatio = height > 0 ? width / height : 1;
    let orientation = 'square';
    if (aspectRatio > 1.1) orientation = 'landscape';
    else if (aspectRatio < 0.9) orientation = 'portrait';

    const isSocial = category === 'social' || relativeToAssets.includes('social');
    const isBuilder = category === 'builder' || category === 'identity' || category === 'frames' || relativeToAssets.includes('builder');
    const isLanding = category === 'landing' || relativeToAssets.includes('landing') || (category === 'backgrounds' && basename.includes('landing'));
    const isCommunity = category === 'community' || relativeToAssets.includes('community') || basename.includes('community');
    const isMarketing = category === 'marketing' || relativeToAssets.includes('marketing');

    const tags = extractTags(basename, category);
    
    // Optimization hints
    const supportsLazyLoading = ext !== 'svg' && width > 100;
    const responsiveCandidate = ext !== 'svg' && width > 500;
    const preloadCandidate = isLanding && width > 800;
    const retinaRecommended = ext === 'png' || ext === 'jpg';

    registry[finalId] = {
      id: finalId,
      name: basename,
      category,
      path: `/${relativeToPublic}`,
      relativePath: relativeToPublic,
      width,
      height,
      fileType: ext,
      dominantExtension: ext,
      fileSizeBytes: stat.size,
      hash,
      aspectRatio,
      orientation,
      isBuilderAsset: isBuilder,
      isLandingAsset: isLanding,
      isSocialAsset: isSocial,
      isCommunityAsset: isCommunity,
      isMarketingAsset: isMarketing,
      intendedPages: [
        isLanding ? 'landing' : '', 
        isBuilder ? 'builder' : '', 
        isSocial ? 'social' : '',
        isCommunity ? 'community' : '',
        isMarketing ? 'marketing' : ''
      ].filter(Boolean),
      tags,
      recommendedRenderSize: `${Math.round(width * 0.5)}x${Math.round(height * 0.5)}`,
      preloadPriority: preloadCandidate ? 'high' : 'low',
      cacheStrategy: 'immutable',
      supportsLazyLoading,
      responsiveCandidate,
      preloadCandidate,
      retinaRecommended
    };
  }

  // Generate the file
  const outDir = path.dirname(OUTPUT_FILE);
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  const outputContent = `// Automatically generated by scripts/generate-assets.ts
// Do not edit manually. Run \`pnpm run generate-assets\` to update.

import { AssetRegistry } from './assetTypes';

export const assetRegistry: AssetRegistry = ${JSON.stringify(registry, null, 2)} as const;

export type AssetKey = keyof typeof assetRegistry;
`;

  fs.writeFileSync(OUTPUT_FILE, outputContent);
  console.log(`Generated registry with ${Object.keys(registry).length} assets.`);
  if (duplicateHashes > 0) {
    console.log(`Note: ${duplicateHashes} exact duplicate files were found.`);
  }
}

generateAssets();
