/* eslint-disable @next/next/no-img-element */
import React from 'react';
import { assetRegistry } from '@/lib/assets';

const builderBg = assetRegistry['builder.card.success'];
const builderLogoCream = assetRegistry['builder.studio.logo.horizontal.cream'];
const seal = assetRegistry['builder.studio.seal'];

export default function LoadingIdentity() {
  return (
    <div
      className="min-h-screen bg-brand-primary text-brand-offwhite"
      style={
        builderBg
          ? {
              backgroundImage: `linear-gradient(rgba(11, 104, 57, 0.48), rgba(11, 104, 57, 0.88)), url('${builderBg.path}')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center top',
            }
          : undefined
      }
    >
      <header className="mx-auto flex max-w-[1500px] items-center justify-between px-5 py-5 sm:px-8 lg:px-12">
        {builderLogoCream && <img src={builderLogoCream.path} alt="Builder Studio" className="h-8 w-auto sm:h-9" />}
        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-brand-accent">Retrieving Identity</p>
      </header>
      <main className="mx-auto grid min-h-[calc(100svh-76px)] max-w-[1500px] items-center gap-8 px-5 pb-14 sm:px-8 lg:grid-cols-[0.78fr_1.22fr] lg:px-12">
        <section className="max-w-2xl border-y-2 border-brand-accent py-6">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-brand-accent">
            Builder Studio / Hacker House Goa
          </p>
          <h1 className="mt-3 font-heading text-[clamp(4.2rem,9vw,7.8rem)] font-bold uppercase leading-[0.86]">
            Preparing
            <br />
            The
            <br />
            Builder Pass
          </h1>
          <p className="mt-5 max-w-md font-mono text-sm font-semibold leading-relaxed text-brand-offwhite/75">
            Pulling the public identity into view.
          </p>
        </section>
        <section className="mx-auto w-[min(78vw,420px)]">
          <div className="relative aspect-[2/3] rotate-[-2deg] border-2 border-brand-offwhite bg-brand-offwhite/92 shadow-paper-xl">
            <div className="absolute inset-5 border-2 border-brand-primary" />
            {seal && <img src={seal.path} alt="" aria-hidden="true" className="absolute left-1/2 top-1/2 h-28 w-28 -translate-x-1/2 -translate-y-1/2 opacity-60" />}
            <div className="absolute bottom-8 left-8 right-8 h-2 overflow-hidden bg-brand-primary/18">
              <div className="h-full w-1/2 animate-pulse bg-brand-accent" />
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
