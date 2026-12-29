import type { ReactNode } from 'react';

interface StickyActionsProps {
  children: ReactNode;
}

export function StickyActions({ children }: StickyActionsProps) {
  return (
    <div className="sticky bottom-3 z-10 mt-6 bg-surface/95 backdrop-blur-sm border border-line rounded-[20px] p-4 shadow-[0_8px_24px_rgba(16,35,28,0.08)] lg:static lg:bg-surface lg:backdrop-blur-none lg:shadow-none">
      {children}
    </div>
  );
}
