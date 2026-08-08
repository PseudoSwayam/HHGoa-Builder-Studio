import React from 'react';

export function RightPanel({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-xl space-y-6 border-t border-brand-primary/10 px-5 py-8 md:px-10 lg:mx-0 lg:max-w-none lg:border-t-0 lg:px-6 lg:py-8">
      {children}
    </div>
  );
}
