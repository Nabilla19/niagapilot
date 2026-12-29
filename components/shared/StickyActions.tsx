import type { ReactNode } from 'react';

interface StickyActionsProps {
  children: ReactNode;
}

export function StickyActions({ children }: StickyActionsProps) {
  return (
    <div className="fixed bottom-20 left-0 right-0 bg-bg border-t border-line p-5 lg:sticky lg:bottom-0 lg:left-auto lg:right-auto lg:mt-6">
      {children}
    </div>
  );
}
