export interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  if (!message) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="paper-sheet font-mono-label fixed bottom-6 left-1/2 z-[var(--z-toast)] -translate-x-1/2 -rotate-1 border border-[var(--color-ink)] px-4 py-2 text-[length:var(--fs-xs)] text-[var(--color-ink)]"
    >
      {message}
    </div>
  );
}
