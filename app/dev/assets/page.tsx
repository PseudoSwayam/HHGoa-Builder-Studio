'use client';

import React from 'react';
import { assetRegistry } from '@/lib/assets';

export default function DevAssetsPage() {
  const assets = Object.values(assetRegistry);
  
  // (Optional: Implement categories filter here)

  return (
    <div className="min-h-screen bg-brand-offwhite p-8 font-body">
      <div className="mx-auto max-w-7xl space-y-8">
        <header className="space-y-2">
          <h1 className="font-heading text-4xl font-bold uppercase text-brand-primary">Asset Explorer</h1>
          <p className="text-brand-black/60">Registry generated from {assets.length} assets.</p>
        </header>

        {/* Simplified for brevity - normally would have interactive filters and search here */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {assets.map(asset => (
            <div key={asset.id} className="rounded-xl border border-brand-primary/10 bg-white p-4 shadow-paper-sm transition-shadow hover:shadow-paper-md">
              <div className="aspect-square flex items-center justify-center rounded-lg bg-black/5 overflow-hidden p-4">
                {asset.fileType === 'svg' || asset.fileType === 'png' ? (
                  <img src={asset.path} alt={asset.name} className="max-h-full max-w-full object-contain" />
                ) : (
                  <span className="text-xs text-black/40">No preview</span>
                )}
              </div>
              <div className="mt-4 space-y-2">
                <h3 className="font-mono text-sm font-bold text-brand-black truncate" title={asset.id}>{asset.id}</h3>
                <div className="flex gap-2">
                  <span className="inline-block rounded-full bg-brand-primary/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand-primary">
                    {asset.category}
                  </span>
                  <span className="inline-block rounded-full bg-black/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-black/60">
                    {asset.fileType}
                  </span>
                </div>
                <div className="text-[10px] text-black/40 font-mono">
                  {asset.width}x{asset.height} • {(asset.fileSizeBytes / 1024).toFixed(1)} KB
                </div>
                <div className="pt-2">
                  <button 
                    onClick={() => navigator.clipboard.writeText(asset.id)}
                    className="w-full rounded bg-brand-primary/5 py-1 text-xs font-bold text-brand-primary hover:bg-brand-primary/10 transition-colors"
                  >
                    Copy Key
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
