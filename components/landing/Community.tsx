'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { assetRegistry } from '@/lib/assets';

const communityBg = assetRegistry['community.page'];
const spotlight = assetRegistry['social.community.spotlight.banner'];

export function Community() {
  const reducedMotion = useReducedMotion();

  return (
    <section className="relative isolate min-h-[86svh] overflow-hidden bg-brand-offwhite text-brand-primary">
      {communityBg && (
        <motion.img
          src={communityBg.path}
          alt="Hacker House Goa builder community by the sea"
          className="absolute inset-0 z-0 h-full w-full object-cover object-[47%_50%] opacity-[0.68] md:object-center md:opacity-100"
          initial={reducedMotion ? false : { opacity: 0.94, scale: 1.018 }}
          whileInView={reducedMotion ? undefined : { opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: '-120px' }}
          transition={{ duration: 0.75, ease: 'easeOut' }}
        />
      )}

      <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-brand-offwhite via-brand-offwhite/92 to-brand-offwhite/35 md:inset-y-0 md:left-0 md:w-[62%] md:bg-gradient-to-r md:from-brand-offwhite md:via-brand-offwhite/88 md:to-brand-offwhite/0" />

      <div className="relative z-10 mx-auto flex min-h-[86svh] max-w-[1500px] items-start px-5 py-16 sm:px-8 md:items-center md:px-10 lg:px-14 xl:px-20">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
          className="max-w-[570px]"
        >
          {spotlight && (
            <img
              src={spotlight.path}
              alt=""
              aria-hidden="true"
              className="mb-8 hidden w-full max-w-[430px] sm:block"
            />
          )}
          <p className="font-mono text-xs font-bold uppercase tracking-tracked text-brand-pink sm:text-sm">
            Builder Radar
          </p>
          <h2 className="mt-4 font-heading text-[clamp(4rem,8vw,8rem)] font-bold uppercase leading-[0.78]">
            Meet the
            <br />
            Builders
          </h2>
          <p className="mt-7 max-w-[500px] font-mono text-sm font-semibold leading-relaxed text-brand-primary/82 sm:text-base">
            Builder Passes belong to a community. Explore the Radar to see the shared digital identity layer
            of Hacker House Goa.
          </p>
          <div className="mt-8">
            <Link
              href="/radar"
              className="inline-flex rounded-full bg-brand-pink px-7 py-3 font-heading text-lg font-bold uppercase leading-none text-brand-white shadow-paper-md transition-transform hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-brand-pink focus:ring-offset-2 focus:ring-offset-brand-offwhite sm:px-8 sm:text-xl"
            >
              Explore Builder Radar
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
