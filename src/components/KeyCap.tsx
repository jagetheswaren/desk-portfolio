import type { ReactNode } from 'react';

export interface KeyCapProps {
  children: ReactNode;
  onPress?: () => void;
  href?: string;
  target?: string;
  rel?: string;
  className?: string;
  ariaLabel?: string;
}

const KEYCAP_CLASSES =
  'font-mono-label inline-flex cursor-pointer items-center justify-center border border-[var(--color-ink)] bg-[var(--color-paper)] px-4 py-2 text-[length:var(--fs-xs)] text-[var(--color-ink)] shadow-[0_4px_0_var(--color-ink)] transition-transform duration-100 active:translate-y-[4px] active:shadow-[0_0px_0_var(--color-ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent-projects)] focus-visible:outline-offset-2';

export function KeyCap({
  children,
  onPress,
  href,
  target,
  rel,
  className = '',
  ariaLabel,
}: KeyCapProps) {
  if (href) {
    const safeRel =
      target === '_blank'
        ? rel
          ? Array.from(new Set([...rel.split(/\s+/), 'noopener', 'noreferrer'])).join(' ')
          : 'noopener noreferrer'
        : rel;
    return (
      <a
        href={href}
        target={target}
        rel={safeRel}
        onClick={onPress}
        aria-label={ariaLabel}
        className={`${KEYCAP_CLASSES} ${className}`}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={onPress}
      aria-label={ariaLabel}
      className={`${KEYCAP_CLASSES} ${className}`}
    >
      {children}
    </button>
  );
}
