'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { Navigation } from './Navigation';

export function AppLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem('np-mini') === '1') {
        setIsCollapsed(true);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const handleToggleCollapse = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('np-mini', next ? '1' : '0');
      } catch {
        // Ignore storage access errors
      }
      return next;
    });
  };

  return (
    <div
      className={`min-h-[100dvh] pb-8 lg:pb-10 transition-[padding] duration-300 [transition-timing-function:var(--ease)] ${
        isCollapsed ? 'lg:pl-[76px]' : 'lg:pl-[232px]'
      }`}
    >
      <Navigation
        isCollapsed={isCollapsed}
        onToggleCollapse={handleToggleCollapse}
      />
      <main key={pathname} className="min-w-0 np-page-enter">
        {children}
      </main>
    </div>
  );
}
