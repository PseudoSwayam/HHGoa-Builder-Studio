import fs from 'fs';
import path from 'path';
import { optimize } from 'svgo';
import sharp from 'sharp';

const sourceDir = path.resolve(__dirname, '../assets/generated assets');
const publicAssetsDir = path.resolve(__dirname, '../public/assets');
const registryPath = path.resolve(__dirname, '../lib/constants/assetRegistry.ts');
const manifestPath = path.resolve(__dirname, '../public/assets/manifest.json');

// Ensure output directories exist
fs.mkdirSync(publicAssetsDir, { recursive: true });
fs.mkdirSync(path.dirname(registryPath), { recursive: true });

// Walk directory helper
function walkDir(dir: string, callback: (filePath: string) => void) {
  if (!fs.existsSync(dir)) return;
  fs.readdirSync(dir).forEach(f => {
    const dirPath = path.join(dir, f);
    const isDirectory = fs.statSync(dirPath).isDirectory();
    isDirectory ? walkDir(dirPath, callback) : callback(dirPath);
  });
}

const assets: any = {};
const registryEntries: string[] = [];

// Determine standard name based on file name and path
function getStandardName(filePath: string): { normalizedName: string; key: string; category: string } | null {
  const ext = path.extname(filePath).toLowerCase();
  const basename = path.basename(filePath, ext).toLowerCase();
  const relativePath = path.relative(sourceDir, filePath).toLowerCase();

  // Skip JSON files or non-media files
  if (!['.svg', '.png'].includes(ext)) return null;

  let category = 'misc';
  let prefix = '';
  let keyPrefix = '';

  if (relativePath.includes('brand')) {
    category = 'brand';
    prefix = 'brand';
    keyPrefix = 'brand';
  } else if (relativePath.includes('identity')) {
    category = 'identity';
    prefix = 'identity';
    keyPrefix = 'identity';
  } else if (relativePath.includes('social')) {
    category = 'social';
    prefix = 'social';
    keyPrefix = 'social';
  } else if (relativePath.includes('tropical kit') || relativePath.includes('scenes')) {
    category = 'illustrations';
    prefix = 'illo';
    keyPrefix = 'illo';
  } else if (relativePath.includes('frame')) {
    category = 'frames';
    prefix = 'frame';
    keyPrefix = 'frame';
  } else {
    category = 'icons';
    prefix = 'icon';
    keyPrefix = 'icon';
  }

  // Cleanup basename
  let cleanName = basename
    .replace(/^builder-studio-/, '')
    .replace(/^brand-plate-/, 'plate-')
    .replace(/^logo-/, '')
    .replace(/ /g, '-');
  
  if (cleanName.startsWith('icon-')) cleanName = cleanName.replace(/^icon-/, '');
  if (cleanName.startsWith('illo-')) cleanName = cleanName.replace(/^illo-/, '');

  const normalizedName = `${prefix}-${cleanName}${ext}`;
  const key = `${keyPrefix}.${cleanName.replace(/-/g, '.')}`;

  return { normalizedName, key, category };
}

async function processAssets() {
  const files: string[] = [];
  walkDir(sourceDir, (f) => files.push(f));

  console.log(`Found ${files.length} files in generated assets.`);

  for (const file of files) {
    const mapping = getStandardName(file);
    if (!mapping) continue;

    const { normalizedName, key, category } = mapping;
    const destDir = path.join(publicAssetsDir, category);
    fs.mkdirSync(destDir, { recursive: true });
    
    const destPath = path.join(destDir, normalizedName);
    const ext = path.extname(file).toLowerCase();

    let width, height;

    try {
      if (ext === '.svg') {
        const svgContent = fs.readFileSync(file, 'utf-8');
        const optimized = optimize(svgContent, {
          path: file,
          multipass: true,
          plugins: [
            {
              name: 'preset-default',
              params: {
                overrides: {
                  removeViewBox: false,
                },
              },
            } as any, // Bypass strict typings for SVGO plugin
          ],
        });
        fs.writeFileSync(destPath, optimized.data);
        // Estimate size if viewBox exists
        const viewBoxMatch = optimized.data.match(/viewBox="0 0 (\d+\.?\d*) (\d+\.?\d*)"/);
        width = viewBoxMatch ? parseFloat(viewBoxMatch[1] ?? '100') : 100;
        height = viewBoxMatch ? parseFloat(viewBoxMatch[2] ?? '100') : 100;
      } else if (ext === '.png') {
        const metadata = await sharp(file).metadata();
        width = metadata.width;
        height = metadata.height;
        await sharp(file)
          .png({ quality: 90, compressionLevel: 9 })
          .toFile(destPath);
      }

      const publicPath = `/assets/${category}/${normalizedName}`;
      
      assets[key] = {
        path: publicPath,
        kind: ext.replace('.', ''),
        category,
        width,
        height,
      };

      registryEntries.push(`  '${key}': {
    path: '${publicPath}',
    kind: '${ext.replace('.', '')}',
    category: '${category}',
    width: ${width || 0},
    height: ${height || 0},
  },`);
      
      console.log(`✅ Processed: ${file} -> ${publicPath}`);
    } catch (e) {
      console.error(`❌ Failed to process ${file}:`, e);
    }
  }

  // Generate Manifest
  fs.writeFileSync(manifestPath, JSON.stringify(assets, null, 2));

  // Generate Registry
  const registryContent = `// Automatically generated by scripts/process-assets.ts
// Do not edit manually

export type AssetEntry = {
  path: string;
  kind: 'svg' | 'png';
  category: string;
  width?: number;
  height?: number;
  usage?: string[];
};

export const assetRegistry = {
${registryEntries.join('\n')}
} as const satisfies Record<string, AssetEntry>;

export type AssetKey = keyof typeof assetRegistry;
`;

  fs.writeFileSync(registryPath, registryContent);
  console.log(`\n🎉 Asset processing complete. Created registry and manifest.`);
}

processAssets();
