import fs from 'fs';
import path from 'path';

const REGISTRY_PATH = path.join(process.cwd(), 'lib', 'assets', 'assetRegistry.ts');
const REPORT_PATH = path.join(process.cwd(), 'ASSET_REPORT.md');
const SRC_DIR = process.cwd();

// Quick naive grep implementation in node to find usages
function findUsages(id: string): number {
  let count = 0;
  function search(dir: string) {
    const files = fs.readdirSync(dir);
    for (const f of files) {
      if (f.startsWith('.') || f === 'node_modules' || f === 'public' || f === 'scripts') continue;
      const p = path.join(dir, f);
      if (fs.statSync(p).isDirectory()) {
        search(p);
      } else {
        if (p.endsWith('.ts') || p.endsWith('.tsx') || p.endsWith('.md')) {
          if (p === REGISTRY_PATH) continue; // ignore registry itself
          const content = fs.readFileSync(p, 'utf8');
          if (content.includes(id)) {
            count++;
          }
        }
      }
    }
  }
  search(SRC_DIR);
  return count;
}

async function validateAssets() {
  console.log('Validating assets...');
  
  if (!fs.existsSync(REGISTRY_PATH)) {
    console.error('❌ Registry not found! Run generate-assets first.');
    process.exit(1);
  }

  const fileContent = fs.readFileSync(REGISTRY_PATH, 'utf8');
  const jsonMatch = fileContent.match(/export const assetRegistry:\s*AssetRegistry\s*=\s*({[\s\S]*?})\s*as const;/);
  if (!jsonMatch) {
    console.error('❌ Could not parse assetRegistry JSON.');
    process.exit(1);
  }

  let registry: Record<string, any>;
  try {
    registry = eval('(' + jsonMatch[1] + ')');
  } catch (e) {
    console.error('❌ Invalid JSON in assetRegistry.');
    process.exit(1);
  }

  const ids = Object.keys(registry);
  let failures = 0;
  let warnings = 0;

  let totalSize = 0;
  const categories: Record<string, number> = {};
  const extensions: Record<string, number> = {};
  const oversized: string[] = [];
  const unused: string[] = [];

  console.log(`Checking ${ids.length} assets...`);

  for (const id of ids) {
    const asset = registry[id];
    
    // 1. Missing files
    const fullPath = path.join(process.cwd(), 'public', asset.relativePath);
    if (!fs.existsSync(fullPath)) {
      console.error(`❌ Broken reference: ${id} points to non-existent file ${fullPath}`);
      failures++;
    }

    // 2. Invalid metadata
    if (!asset.name || !asset.category || !asset.fileType) {
      console.error(`❌ Invalid metadata for ${id}`);
      failures++;
    }

    // Stats
    totalSize += asset.fileSizeBytes;
    categories[asset.category] = (categories[asset.category] || 0) + 1;
    extensions[asset.fileType] = (extensions[asset.fileType] || 0) + 1;

    // Warnings
    if (asset.fileSizeBytes > 500 * 1024) {
      console.warn(`⚠️ Oversized asset: ${id} (${(asset.fileSizeBytes / 1024).toFixed(1)} KB)`);
      oversized.push(id);
      warnings++;
    }

    // Check usage
    const usageCount = findUsages(id);
    if (usageCount === 0) {
      console.warn(`⚠️ Unused asset detected: ${id}`);
      unused.push(id);
      warnings++;
    }
  }

  // Generate Report
  const report = `# Asset Library Report
Generated at: ${new Date().toISOString()}

## Summary
- **Total Assets**: ${ids.length}
- **Total Storage Size**: ${(totalSize / 1024 / 1024).toFixed(2)} MB
- **Validation Failures**: ${failures}
- **Validation Warnings**: ${warnings}

## Category Distribution
${Object.entries(categories).map(([cat, count]) => `- ${cat}: ${count}`).join('\n')}

## Extension Statistics
${Object.entries(extensions).map(([ext, count]) => `- .${ext}: ${count}`).join('\n')}

## Optimization Opportunities
**Oversized Assets (> 500KB)**:
${oversized.length > 0 ? oversized.map(id => `- ${id}`).join('\n') : '- None! 🎉'}

**Unused Assets** (Candidates for removal):
${unused.length > 0 ? unused.map(id => `- ${id}`).join('\n') : '- None! 🎉'}

## Build Status
${failures > 0 ? '❌ FAILED' : '✅ PASSED'}
`;

  fs.writeFileSync(REPORT_PATH, report);
  console.log(`\nReport generated at ${REPORT_PATH}`);

  if (failures > 0) {
    console.error(`\nValidation failed with ${failures} errors and ${warnings} warnings.`);
    process.exit(1);
  } else {
    console.log(`\n✅ Validation passed with ${warnings} warnings.`);
  }
}

validateAssets();
