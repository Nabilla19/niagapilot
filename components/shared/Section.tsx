import type { CSSProperties, ReactNode } from 'react';

interface SectionProps {
  title?: string;
  meta?: ReactNode;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  variant?: 'panel' | 'list';
}

export function Section({
  title,
  meta,
  children,
  className = '',
  style,
  variant = 'panel',
}: SectionProps) {
  const radius = variant === 'list' ? 'rounded-[12px]' : 'rounded-[20px]';
  return (
    <section
      style={style}
      className={`bg-surface border border-line ${radius} p-4 lg:p-5 ${className}`}
    >
      {(title || meta) && (
        <div className="flex items-baseline justify-between gap-3 mb-3">
          {title && (
            <h2 className="font-display text-[17px] font-bold tracking-tight text-ink">
              {title}
            </h2>
          )}
          {meta && <span className="text-[13px] text-muted">{meta}</span>}
        </div>
      )}
      {children}
    </section>
  );
}
