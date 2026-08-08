import Link from 'next/link';
import { assetRegistry } from '@/lib/assets';

const builderLogo = assetRegistry['builder.studio.logo.horizontal.forest'];
const parentLogo = assetRegistry['hackerhouse.goa.complete.logo'];

export function Header() {
  return (
    <header className="absolute inset-x-0 top-0 z-40 w-full">
      <div className="mx-auto flex max-w-[1500px] items-start justify-between gap-3 px-5 py-4 sm:px-8 md:px-12 md:py-5 lg:px-20 lg:py-7">
        <div className="flex min-w-0 flex-col gap-1.5 md:flex-row md:items-end md:gap-4">
          <Link
            href="/"
            aria-label="Builder Studio home"
            className="shrink-0 bg-brand-offwhite px-2 py-1 shadow-paper-sm"
          >
            {builderLogo && (
              <img src={builderLogo.path} alt="Builder Studio" className="h-7 w-auto sm:h-9 md:h-10" />
            )}
          </Link>

          <div className="flex w-fit items-center gap-2 rounded-full bg-brand-primary px-2.5 py-1.5 shadow-paper-sm md:mb-1 md:px-3">
            <span className="whitespace-nowrap font-mono text-[9px] font-bold uppercase tracking-tracked text-brand-offwhite sm:text-[10px]">
              Powered by
            </span>
            {parentLogo && <img src={parentLogo.path} alt="Hacker House Goa" className="h-6 w-auto sm:h-7" />}
          </div>
        </div>

        <Link
          href="/build"
          className="shrink-0 rounded-full border-2 border-brand-primary bg-brand-offwhite px-3 py-2 font-heading text-[11px] font-bold uppercase leading-none text-brand-primary shadow-paper-sm transition-transform hover:-translate-y-0.5 hover:bg-brand-accent focus:outline-none focus:ring-2 focus:ring-brand-primary focus:ring-offset-2 focus:ring-offset-brand-offwhite sm:px-4 sm:text-sm"
        >
          Enter Builder Studio
        </Link>
      </div>
    </header>
  );
}
