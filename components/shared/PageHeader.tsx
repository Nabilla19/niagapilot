import Link from 'next/link';
import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  backHref?: string;
  backLabel?: string;
  meta?: ReactNode;
  aside?: ReactNode;
}

export function PageHeader({
  title,
  subtitle,
  backHref,
  backLabel = 'Kembali',
  meta,
  aside,
}: PageHeaderProps) {
  return (
    <header className="bg-forest text-cream rounded-b-[28px] px-5 pt-3 pb-6 lg:px-10 lg:pt-7 lg:pb-8">
      <div className="max-w-[1280px] mx-auto">
        {backHref && (
          <Link
            href={backHref}
            className="inline-flex items-center gap-1.5 text-sm text-cream/85 hover:text-cream mb-3 py-1 transition-colors"
          >
            <span aria-hidden="true">←</span>
            <span>{backLabel}</span>
          </Link>
        )}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
          <div className="min-w-0">
            {subtitle && (
              <p className="text-sm text-cream/80 mb-1">{subtitle}</p>
            )}
            <h1 className="font-display text-2xl lg:text-[30px] font-bold leading-tight tracking-tight">
              {title}
            </h1>
            {meta && <div className="text-sm text-cream/80 mt-1.5">{meta}</div>}
          </div>
          {aside && <div className="shrink-0">{aside}</div>}
        </div>
      </div>
    </header>
  );
}
