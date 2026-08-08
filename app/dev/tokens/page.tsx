import React from 'react';

export default function TokensDevPage() {
  return (
    <div className="min-h-screen bg-brand-primary p-10 font-body text-brand-white">
      <div className="mx-auto max-w-4xl space-y-16">
        <div>
          <p className="font-heading text-sm font-extrabold uppercase tracking-tracked text-brand-accent">
            Design Tokens
          </p>
          <h1 className="font-heading text-5xl font-bold uppercase">Token Swatch Sheet</h1>
        </div>

        <section className="space-y-6">
          <h2 className="font-heading text-3xl font-bold uppercase">Colors</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <ColorSwatch bg="bg-brand-primary" name="Primary" hex="#0B6839" />
            <ColorSwatch bg="bg-brand-accent" name="Accent" hex="#FEE101" darkText />
            <ColorSwatch bg="bg-brand-goldenrod" name="Goldenrod" hex="#EDD723" darkText />
            <ColorSwatch bg="bg-brand-offwhite" name="Offwhite" hex="#FFFBE8" darkText />
            <ColorSwatch bg="bg-brand-white" name="White" hex="#FFFFFF" darkText />
            <ColorSwatch bg="bg-brand-black" name="Black" hex="#000000" />
            <ColorSwatch bg="bg-brand-pink" name="Pink" hex="#FF0080" />
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="font-heading text-3xl font-bold uppercase">Typography</h2>
          <div className="space-y-8 rounded-lg bg-brand-offwhite p-8 text-brand-black shadow-paper-lg">
            <div>
              <p className="mb-2 text-sm text-black/40">Imbue (Heading)</p>
              <h1 className="font-heading text-6xl capitalize">The quick brown fox jumps over the lazy dog</h1>
            </div>
            <div>
              <p className="mb-2 text-sm text-black/40">Victor Mono (Mono/Body)</p>
              <p className="font-mono text-lg uppercase leading-relaxed">
                The quick brown fox jumps over the lazy dog
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="font-heading text-3xl font-bold uppercase">Shadows & Cards</h2>
          <div className="flex flex-wrap gap-8">
            <div className="h-32 w-32 rounded-sm bg-brand-offwhite shadow-paper-sm"></div>
            <div className="h-32 w-32 rounded-sm bg-brand-offwhite shadow-paper-md"></div>
            <div className="h-32 w-32 rounded-lg bg-brand-offwhite shadow-paper-lg"></div>
            <div className="flex h-32 w-32 items-center justify-center bg-brand-offwhite">
              <div className="h-4 w-4 rounded-full bg-brand-pink shadow-pin"></div>
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="font-heading text-3xl font-bold uppercase">Buttons</h2>
          <div className="flex flex-wrap items-center gap-6 rounded-lg bg-brand-offwhite p-8">
            <button className="animate-cta-glow relative rounded-none bg-brand-accent px-10 py-4 font-heading text-2xl font-bold uppercase text-brand-primary">
              Primary CTA
            </button>
            <button className="rounded-full bg-brand-pink px-8 py-3 text-sm font-bold uppercase text-brand-white hover:opacity-90">
              Solid Pill
            </button>
            <button className="rounded-full border border-brand-pink bg-transparent px-8 py-3 text-sm font-bold uppercase text-brand-pink hover:bg-brand-pink hover:text-brand-white">
              Outline Pill
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

function ColorSwatch({ bg, name, hex, darkText = false }: { bg: string; name: string; hex: string; darkText?: boolean }) {
  return (
    <div className="overflow-hidden rounded-lg shadow-paper-md">
      <div className={`flex h-24 w-full items-center justify-center ${bg}`}>
        <span className={`font-mono text-sm ${darkText ? 'text-brand-black' : 'text-brand-white'}`}>{hex}</span>
      </div>
      <div className="bg-brand-offwhite p-3 text-brand-black">
        <p className="font-bold">{name}</p>
        <p className="text-xs uppercase text-black/60">{hex}</p>
      </div>
    </div>
  );
}
