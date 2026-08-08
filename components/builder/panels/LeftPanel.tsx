import React from 'react';

export function LeftPanel({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-xl px-5 py-8 md:px-10 lg:mx-0 lg:max-w-none lg:px-6 lg:py-8">
      {children}
    </div>
  );
}
