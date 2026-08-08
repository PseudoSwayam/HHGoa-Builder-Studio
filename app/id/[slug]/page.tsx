/* eslint-disable @next/next/no-img-element */
import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabase } from '@/lib/supabase/server';
import { assetRegistry } from '@/lib/assets';
import { PublicIdentityActions } from '@/components/identity/PublicIdentityActions';

interface PageProps {
  params: { slug: string };
}

type BuilderData = {
  name?: string;
  role?: string;
  github?: string;
};

const builderBg = assetRegistry['builder.card.success'];
const builderLogoCream = assetRegistry['builder.studio.logo.horizontal.cream'];
const hhGoaLogo = assetRegistry['hackerhouse.goa.complete.logo'];
const seal = assetRegistry['builder.studio.seal'];
const divider = assetRegistry['top.line.divider'];

const CREATE_YOURS_URL = 'https://builderstudio.vercel.app/';
const linkButtonClass =
  'inline-flex min-h-14 items-center justify-center border-2 border-brand-primary bg-brand-accent px-6 py-4 text-center font-heading text-[1.35rem] font-bold uppercase leading-none text-brand-primary shadow-paper-md transition-transform hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink focus-visible:ring-offset-2 focus-visible:ring-offset-brand-offwhite sm:px-8 sm:text-2xl';
const outlineLinkButtonClass =
  'inline-flex min-h-14 items-center justify-center border-2 border-current bg-transparent px-6 py-4 text-center font-heading text-[1.35rem] font-bold uppercase leading-none shadow-none transition-colors hover:bg-brand-primary hover:text-brand-offwhite focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink focus-visible:ring-offset-2 focus-visible:ring-offset-brand-offwhite sm:px-8 sm:text-2xl';

