import type { ReactNode } from 'react';

export interface LaptopFrameProps {
  children: ReactNode;
  className?: string;
}

export function LaptopFrame({ children, className = '' }: LaptopFrameProps) {
  return (
    <div className={`border-2 border-[var(--color-ink)] bg-[var(--color-ink)] p-3 shadow-[var(--shadow-paper-high)] ${className}`}>
      <div className="overflow-hidden bg-[var(--color-paper)]">{children}</div>
    </div>
  );
}
