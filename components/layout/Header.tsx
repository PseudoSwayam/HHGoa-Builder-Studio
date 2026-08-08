import Link from 'next/link';
import { assetRegistry } from '@/lib/assets';
import { PillButton } from '@/components/ui/PillButton';

const wordmark = assetRegistry['brand.horizontal.cream'];

/**
 * Site-wide marketing chrome (Landing only). /build has its own distinct
 * WorkspaceTopBar with the product-specific `builder.studio.*` logo variant —
 * two different surfaces, two deliberately different logo choices.
 */
export function Header() {
  return (
    <header className="absolute inset-x-0 top-0 z-40 flex items-center justify-between gap-4 px-5 py-6 md:px-10">
      <Link href="/" aria-label="HH Goa Builder Studio — home" className="shrink-0">
        {wordmark && <img src={wordmark.path} alt="Hacker House Goa" className="h-6 w-auto md:h-7" />}
      </Link>
      <Link href="/build">
        <PillButton size="sm">Enter Builder Studio</PillButton>
      </Link>
    </header>
  );
}
