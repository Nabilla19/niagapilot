interface MoneyProps {
  value: number;
}

export function Money({ value }: MoneyProps) {
  const formatted = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);

  return <span className="tabular-nums">{formatted}</span>;
}
