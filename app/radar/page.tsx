import React from 'react';
import { GalleryGrid } from '@/components/radar/GalleryGrid';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { assetRegistry } from '@/lib/assets';

export const metadata = {
  title: 'Radar | Hacker House Goa',
  description: 'Community showcase of Builder ID Cards.',
};

const communityBg = assetRegistry['community.page'];

export default function RadarPage() {
  return (
    <div className="flex min-h-screen flex-col bg-brand-primary">
      <Header />
      <main 
        className="flex-1 p-6 font-body text-brand-white md:p-12 lg:py-24"
        style={communityBg ? { backgroundImage: `url('${communityBg.path}')`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined}
      >
        <div className="mx-auto max-w-7xl space-y-12">
          <SectionHeader eyebrow="Community" title="The Radar" />
          <GalleryGrid />
        </div>
      </main>
      <Footer />
    </div>
  );
}
