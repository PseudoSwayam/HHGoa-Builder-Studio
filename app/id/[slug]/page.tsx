import React from 'react';
import { notFound } from 'next/navigation';
import { supabase } from '@/lib/supabase/server';
import { PillButton } from '@/components/ui/PillButton';
import { ShareButton } from '@/components/builder/dialogs/ShareButton';
import Link from 'next/link';

interface PageProps {
  params: { slug: string };
}

// Next.js metadata API for OG tags. The OG image itself is supplied by the
// opengraph-image.tsx file convention in this same route segment — Next.js
// wires that in automatically, so we don't (and shouldn't) set og:image here.
export async function generateMetadata({ params }: PageProps) {
  return {
    title: `${params.slug}'s Identity | Hacker House Goa`,
    description: 'Check out my Builder ID Card.',
  };
}

export default async function IdentityPage({ params }: PageProps) {
  const { slug } = params;
  
  // Resolve slug server-side via Supabase
  const { data: card, error } = await supabase
    .from('builder_cards')
    .select('*')
    .eq('slug', slug)
    .single();

  if (error || !card) {
    notFound();
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-brand-offwhite p-6 font-body">
      <div className="mx-auto max-w-2xl w-full space-y-10">
        <div className="space-y-4 text-center">
          <h1 className="font-heading text-5xl font-bold uppercase text-brand-primary">{card.builder_data?.name}</h1>
          <p className="font-mono text-xl text-brand-black/60">{card.builder_data?.role}</p>
          {card.builder_data?.github && (
            <div className="flex flex-wrap justify-center gap-3 font-mono text-sm">
              <a
                href={`https://github.com/${card.builder_data.github}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-primary underline-offset-4 hover:underline"
              >
                GitHub ↗
              </a>
            </div>
          )}
        </div>

        <div className="mx-auto max-w-md overflow-hidden rounded-xl shadow-paper-xl">
          <img src={card.image_url} alt="ID Card" className="w-full object-cover" />
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
          <ShareButton slug={slug} className="w-full sm:w-auto" />
          <Link href="/build" className="w-full sm:w-auto">
            <PillButton variant="outline" className="w-full border-brand-accent text-brand-accent hover:bg-brand-accent hover:text-white">Mint Yours</PillButton>
          </Link>
        </div>
      </div>
    </div>
  );
}
