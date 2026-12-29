import type { ButtonHTMLAttributes } from 'react';

interface SecondaryButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
}

export function SecondaryButton({ children, className = '', ...props }: SecondaryButtonProps) {
  return (
    <button
      className={`w-full px-4 py-3 bg-bg text-ink font-medium border border-line rounded-md transition-colors hover:bg-line disabled:opacity-50 disabled:cursor-not-allowed min-h-[44px] ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
