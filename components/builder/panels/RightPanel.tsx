import React from 'react';

export function RightPanel({ children }: { children: React.ReactNode }) {
  return (
    <aside
      className="w-full border-2 border-brand-accent bg-brand-offwhite p-5 text-brand-black shadow-paper-lg md:p-6 lg:sticky lg:top-24"
      aria-label="Builder Studio guidance"
    >
      {children}
    </aside>
  );
}
