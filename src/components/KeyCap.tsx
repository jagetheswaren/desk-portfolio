import type { ReactNode } from 'react';

export interface KeyCapProps {
  children: ReactNode;
  onPress?: () => void;
  className?: string;
  ariaLabel?: string;
}

export function KeyCap({ children, onPress, className = '', ariaLabel }: KeyCapProps) {
  return (
    <button
      type="button"
      onClick={onPress}
      aria-label={ariaLabel}
      className={`font-mono-label inline-flex cursor-pointer items-center justify-center border border-[var(--color-ink)] bg-[var(--color-paper)] px-4 py-2 text-[var(--text-xs)] text-[var(--color-ink)] shadow-[0_4px_0_var(--color-ink)] transition-transform duration-100 active:translate-y-[3px] active:shadow-[0_1px_0_var(--color-ink)] ${className}`}
    >
      {children}
    </button>
  );
}
