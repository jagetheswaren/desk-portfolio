import type { ReactNode } from 'react';

export interface FolderProps {
  label: string;
  children?: ReactNode;
  className?: string;
}

export function Folder({ label, children, className = '' }: FolderProps) {
  return (
    <div className={`relative bg-[var(--color-manila)] p-6 shadow-[var(--shadow-paper-mid)] ${className}`}>
      <span className="font-mono-label mb-3 inline-block bg-[var(--color-manila-dark)] px-2.5 py-1 text-[length:var(--fs-xs)] text-[var(--color-ink)]">
        {label}
      </span>
      {children}
    </div>
  );
}
