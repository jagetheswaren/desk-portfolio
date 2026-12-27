import type { ReactNode } from 'react';

export interface PaperStripProps {
  children: ReactNode;
  className?: string;
}

export function PaperStrip({ children, className = '' }: PaperStripProps) {
  return (
    <div
      className={`paper-sheet inline-block px-3 py-1.5 text-[var(--color-ink)] ${className}`}
    >
      {children}
    </div>
  );
}
