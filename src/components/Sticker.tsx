import type { ReactNode } from 'react';

export interface StickerProps {
  children: ReactNode;
  className?: string;
}

export function Sticker({ children, className = '' }: StickerProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 border-[3px] border-[var(--color-paper-edge)] bg-[var(--color-paper)] px-2.5 py-1 shadow-[var(--shadow-sticker)] ${className}`}
    >
      {children}
    </span>
  );
}
