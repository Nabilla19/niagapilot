'use client';

import { Navigation } from './Navigation';
import type { ReactNode } from 'react';

export function AppLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Navigation />

      {/* Main content dengan padding responsif */}
      <main className="pb-20 px-5 lg:pl-[252px] lg:pr-8 lg:pb-8 lg:pt-8">
        {children}
      </main>
    </>
  );
}
