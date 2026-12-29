import type { ReactNode } from 'react';

interface RowProps {
  label: string;
  value: ReactNode;
  strong?: boolean;
}

export function Row({ label, value, strong }: RowProps) {
  return (
    <div className="flex justify-between items-baseline gap-3 py-2.5 text-sm border-t border-line/60 first:border-t-0">
      <span className={strong ? 'font-semibold text-ink' : 'text-muted'}>{label}</span>
      <span className={`${strong ? 'font-semibold text-ink' : 'text-ink'} tabular-nums text-right`}>
        {value}
      </span>
    </div>
  );
}
