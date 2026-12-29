interface StatusTextProps {
  tone: 'pending' | 'danger' | 'ok' | 'neutral';
  label: string;
}

const TONE_MAP = {
  pending: { text: 'text-pending', dot: 'bg-pending' },
  danger: { text: 'text-danger', dot: 'bg-danger' },
  ok: { text: 'text-ok', dot: 'bg-ok' },
  neutral: { text: 'text-muted', dot: 'bg-muted' },
} as const;

export function StatusText({ tone, label }: StatusTextProps) {
  const styles = TONE_MAP[tone];

  return (
    <span className={`inline-flex items-center gap-1.5 text-sm font-medium ${styles.text}`}>
      <span className={`w-2 h-2 rounded-full ${styles.dot}`} aria-hidden="true" />
      {label}
    </span>
  );
}