function normaliseGithub(value?: string) {
  if (!value) return '';
  return value.replace(/^https?:\/\/github\.com\//i, '').replace(/^@/, '').replace(/\/$/, '').trim();
}

async function getCard(slug: string) {
  const { data: card, error } = await supabase.from('builder_cards').select('*').eq('slug', slug).single();
  if (error || !card || !card.image_url) return null;
  return card;
}

export async function generateMetadata({ params }: PageProps) {
  const card = await getCard(params.slug);
  const data = (card?.builder_data ?? {}) as BuilderData;
  const name = data.name || 'Builder';

  return {
    title: `${name}'s Builder Pass | Hacker House Goa`,
    description: 'A public Builder Studio identity for Hacker House Goa.',
    openGraph: {
      title: `${name}'s Builder Pass`,
      description: 'A public Builder Studio identity for Hacker House Goa.',
      images: card?.image_url ? [{ url: card.image_url }] : undefined,
    },
  };
}

export default async function IdentityPage({ params }: PageProps) {
  const { slug } = params;
  const card = await getCard(slug);

  if (!card) {
    notFound();
  }

  const data = (card.builder_data ?? {}) as BuilderData;
  const name = data.name || 'Builder';
  const builderTag = data.role || 'Builder Tag';
  const github = normaliseGithub(data.github);

  return (
    <div
      className="min-h-screen overflow-hidden bg-brand-primary text-brand-offwhite"
      style={
        builderBg
          ? {
              backgroundImage: `linear-gradient(rgba(11, 104, 57, 0.44), rgba(11, 104, 57, 0.9)), url('${builderBg.path}')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center top',
              backgroundAttachment: 'fixed',
            }
          : undefined
      }
    >
      <header className="relative z-20 mx-auto flex max-w-[1500px] items-center justify-between gap-4 px-5 py-5 sm:px-8 lg:px-12">
        <Link href="/" aria-label="Builder Studio home" className="inline-flex">
          {builderLogoCream && <img src={builderLogoCream.path} alt="Builder Studio" className="h-8 w-auto sm:h-9" />}
        </Link>
        <nav className="flex items-center gap-4 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-brand-offwhite/78">
          <Link href="/radar" className="border-b border-brand-accent pb-1 transition-colors hover:text-brand-accent">
            Radar
          </Link>
          <a href={CREATE_YOURS_URL} className="border-b border-brand-accent pb-1 transition-colors hover:text-brand-accent">
            Create Pass
          </a>
        </nav>
      </header>

      <main>
        <section className="relative mx-auto grid min-h-[calc(100svh-76px)] max-w-[1500px] items-center gap-9 px-5 pb-14 pt-4 sm:px-8 lg:grid-cols-[minmax(0,0.84fr)_minmax(360px,1.16fr)] lg:gap-12 lg:px-12 lg:pb-20">
          {seal && (
            <img
              src={seal.path}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute right-5 top-8 hidden h-24 w-24 rotate-6 opacity-70 shadow-paper-sm lg:block"
            />
          )}

          <div className="order-2 max-w-2xl lg:order-1">
            <div className="border-y-2 border-brand-accent py-5">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-brand-accent">
                Builder Studio / Hacker House Goa
              </p>
              <h1 className="mt-3 font-heading text-[clamp(5rem,10vw,9.6rem)] font-bold uppercase leading-[0.72]">
                Meet
                <br />
                The
                <br />
                Builder
              </h1>
            </div>
            <p className="mt-5 max-w-lg font-mono text-sm font-semibold leading-relaxed text-brand-offwhite/78 sm:text-base">
              A public Builder Pass for Hacker House Goa. Built to be shared, scanned, and remembered.
            </p>

            <dl className="mt-8 grid gap-x-8 gap-y-5 border-y-2 border-brand-accent/70 py-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <dt className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-brand-accent">
                  Builder
                </dt>
                <dd className="mt-2 max-w-full break-words font-heading text-[clamp(2.8rem,5vw,4.8rem)] font-bold uppercase leading-[0.82] text-brand-offwhite">
                  {name}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-brand-accent">
                  Builder Tag
                </dt>
                <dd className="mt-2 break-words font-mono text-sm font-bold uppercase tracking-[0.08em] text-brand-offwhite">
                  {builderTag}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-brand-accent">
                  GitHub
                </dt>
                <dd className="mt-2 break-words font-mono text-sm font-bold text-brand-offwhite">
                  {github ? (
                    <a
                      href={`https://github.com/${github}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="border-b border-brand-accent pb-1 transition-colors hover:text-brand-accent"
                    >
                      {github}
                    </a>
                  ) : (
                    'Not listed'
                  )}
                </dd>
              </div>
            </dl>

            <div className="mt-8">
              <PublicIdentityActions assetUrl={card.image_url} />
            </div>
          </div>

          <div className="order-1 mx-auto w-full max-w-[520px] lg:order-2 lg:max-w-[560px]">
            <div className="relative mx-auto aspect-[2/3] w-[min(78vw,410px)] origin-center rotate-[-1.5deg] transition-transform duration-300 hover:-translate-y-1 hover:rotate-[-1deg] sm:w-[min(56vw,470px)] lg:w-[min(33vw,520px)]">
              <div className="absolute inset-0 translate-x-5 translate-y-7 bg-brand-black/32" />
              <img
                src={card.image_url}
                alt={`Builder Pass for ${name}`}
                className="relative z-10 h-full w-full border-2 border-brand-primary bg-brand-offwhite object-cover shadow-paper-xl"
              />
              <div className="absolute -bottom-5 left-8 z-20 bg-brand-accent px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-brand-primary shadow-paper-sm">
                Builder Pass
              </div>
            </div>
          </div>
        </section>

        <section className="bg-brand-offwhite text-brand-primary">
          {divider && <img src={divider.path} alt="" aria-hidden="true" className="h-4 w-full object-cover opacity-90" />}
          <div className="mx-auto grid max-w-[1500px] gap-8 px-5 py-14 sm:px-8 lg:grid-cols-[0.82fr_1.18fr] lg:px-12 lg:py-20">
            <div className="border-y-2 border-brand-primary py-5">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-brand-pink">Builder Radar</p>
              <h2 className="mt-3 font-heading text-[clamp(4.6rem,9vw,8.4rem)] font-bold uppercase leading-[0.72]">
                The
                <br />
                Builders
                <br />
                Are Here
              </h2>
            </div>
            <div className="flex flex-col justify-center">
              <p className="max-w-xl font-mono text-sm font-semibold leading-relaxed text-brand-black/68 sm:text-base">
                Builder Passes belong to a community. Explore the Radar to see who else is building, shipping, and
                experimenting in Goa.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Link href="/radar" className={linkButtonClass}>
                  Explore Builder Radar
                </Link>
                <a href={CREATE_YOURS_URL} className={`${outlineLinkButtonClass} text-brand-primary`}>
                  Create Your Pass
                </a>
              </div>
            </div>
          </div>
        </section>

        <section className="relative bg-brand-primary text-brand-offwhite">
          <div className="mx-auto grid max-w-[1500px] gap-8 px-5 py-14 sm:px-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end lg:px-12 lg:py-20">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-brand-accent">
                Your turn
              </p>
              <h2 className="mt-3 max-w-4xl font-heading text-[clamp(4.4rem,9vw,8.4rem)] font-bold uppercase leading-[0.76]">
                The Next
                <br />
                Builder
                <br />
                Could Be You
              </h2>
            </div>
            <div>
              <p className="font-mono text-sm font-semibold leading-relaxed text-brand-offwhite/75">
                Create your Builder Pass and make your mark on the Hacker House Goa identity layer.
              </p>
              <a href={CREATE_YOURS_URL} className={`${linkButtonClass} mt-7`}>
                Create Your Builder Pass
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-brand-offwhite/20 px-5 py-5 text-center font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-brand-offwhite/68 sm:px-8">
        <span>Hacker House Goa</span>
        <span aria-hidden="true"> / </span>
        <span>Builder Studio</span>
        {hhGoaLogo && <img src={hhGoaLogo.path} alt="Hacker House Goa" className="mx-auto mt-3 h-8 w-auto opacity-90" />}
      </footer>
    </div>
  );
}
