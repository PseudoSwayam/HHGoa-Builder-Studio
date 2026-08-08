/* eslint-disable @next/next/no-img-element */
import React from 'react';
import Link from 'next/link';
import { GalleryGrid } from '@/components/radar/GalleryGrid';
import { assetRegistry } from '@/lib/assets';

export const metadata = {
  title: 'Radar | Hacker House Goa',
  description: 'Community showcase of Builder ID Cards.',
};

const communityBg = assetRegistry['community.page'];
const builderLogoCream = assetRegistry['builder.studio.logo.horizontal.cream'];
const parentLogo = assetRegistry['hackerhouse.goa.complete.logo'];
const seal = assetRegistry['builder.studio.seal'];
const divider = assetRegistry['top.line.divider'];
const CREATE_YOURS_URL = 'https://builderstudio.vercel.app/';
const linkButtonClass =
  'inline-flex min-h-14 items-center justify-center border-2 border-brand-primary bg-brand-accent px-6 py-4 text-center font-heading text-[1.35rem] font-bold uppercase leading-none text-brand-primary shadow-paper-md transition-transform hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink focus-visible:ring-offset-2 focus-visible:ring-offset-brand-offwhite sm:px-8 sm:text-2xl';

export default function RadarPage() {
  return (
    <div className="min-h-screen overflow-hidden bg-brand-primary text-brand-offwhite">
      <header className="relative z-20 mx-auto flex max-w-[1500px] items-center justify-between gap-4 px-5 py-5 sm:px-8 lg:px-12">
        <Link href="/" aria-label="Builder Studio home" className="inline-flex">
          {builderLogoCream && <img src={builderLogoCream.path} alt="Builder Studio" className="h-8 w-auto sm:h-9" />}
        </Link>
        <nav className="flex items-center gap-4 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-brand-offwhite/78">
          <Link href="/" className="border-b border-brand-accent pb-1 transition-colors hover:text-brand-accent">
            Studio
          </Link>
          <a href={CREATE_YOURS_URL} className="border-b border-brand-accent pb-1 transition-colors hover:text-brand-accent">
            Create Pass
          </a>
        </nav>
      </header>

      <main>
        <section
          className="relative -mt-[76px] min-h-[70svh] overflow-hidden pt-[76px] sm:min-h-[66svh] lg:min-h-[40svh]"
          style={
            communityBg
              ? {
                  backgroundImage: `linear-gradient(90deg, rgba(11, 104, 57, 0.92) 0%, rgba(11, 104, 57, 0.64) 46%, rgba(11, 104, 57, 0.2) 100%), url('${communityBg.path}')`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center top',
                }
              : undefined
          }
        >
          <div className="absolute inset-x-0 top-[76px] z-10 mx-auto hidden max-w-[1500px] px-5 sm:block sm:px-8 lg:px-12">
            <div className="h-0.5 w-full bg-brand-accent" />
          </div>
          {seal && (
            <img
              src={seal.path}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute right-6 top-24 hidden h-24 w-24 rotate-6 opacity-70 shadow-paper-sm lg:block"
            />
          )}

          <div className="relative z-10 mx-auto grid min-h-[calc(70svh-76px)] max-w-[1500px] items-center gap-8 px-5 py-9 sm:min-h-[calc(66svh-76px)] sm:px-8 lg:min-h-[calc(40svh-76px)] lg:grid-cols-[0.92fr_1.08fr] lg:px-12 lg:py-4">
            <div className="max-w-3xl border-y-2 border-brand-accent py-5 lg:py-4">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-brand-accent">
                Builder Studio / Hacker House Goa
              </p>
              <h1 className="mt-3 font-heading text-[clamp(4.8rem,8.5vw,8.2rem)] font-bold uppercase leading-[0.74]">
                Builder
                <br />
                Radar
              </h1>
              <p className="mt-4 max-w-xl font-mono text-sm font-semibold leading-relaxed text-brand-offwhite/80 sm:text-base">
                Explore the builders, makers, and curious minds shaping Hacker House Goa. Every signal on the Radar
                leads to a real Builder Pass.
              </p>
              <a href={CREATE_YOURS_URL} className={`${linkButtonClass} mt-6`}>
                Create Your Builder Pass
              </a>
            </div>

            <div className="hidden lg:flex lg:items-end lg:justify-end">
              <div className="max-w-md border-l-2 border-brand-accent pl-5 font-mono text-xs font-bold uppercase leading-relaxed tracking-[0.12em] text-brand-offwhite/78">
                <p className="text-brand-accent">Community Discovery Layer</p>
                <p className="mt-4">
                  Find a builder. Open their pass. Follow the signal back into the Hacker House Goa identity wall.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-brand-offwhite text-brand-primary">
          {divider && <img src={divider.path} alt="" aria-hidden="true" className="h-4 w-full object-cover opacity-90" />}
          <GalleryGrid />
        </section>

        <section className="relative bg-brand-primary text-brand-offwhite">
          <div className="mx-auto grid max-w-[1500px] gap-8 px-5 py-14 sm:px-8 lg:grid-cols-[1.08fr_0.92fr] lg:items-end lg:px-12 lg:py-20">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-brand-accent">The Radar</p>
              <h2 className="mt-3 max-w-4xl font-heading text-[clamp(4.6rem,9vw,8.8rem)] font-bold uppercase leading-[0.76]">
                A Shared
                <br />
                Builder
                <br />
                Signal
              </h2>
            </div>
            <div>
              <p className="font-mono text-sm font-semibold leading-relaxed text-brand-offwhite/75">
                A living identity layer for the people building, experimenting, shipping, and learning together at
                Hacker House Goa.
              </p>
              <a href={CREATE_YOURS_URL} className={`${linkButtonClass} mt-7`}>
                Add Yourself To The Radar
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-brand-offwhite/20 px-5 py-6 text-center font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-brand-offwhite/68 sm:px-8">
        <span>Hacker House Goa</span>
        <span aria-hidden="true"> / </span>
        <span>Builder Radar</span>
        {parentLogo && <img src={parentLogo.path} alt="Hacker House Goa" className="mx-auto mt-3 h-8 w-auto opacity-90" />}
      </footer>
    </div>
  );
}
