/* eslint-disable @next/next/no-img-element */
import React from 'react';
import Link from 'next/link';
import { assetRegistry } from '@/lib/assets';

export interface GalleryCardProps {
  slug: string;
  name: string;
  role: string;
  github?: string;
  assetUrl: string;
  index?: number;
}

const seal = assetRegistry['builder.studio.seal'];

export function GalleryCard({ slug, name, role, github, assetUrl, index = 0 }: GalleryCardProps) {
  const rotation = ['rotate-[-1.2deg]', 'rotate-[0.8deg]', 'rotate-[-0.4deg]', 'rotate-[1.1deg]'][index % 4];
  const builderNumber = String(index + 1).padStart(3, '0');
  const builderName = name || 'Builder';
  const builderTag = role || 'Builder';

  return (
    <Link
      href={`/id/${slug}`}
      className={`group relative block min-w-0 border-2 border-brand-primary bg-brand-offwhite p-3 text-brand-primary shadow-paper-md transition-transform duration-200 hover:-translate-y-1 hover:rotate-0 hover:shadow-paper-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink focus-visible:ring-offset-4 focus-visible:ring-offset-brand-offwhite motion-reduce:rotate-0 ${rotation}`}
    >
      <div className="flex items-center justify-between border-b-2 border-brand-primary pb-2 font-mono text-[10px] font-bold uppercase tracking-[0.14em]">
        <span>Builder {builderNumber}</span>
        <span className="text-brand-pink">Pass</span>
      </div>

      <div className="relative mt-3 aspect-[2/3] w-full overflow-hidden border-2 border-brand-primary bg-brand-primary/10">
        <img 
          src={assetUrl} 
          alt={`${builderName}'s Builder Pass`} 
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.035]" 
          loading="lazy"
        />
        <div className="absolute inset-x-0 bottom-0 translate-y-full bg-brand-primary px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-brand-offwhite transition-transform duration-200 group-hover:translate-y-0 group-focus-visible:translate-y-0">
          View Pass
        </div>
      </div>

      <div className="mt-4 grid min-h-[138px] gap-3 border-t-2 border-brand-primary pt-3">
        <div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-brand-pink">Builder</p>
          <h3 className="mt-1 break-words font-heading text-[clamp(2.4rem,5vw,3.6rem)] font-bold uppercase leading-[0.82] text-brand-primary">
            {builderName}
          </h3>
        </div>
        <div className="grid grid-cols-[1fr_auto] items-end gap-3">
          <div className="min-w-0">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-brand-pink">
              Builder Tag
            </p>
            <p className="mt-1 break-words font-mono text-xs font-bold uppercase tracking-[0.08em] text-brand-black/70">
              {builderTag}
            </p>
            {github && (
              <p className="mt-2 break-words font-mono text-xs font-bold text-brand-black/58">@{github}</p>
            )}
          </div>
          {seal && <img src={seal.path} alt="" aria-hidden="true" className="h-12 w-12 rotate-6 opacity-70" />}
        </div>
      </div>
    </Link>
  );
}
