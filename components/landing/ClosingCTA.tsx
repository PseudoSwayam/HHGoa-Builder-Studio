'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { assetRegistry } from '@/lib/assets';
import { LandingCTA } from '@/components/landing/LandingCTA';

const workspace = assetRegistry['workspace'];
const leafDivider = assetRegistry['leaf.divider'];

export function ClosingCTA() {
  const reducedMotion = useReducedMotion();

  return (
    <section className="relative isolate min-h-[72svh] overflow-hidden bg-brand-primary text-brand-offwhite">
      {workspace && (
        <img
          src={workspace.path}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 z-0 h-full w-full object-cover object-[58%_50%] opacity-95"
        />
      )}
      <div className="absolute inset-0 z-[1] bg-brand-primary/34" />
      <div className="absolute inset-y-0 left-0 z-[2] w-full bg-gradient-to-r from-brand-primary via-brand-primary/86 to-brand-primary/12 md:w-[68%]" />

      <div className="relative z-10 mx-auto flex min-h-[72svh] max-w-[1500px] items-center px-5 py-14 sm:px-8 md:px-10 lg:px-14 xl:px-20">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="max-w-[640px]"
        >
          <p className="font-mono text-xs font-bold uppercase tracking-tracked text-brand-accent sm:text-sm">
            Create your pass
          </p>
          <h2 className="mt-5 font-heading text-[clamp(4.6rem,9vw,9rem)] font-bold uppercase leading-[0.76]">
            Create
            <br />
            Yours
          </h2>
          <p className="mt-7 max-w-[440px] font-mono text-sm font-semibold leading-relaxed text-brand-offwhite/84 sm:text-base">
            Your Builder Pass starts here.
          </p>
          <div className="mt-8">
            <LandingCTA href="/build">Create Your Builder Pass</LandingCTA>
          </div>
        </motion.div>
      </div>

      {leafDivider && (
        <img
          src={leafDivider.path}
          alt=""
          aria-hidden="true"
          className="absolute bottom-0 left-0 z-20 h-12 w-full object-cover opacity-85"
        />
      )}
    </section>
  );
}
