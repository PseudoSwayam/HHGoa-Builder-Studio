import { assetRegistry, AssetKey } from './assetRegistry';
import { AssetMetadata, AssetCategory } from './assetTypes';

/**
 * Get a single asset by its strict key
 */
export function getAsset(id: AssetKey): AssetMetadata | undefined {
  return assetRegistry[id];
}

/**
 * Get all assets in the registry
 */
export function getAllAssets(): AssetMetadata[] {
  return Object.values(assetRegistry);
}

/**
 * Filter assets by category
 */
export function getAssetsByCategory(category: AssetCategory): AssetMetadata[] {
  return getAllAssets().filter(asset => asset.category === category);
}

/**
 * Get all assets meant for the builder flow
 */
export function getBuilderAssets(): AssetMetadata[] {
  return getAllAssets().filter(asset => asset.isBuilderAsset);
}

/**
 * Get all assets meant for the landing page
 */
export function getLandingAssets(): AssetMetadata[] {
  return getAllAssets().filter(asset => asset.isLandingAsset);
}

/**
 * Get all social sharing assets
 */
export function getSocialAssets(): AssetMetadata[] {
  return getAllAssets().filter(asset => asset.isSocialAsset);
}

/**
 * Get all assets meant for the community page
 */
export function getCommunityAssets(): AssetMetadata[] {
  return getAllAssets().filter(asset => asset.isCommunityAsset);
}

/**
 * Find an asset by partial name or tag (useful for search)
 */
export function findAsset(query: string): AssetMetadata[] {
  const q = query.toLowerCase();
  return getAllAssets().filter(asset => 
    asset.name.toLowerCase().includes(q) || 
    asset.tags.some(tag => tag.toLowerCase().includes(q))
  );
}

/**
 * Get assets that should be preloaded (priority high)
 */
export function getPreloadAssets(): AssetMetadata[] {
  return getAllAssets().filter(asset => asset.preloadPriority === 'high');
}
