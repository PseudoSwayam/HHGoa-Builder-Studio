'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { assetRegistry } from '@/lib/assets';

const waveDivider = assetRegistry['ocean.wave.divider'];

const steps = [
  {
    number: '01',
    title: 'PHOTO',
    description: 'Add your photo.',
  },
  {
    number: '02',
    title: 'DETAILS',
    description: 'Add your name, Builder Tag and GitHub username.',
  },
  {
    number: '03',
    title: 'BUILDER PASS',
    description: 'Generate your shareable identity.',
  },
] as const;

export function HowItWorks() {
  const reducedMotion = useReducedMotion();

  return (
    <section className="relative overflow-hidden bg-brand-offwhite text-brand-primary">
      <div className="mx-auto max-w-[1500px] px-5 py-12 sm:px-8 md:px-10 lg:px-14 lg:py-[4.5rem] xl:px-20">
        <div className="grid gap-7 lg:grid-cols-[0.5fr_1.5fr] lg:items-end">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-tracked text-brand-pink sm:text-sm">
              How it works
            </p>
            <h2 className="mt-3 font-heading text-[clamp(3.7rem,7vw,7rem)] font-bold uppercase leading-[0.78]">
              Create
            </h2>
          </div>

          <div className="grid gap-0 border-y-2 border-brand-primary md:grid-cols-3">
            {steps.map((step, index) => (
              <motion.div
                key={step.number}
                initial={reducedMotion ? false : { opacity: 0, y: 16 }}
                whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.45, ease: 'easeOut', delay: index * 0.08 }}
                className="relative border-b border-brand-primary py-6 last:border-b-0 md:min-h-[190px] md:border-b-0 md:border-l md:px-7 first:md:border-l-0 lg:min-h-[200px]"
              >
                <p className="font-heading text-5xl font-bold leading-none text-brand-pink md:text-6xl">{step.number}</p>
                <h3 className="mt-4 font-heading text-3xl font-bold uppercase leading-none md:mt-6">{step.title}</h3>
                <p className="mt-4 max-w-[280px] font-mono text-sm font-semibold leading-relaxed text-brand-primary/78">
                  {step.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {waveDivider && (
        <img
          src={waveDivider.path}
          alt=""
          aria-hidden="true"
          className="absolute bottom-4 right-6 hidden h-16 w-auto opacity-70 md:block"
        />
      )}
    </section>
  );
}
