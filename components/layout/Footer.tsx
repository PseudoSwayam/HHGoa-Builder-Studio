import { assetRegistry } from '@/lib/assets';

const footerStrip = assetRegistry['social.footer'];
const hackerhouseLogo = assetRegistry['hackerhouse.text.logo'];

// Real handles/addresses aren't available in the design docs this build was
// sourced from — these are honest placeholders, not fabricated URLs, and
// should be swapped for the team's real accounts before launch.
const SOCIAL_LINKS: Array<{ key: string; assetKey: 'x.logo' | 'telegram.logo' | 'mail.logo'; label: string }> = [
  { key: 'x', assetKey: 'x.logo', label: 'X (Twitter)' },
  { key: 'telegram', assetKey: 'telegram.logo', label: 'Telegram' },
  { key: 'mail', assetKey: 'mail.logo', label: 'Email' },
];

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-brand-primary pt-10">
      {footerStrip && (
        <img src={footerStrip.path} alt="" aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-16 w-full object-cover opacity-80" />
      )}
      <div className="relative mx-auto flex max-w-6xl flex-col items-center gap-6 px-5 pb-10 pt-8 text-center md:flex-row md:justify-between md:text-left">
        {hackerhouseLogo && <img src={hackerhouseLogo.path} alt="Hacker House Goa" className="h-8 w-auto brightness-0 invert" />}

        <p className="font-mono text-xs uppercase tracking-tracked text-brand-white/60">
          Goa, India · Less Noise. More Signal.
        </p>

        <div className="flex items-center gap-5">
          {SOCIAL_LINKS.map(({ key, assetKey, label }) => {
            const asset = assetRegistry[assetKey];
            if (!asset) return null;
            return (
              <a
                key={key}
                href="#"
                aria-label={label}
                className="opacity-70 grayscale transition-opacity hover:opacity-100"
              >
                <img src={asset.path} alt="" aria-hidden className="h-6 w-auto brightness-0 invert" />
              </a>
            );
          })}
        </div>
      </div>
    </footer>
  );
}
