export type AssetCategory = 
  | 'logos'
  | 'icons'
  | 'frames'
  | 'borders'
  | 'illustrations'
  | 'backgrounds'
  | 'decorations'
  | 'patterns'
  | 'textures'
  | 'builder'
  | 'landing'
  | 'community'
  | 'social'
  | 'marketing'
  | 'utilities'
  | 'misc';

export type AssetOrientation = 'square' | 'landscape' | 'portrait';

export interface AssetMetadata {
  id: string;
  name: string;
  category: AssetCategory;
  path: string; // Absolute path from root (e.g., /assets/...)
  relativePath: string; // Path relative to public directory
  width: number;
  height: number;
  fileType: 'svg' | 'png' | 'jpg' | 'webp' | 'unknown';
  dominantExtension: string;
  fileSizeBytes: number;
  hash: string;
  aspectRatio: number;
  orientation: AssetOrientation;
  
  // Usage flags
  isBuilderAsset: boolean;
  isLandingAsset: boolean;
  isSocialAsset: boolean;
  isCommunityAsset: boolean;
  isMarketingAsset: boolean;
  intendedPages: string[];
  tags: string[];

  // Optimization & Rendering
  recommendedRenderSize: string;
  preloadPriority: 'high' | 'low' | 'none';
  cacheStrategy: 'immutable' | 'revalidate' | 'none';
  supportsLazyLoading: boolean;
  responsiveCandidate: boolean;
  preloadCandidate: boolean;
  retinaRecommended: boolean;
}

export type AssetRegistry = Record<string, AssetMetadata>;
