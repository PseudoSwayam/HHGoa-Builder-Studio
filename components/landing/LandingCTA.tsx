import Link from 'next/link';
import type { ReactNode } from 'react';
import { assetRegistry } from '@/lib/assets';
import { cn } from '@/lib/utils';

const scallopTop = assetRegistry['top.border.for.button'];
const scallopBottom = assetRegistry['bottom.border.for.button'];

interface LandingCTAProps {
  href: string;
  children: ReactNode;
  className?: string;
}

export function LandingCTA({ href, children, className }: LandingCTAProps) {
  return (
    <Link
      href={href}
      className={cn(
        'relative inline-flex min-h-[64px] items-center overflow-hidden bg-brand-accent px-7 py-4 font-heading text-[1.55rem] font-bold uppercase leading-none text-brand-primary shadow-paper-lg transition-transform hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-brand-primary focus:ring-offset-2 focus:ring-offset-brand-offwhite sm:min-h-[72px] sm:px-9 sm:text-3xl',
        className
      )}
    >
      {scallopTop && (
        <span
          aria-hidden="true"
          className="absolute left-0 top-0 h-[7px] w-full"
          style={{ backgroundImage: `url('${scallopTop.path}')`, backgroundRepeat: 'repeat-x' }}
        />
      )}
      <span className="relative z-10">{children}</span>
      {scallopBottom && (
        <span
          aria-hidden="true"
          className="absolute bottom-0 left-0 h-[7px] w-full"
          style={{ backgroundImage: `url('${scallopBottom.path}')`, backgroundRepeat: 'repeat-x' }}
        />
      )}
    </Link>
  );
}
