import Link from 'next/link';
import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  backHref?: string;
  meta?: ReactNode;
}

export function PageHeader({ title, backHref, meta }: PageHeaderProps) {
  return (
    <header className="mb-6">
      {backHref && (
        <Link
          href={backHref}
          className="inline-flex items-center text-sm text-ink mb-3 hover:text-muted transition-colors"
        >
          <span aria-hidden="true">← </span>
          <span>Kembali</span>
        </Link>
      )}
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">{title}</h1>
        {meta && <div className="text-sm text-muted">{meta}</div>}
      </div>
    </header>
  );
}
