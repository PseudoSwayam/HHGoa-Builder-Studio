'use client';

/* eslint-disable @next/next/no-img-element */
import React from 'react';
import Link from 'next/link';
import { assetRegistry } from '@/lib/assets';

const builderBg = assetRegistry['builder.card.success'];
const builderLogoCream = assetRegistry['builder.studio.logo.horizontal.cream'];
const CREATE_YOURS_URL = 'https://builderstudio.vercel.app/';
const buttonClass =
  'inline-flex min-h-14 items-center justify-center border-2 border-brand-primary bg-brand-accent px-6 py-4 text-center font-heading text-[1.35rem] font-bold uppercase leading-none text-brand-primary shadow-paper-md transition-transform hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink focus-visible:ring-offset-2 focus-visible:ring-offset-brand-offwhite sm:px-8 sm:text-2xl';
const outlineButtonClass =
  'inline-flex min-h-14 items-center justify-center border-2 border-brand-offwhite bg-transparent px-6 py-4 text-center font-heading text-[1.35rem] font-bold uppercase leading-none text-brand-offwhite transition-colors hover:bg-brand-offwhite hover:text-brand-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink sm:px-8 sm:text-2xl';

export default function IdentityError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div
      className="min-h-screen bg-brand-primary text-brand-offwhite"
      style={
        builderBg
          ? {
              backgroundImage: `linear-gradient(rgba(11, 104, 57, 0.58), rgba(11, 104, 57, 0.92)), url('${builderBg.path}')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center top',
            }
          : undefined
      }
    >
      <header className="mx-auto flex max-w-[1500px] items-center justify-between px-5 py-5 sm:px-8 lg:px-12">
        <Link href="/" aria-label="Builder Studio home" className="inline-flex">
          {builderLogoCream && <img src={builderLogoCream.path} alt="Builder Studio" className="h-8 w-auto sm:h-9" />}
        </Link>
      </header>
      <main className="mx-auto flex min-h-[calc(100svh-76px)] max-w-[1100px] items-center px-5 pb-14 sm:px-8">
        <section className="w-full max-w-[920px] border-y-2 border-brand-accent py-8">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-brand-accent">
            Builder Studio / Identity Archive
          </p>
          <h1 className="mt-3 max-w-4xl font-heading text-[clamp(4.2rem,9vw,7.8rem)] font-bold uppercase leading-[0.86]">
            Pass
            <br />
            Could Not
            <br />
            Load
          </h1>
          <p className="mt-5 max-w-xl font-mono text-sm font-semibold leading-relaxed text-brand-offwhite/75 sm:text-base">
            The public builder identity did not load cleanly. Try again, or return to Builder Studio.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button type="button" onClick={() => reset()} className={buttonClass}>
              Try Again
            </button>
            <Link href="/" className={outlineButtonClass}>
              Back To Builder Studio
            </Link>
            <a href={CREATE_YOURS_URL} className={outlineButtonClass}>
              Create Your Pass
            </a>
          </div>
        </section>
      </main>
    </div>
  );
}
