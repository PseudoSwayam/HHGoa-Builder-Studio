'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { assetRegistry } from '@/lib/assets';
import { LandingCTA } from '@/components/landing/LandingCTA';

const heroBg = assetRegistry['hero.page'];
const seal = assetRegistry['builder.studio.seal'];

export function Hero() {
  const reducedMotion = useReducedMotion();

  return (
    <section className="relative isolate min-h-[100svh] overflow-hidden bg-brand-offwhite">
      {heroBg && (
        <motion.img
          src={heroBg.path}
          alt="Hacker House Goa builders working by the sea"
          className="absolute inset-0 z-0 h-full w-full object-cover object-[50%_53%] sm:object-[50%_54%] md:object-[50%_57%] lg:object-[48%_56%]"
          initial={reducedMotion ? false : { opacity: 0.9, scale: 1.018 }}
          animate={reducedMotion ? undefined : { opacity: 1, scale: 1 }}
          transition={{ duration: 0.85, ease: 'easeOut' }}
        />
      )}

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-[22svh] bg-gradient-to-t from-brand-primary/22 to-transparent" />

      <div className="relative z-10 mx-auto grid min-h-[100svh] max-w-[1500px] px-5 pb-10 pt-24 sm:px-6 sm:pt-28 md:px-8 md:pt-28 lg:px-10 lg:pt-32">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 16 }}
          animate={reducedMotion ? undefined : { opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: 'easeOut', delay: 0.1 }}
          className="self-start justify-self-center pt-[5.5svh] text-left sm:pt-[7svh] md:ml-[22vw] md:pt-[8svh] lg:ml-[18vw] lg:pt-[7.5svh] xl:ml-[22vw]"
        >
          <div className="ml-4 w-[calc(100vw-3.5rem)] max-w-[520px] sm:ml-0 sm:w-[calc(100vw-2.5rem)] md:w-[520px]">
            <p className="font-mono text-[0.7rem] font-bold uppercase leading-none tracking-[0.16em] text-brand-pink sm:text-xs md:text-sm">
              GOA, INDIA <span aria-hidden="true">{'\u00b7'}</span> BUILDER STUDIO
            </p>
            <h1 className="mt-3 font-heading text-[clamp(4.55rem,8.75vw,9.5rem)] font-bold uppercase leading-[0.74] text-brand-primary sm:mt-4">
              Builder
              <br />
              Studio
            </h1>
            <p className="mt-5 max-w-[330px] font-mono text-sm font-semibold leading-[1.35] text-brand-primary sm:max-w-[360px] sm:text-base md:mt-6 md:max-w-[450px] md:text-lg">
              Create your Builder Pass.
              <br />
              Your digital identity for Hacker House Goa.
            </p>
            <div className="mt-6 md:mt-7">
              <LandingCTA
                href="/build"
                className="transition-[transform,box-shadow] duration-200 ease-out hover:shadow-paper-xl"
              >
                Create Your Builder Pass
              </LandingCTA>
            </div>
          </div>
        </motion.div>

        <div className="pointer-events-none self-end justify-self-start pb-2 sm:pb-5">
          <div className="flex max-w-[320px] items-center gap-3 bg-brand-primary px-4 py-3 text-brand-offwhite shadow-paper-md sm:max-w-none">
            {seal && <img src={seal.path} alt="" aria-hidden="true" className="h-12 w-12 shrink-0" />}
            <div className="font-mono text-[10px] font-bold uppercase leading-tight tracking-tracked sm:text-xs">
              <p>Hacker House Goa</p>
              <p className="text-brand-accent">Builder Studio</p>
              <p>Builder Pass</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
