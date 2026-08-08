import React from 'react';

export function LeftPanel({ children }: { children: React.ReactNode }) {
  return (
    <section
      className="w-full bg-brand-offwhite p-5 text-brand-black shadow-paper-xl md:p-7 lg:min-h-[620px]"
      aria-label="Builder Pass creation controls"
    >
      {children}
    </section>
  );
}
