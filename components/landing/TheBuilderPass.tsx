'use client';

import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { assetRegistry } from '@/lib/assets';
import { preloadCardAssets, renderIDCard } from '@/lib/canvas';
import { LandingCTA } from '@/components/landing/LandingCTA';

const divider = assetRegistry['frame.divider'];
const palmBorder = assetRegistry['palm.border'];
const seal = assetRegistry['builder.studio.seal'];
const passScene = assetRegistry['builder.card.success'];

export function TheBuilderPass() {
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    let mounted = true;

    async function generatePreview() {
      try {
        await preloadCardAssets();
        const url = await renderIDCard({
          name: 'YOUR NAME',
          role: 'BUILDER TAG',
          github: 'GITHUB',
          photoUrl: null,
        });
        if (mounted) setDataUrl(url);
      } catch (error) {
        console.error('Failed to render Builder Pass preview:', error);
      }
    }

    generatePreview();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <section className="relative isolate overflow-hidden bg-brand-primary text-brand-offwhite">
      {divider && <img src={divider.path} alt="" aria-hidden="true" className="relative z-20 w-full object-cover" />}
      {palmBorder && (
        <img
          src={palmBorder.path}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-5 z-10 h-8 w-full object-cover opacity-35"
        />
      )}

      <div className="pointer-events-none absolute bottom-16 left-[36%] hidden h-px w-[18vw] bg-brand-accent/70 lg:block" />

      <div className="mx-auto grid max-w-[1500px] gap-8 px-5 py-14 sm:px-8 md:px-10 lg:min-h-[760px] lg:grid-cols-[0.72fr_1.28fr] lg:items-center lg:gap-0 lg:px-14 lg:py-8 xl:min-h-[900px] xl:px-20 xl:py-16">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="relative z-20 max-w-xl lg:pb-16"
        >
          <div className="mb-7 hidden h-px w-32 bg-brand-accent md:block" />
          <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-brand-accent sm:text-sm">
            Hacker House Goa <span aria-hidden="true">{'\u2192'}</span> Builder Studio
          </p>
          <h2 className="mt-4 font-heading text-[clamp(4.7rem,9.2vw,8.9rem)] font-bold uppercase leading-[0.74]">
            The
            <br />
            Builder Pass
          </h2>
          <p className="mt-7 max-w-[470px] font-mono text-sm font-semibold leading-relaxed text-brand-offwhite/90 sm:text-base">
            Your digital identity for Hacker House Goa.
          </p>
          <p className="mt-4 max-w-[520px] font-mono text-sm leading-relaxed text-brand-offwhite/75 sm:text-base">
            A personal Builder Pass created from your photo and identity details, ready to share with the
            community.
          </p>
          <div className="mt-8 lg:mt-9">
            <LandingCTA
              href="/build"
              className="transition-[transform,box-shadow] duration-200 ease-out hover:shadow-paper-xl"
            >
              Create Your Pass
            </LandingCTA>
          </div>
        </motion.div>

        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 28 }}
          whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6, ease: 'easeOut', delay: 0.1 }}
          className="relative z-10 min-h-[520px] sm:min-h-[690px] md:min-h-[760px] lg:min-h-[760px]"
        >
          {passScene && (
            <>
              <img
                src={passScene.path}
                alt=""
                aria-hidden="true"
                className="absolute bottom-[-2rem] left-1/2 h-[58%] w-[145%] max-w-none -translate-x-1/2 object-cover object-[62%_48%] opacity-40 mix-blend-screen sm:bottom-[-4rem] sm:h-[64%] md:h-[70%] lg:bottom-auto lg:left-auto lg:right-[-17%] lg:top-[7%] lg:h-[78%] lg:w-[98%] lg:translate-x-0 lg:object-[62%_50%] lg:opacity-48 xl:right-[-10%] xl:w-[94%]"
              />
              <div className="absolute bottom-[-2rem] left-[-6%] h-[52%] w-[108%] border-y border-brand-accent/45 opacity-70 lg:bottom-auto lg:left-[4%] lg:top-[18%] lg:h-[56%] lg:w-[86%]" />
            </>
          )}

          <div className="absolute left-0 top-1 hidden w-[34%] border-y-2 border-brand-accent py-3 font-mono text-xs font-bold uppercase tracking-tracked text-brand-accent lg:block">
            Builder Studio
            <br />
            Builder Pass
          </div>

          <motion.div
            initial={reducedMotion ? false : { y: 18, rotate: -4.5 }}
            whileInView={reducedMotion ? undefined : { y: 0, rotate: -3.2 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.62, ease: 'easeOut', delay: 0.18 }}
            className="relative z-20 mx-auto mt-7 w-[94%] max-w-[500px] origin-center sm:mt-10 sm:max-w-[610px] md:max-w-[660px] lg:absolute lg:right-[3%] lg:top-[10%] lg:mt-0 lg:w-[69%] lg:max-w-[660px] xl:right-[4%] xl:max-w-[700px]"
          >
            <div className="absolute inset-0 translate-x-4 translate-y-5 bg-brand-black/28" />
            {dataUrl ? (
              <img
                src={dataUrl}
                alt="Preview of the Builder Pass"
                className="relative z-10 aspect-square w-full shadow-paper-xl"
              />
            ) : (
              <div className="relative z-10 flex aspect-square w-full items-center justify-center border-2 border-dashed border-brand-offwhite/35 font-mono text-xs font-bold uppercase tracking-tracked text-brand-offwhite/55">
                Rendering Builder Pass
              </div>
            )}
            <div className="absolute -bottom-5 left-8 z-20 hidden bg-brand-accent px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-tracked text-brand-primary shadow-paper-sm sm:block">
              Builder Pass
            </div>
          </motion.div>

          {seal && (
            <img
              src={seal.path}
              alt=""
              aria-hidden="true"
              className="absolute bottom-10 right-4 z-30 h-24 w-24 rotate-6 shadow-paper-md sm:bottom-16 sm:right-9 sm:h-32 sm:w-32 md:h-36 md:w-36 lg:bottom-[20%] lg:right-[2%] xl:right-[4%]"
            />
          )}
        </motion.div>
      </div>
    </section>
  );
}
