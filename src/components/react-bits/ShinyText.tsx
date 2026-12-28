import type { ReactNode } from 'react';

export interface ShinyTextProps {
  children: ReactNode;
  className?: string;
}

/**
 * Restrained matte foil-stamp text treatment (vendored React Bits primitive).
 * Uses subtle ink contrast rather than animated rainbow gradients.
 */
export function ShinyText({ children, className = '' }: ShinyTextProps) {
  return (
    <span className={`inline-block tracking-[0.08em] ${className}`}>
      {children}
    </span>
  );
}
