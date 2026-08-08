import React from 'react';
import Link from 'next/link';

export interface GalleryCardProps {
  slug: string;
  name: string;
  role: string;
  github?: string;
  assetUrl: string;
}

export function GalleryCard({ slug, name, role, github, assetUrl }: GalleryCardProps) {
  return (
    <Link href={`/id/${slug}`} className="group block overflow-hidden rounded-xl bg-brand-offwhite shadow-paper-md transition-all hover:-translate-y-1 hover:shadow-paper-lg">
      <div className="aspect-square w-full overflow-hidden bg-brand-primary/10">
        <img 
          src={assetUrl} 
          alt={`${name}'s ID Card`} 
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" 
          loading="lazy"
        />
      </div>
      <div className="p-4">
        <h3 className="font-heading text-lg font-bold uppercase text-brand-black">{name}</h3>
        <p className="text-sm font-bold text-brand-primary">{role}</p>
        {github && (
          <div className="mt-2 flex items-center justify-between text-xs text-brand-black/60">
            <span className="font-mono">@{github}</span>
          </div>
        )}
      </div>
    </Link>
  );
}
