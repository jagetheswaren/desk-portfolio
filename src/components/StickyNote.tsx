import type { ReactNode } from 'react';

export interface StickyNoteProps {
  children: ReactNode;
  tone?: 'yellow' | 'mint' | 'coral';
  className?: string;
}

const toneMap = {
  yellow: 'bg-[var(--color-sticky-yellow)]',
  mint: 'bg-[var(--color-sticky-mint)]',
  coral: 'bg-[var(--color-sticky-coral)]',
};

export function StickyNote({ children, tone = 'yellow', className = '' }: StickyNoteProps) {
  return (
    <aside className={`p-5 text-[var(--color-ink)] shadow-[var(--shadow-paper-mid)] ${toneMap[tone]} ${className}`}>
      {children}
    </aside>
  );
}
