import type { ReactNode } from 'react';

interface SectionProps {
  title?: string;
  children: ReactNode;
}

export function Section({ title, children }: SectionProps) {
  return (
    <section className="border-t border-line pt-6 mt-6 first:border-t-0 first:mt-0 first:pt-0">
      {title && <h2 className="text-base font-semibold mb-4">{title}</h2>}
      {children}
    </section>
  );
}
