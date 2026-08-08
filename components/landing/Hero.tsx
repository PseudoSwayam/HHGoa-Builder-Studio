'use client';

import React from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { assetRegistry } from '@/lib/assets';
import { ScallopButton } from '@/components/ui/ScallopButton';

const palmLeft = assetRegistry['hero.palm.left'];
const palmRight = assetRegistry['hero.palm.right'];
const birdsA = assetRegistry['flying.birds.a'];
const cloudA = assetRegistry['tropical.cloud.a'];
const cloudB = assetRegistry['tropical.cloud.b'];
const sunrise = assetRegistry['landing.page.sunrise'];
const heroScene = assetRegistry['hero.page'];

/** Small-amplitude float loop — restrained, never busy. Skipped under prefers-reduced-motion. */
function useFloat(distance = 10, duration = 5) {
  const reducedMotion = useReducedMotion();
  if (reducedMotion) return {};
  return {
    animate: { y: [0, -distance, 0] },
    transition: { duration, repeat: Infinity, ease: 'easeInOut' as const },
  };
}

export function Hero() {
  const cloudFloat = useFloat(8, 6);
  const birdFloat = useFloat(6, 4.5);
  const palmFloat = useFloat(5, 7);

  return (
    <section
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-5 pb-20 pt-32 text-center md:px-10"
      style={sunrise ? { backgroundImage: `url('${sunrise.path}')`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined}
    >
      {cloudA && (
        <motion.img src={cloudA.path} alt="" aria-hidden {...cloudFloat} className="absolute left-[8%] top-[18%] w-24 opacity-90 md:w-32" />
      )}
      {cloudB && (
        <motion.img src={cloudB.path} alt="" aria-hidden {...cloudFloat} className="absolute right-[10%] top-[26%] w-28 opacity-90 md:w-36" />
      )}
      {birdsA && (
        <motion.img src={birdsA.path} alt="" aria-hidden {...birdFloat} className="absolute left-1/2 top-[12%] w-14 -translate-x-1/2 opacity-80" />
      )}

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="relative z-10 max-w-3xl space-y-6"
      >
        <p className="font-heading text-sm font-extrabold uppercase tracking-tracked text-brand-primary">
          Goa, India · Builder Studio
        </p>
        <h1 className="font-heading text-5xl font-bold uppercase leading-[1.02] text-brand-primary sm:text-6xl md:text-7xl">
          Hacker House Goa
        </h1>
        <p className="mx-auto max-w-xl font-mono text-base text-brand-primary/70 md:text-lg">
          Less Noise. More Signal.
        </p>
        <div className="pt-4">
          <Link href="/build">
            <ScallopButton>Enter Builder Studio</ScallopButton>
          </Link>
        </div>
      </motion.div>

      {heroScene && (
        <motion.img
          src={heroScene.path}
          alt=""
          aria-hidden
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: 'easeOut' }}
          className="relative z-0 mt-12 w-full max-w-2xl"
        />
      )}

      {palmLeft && (
        <motion.img src={palmLeft.path} alt="" aria-hidden {...palmFloat} className="absolute bottom-0 left-0 hidden w-40 sm:block md:w-56" />
      )}
      {palmRight && (
        <motion.img src={palmRight.path} alt="" aria-hidden {...palmFloat} className="absolute bottom-0 right-0 hidden w-40 sm:block md:w-56" />
      )}
    </section>
  );
}
