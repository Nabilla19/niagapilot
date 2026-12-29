interface StatusTextProps {
  tone: 'pending' | 'danger' | 'ok' | 'neutral';
  label: string;
}

export function StatusText({ tone, label }: StatusTextProps) {
  const colorClass = {
    pending: 'text-pending',
    danger: 'text-danger',
    ok: 'text-ok',
    neutral: 'text-muted',
  }[tone];

  return (
    <span className={`inline-flex items-center gap-1.5 text-sm ${colorClass}`}>
      <span
        className="w-1.5 h-1.5 rounded-full"
        style={{
          backgroundColor:
            tone === 'pending'
              ? 'var(--pending)'
              : tone === 'danger'
              ? 'var(--danger)'
              : tone === 'ok'
              ? 'var(--ok)'
              : 'var(--muted)',
        }}
        aria-hidden="true"
      />
      {label}
    </span>
  );
}
