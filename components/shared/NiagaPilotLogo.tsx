import type { CSSProperties } from 'react';

interface NiagaPilotLogoProps {
  size?: number;
  className?: string;
}

export function NiagaPilotLogo({ size = 32, className = '' }: NiagaPilotLogoProps) {
  return (
    <svg
      className={`np-logo shrink-0 ${className}`}
      width={size}
      height={size}
      viewBox="8 4 84 84"
      aria-hidden="true"
    >
      <rect x="16" y="60" width="20" height="20" rx="6" fill="var(--cream)" style={{ '--i': 0 } as CSSProperties} />
      <rect x="40" y="60" width="20" height="20" rx="6" fill="var(--cream)" style={{ '--i': 1 } as CSSProperties} />
      <rect x="64" y="60" width="20" height="20" rx="6" fill="var(--cream)" style={{ '--i': 2 } as CSSProperties} />
      <rect x="40" y="36" width="20" height="20" rx="6" fill="var(--cream)" style={{ '--i': 3 } as CSSProperties} />
      <rect x="64" y="36" width="20" height="20" rx="6" fill="var(--cream)" style={{ '--i': 4 } as CSSProperties} />
      <rect x="64" y="12" width="20" height="20" rx="6" fill="var(--lime)" style={{ '--i': 5 } as CSSProperties} />
    </svg>
  );
}
