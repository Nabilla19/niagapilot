import type { ReactNode } from 'react';

interface RowProps {
  label: string;
  value: ReactNode;
  strong?: boolean;
}

export function Row({ label, value, strong }: RowProps) {
  return (
    <div className="flex justify-between py-2 text-sm">
      <span className={strong ? 'font-semibold' : 'text-muted'}>{label}</span>
      <span className={`${strong ? 'font-semibold' : ''} tabular-nums text-right`}>
        {value}
      </span>
    </div>
  );
}
