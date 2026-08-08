import React from 'react';
import { GalleryGrid } from '@/components/radar/GalleryGrid';
import { SectionHeader } from '@/components/ui/SectionHeader';

export const metadata = {
  title: 'Radar | Hacker House Goa',
  description: 'Community showcase of Builder ID Cards.',
};

export default function RadarPage() {
  return (
    <div className="min-h-screen bg-brand-primary p-6 font-body text-brand-white md:p-12">
      <div className="mx-auto max-w-7xl space-y-12">
        <SectionHeader eyebrow="Community" title="The Radar" />
        <GalleryGrid />
      </div>
    </div>
  );
}
