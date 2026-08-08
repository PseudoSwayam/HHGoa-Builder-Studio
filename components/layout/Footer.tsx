import Link from 'next/link';
import { assetRegistry } from '@/lib/assets';

const builderLogo = assetRegistry['builder.studio.logo.horizontal.cream'];
const parentLogo = assetRegistry['hackerhouse.goa.complete.logo'];
const divider = assetRegistry['top.line.divider'];

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-brand-primary text-brand-offwhite">
      {divider && <img src={divider.path} alt="" aria-hidden="true" className="h-4 w-full object-cover opacity-80" />}

      <div className="mx-auto grid max-w-[1500px] gap-8 px-5 py-10 sm:px-8 md:px-10 lg:grid-cols-[1.1fr_0.8fr_1fr] lg:items-end lg:px-14 xl:px-20">
        <div>
          <Link href="/" aria-label="Builder Studio home" className="inline-flex">
            {builderLogo && <img src={builderLogo.path} alt="Builder Studio" className="h-10 w-auto sm:h-12" />}
          </Link>
          <div className="mt-4 flex w-fit items-center gap-3 rounded-full bg-brand-offwhite px-3 py-2 shadow-paper-sm">
            <span className="font-mono text-[10px] font-bold uppercase tracking-tracked text-brand-primary">
              Powered by
            </span>
            {parentLogo && <img src={parentLogo.path} alt="Hacker House Goa" className="h-7 w-auto" />}
          </div>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap gap-x-6 gap-y-3 font-heading text-xl font-bold uppercase"
        >
          <Link href="/build" className="transition-colors hover:text-brand-accent">
            Create Pass
          </Link>
          <Link href="/radar" className="transition-colors hover:text-brand-accent">
            Builder Radar
          </Link>
        </nav>

        <p className="max-w-[360px] font-mono text-xs font-bold uppercase leading-relaxed tracking-tracked text-brand-offwhite/72 lg:ml-auto lg:text-right">
          Hacker House Goa Builder Studio. Less Noise. More Signal.
        </p>
      </div>

      <div className="border-t border-brand-offwhite/20 px-5 py-4 text-center font-mono text-[10px] font-bold uppercase tracking-tracked text-brand-offwhite/70 sm:px-8">
        Goa, India <span aria-hidden="true">{'\u00b7'}</span> Builder Studio <span aria-hidden="true">{'\u00b7'}</span>{' '}
        Create your Builder Pass
      </div>
    </footer>
  );
}
