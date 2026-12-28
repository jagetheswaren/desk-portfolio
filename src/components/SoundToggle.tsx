import { useAudio } from '@/hooks/useAudio';

export interface SoundToggleProps {
  tone?: 'light' | 'dark';
}

/**
 * Shared corner mute/unmute toggle using a crisp monochrome speaker SVG (no emoji).
 * State persists in localStorage via SoundEngine.
 */
export function SoundToggle({ tone = 'light' }: SoundToggleProps) {
  const { muted, toggleMute } = useAudio();
  const dark = tone === 'dark';

  return (
    <button
      type="button"
      onClick={toggleMute}
      aria-pressed={!muted}
      aria-label={muted ? 'Sound: Off, unmute desk effects' : 'Sound: On, mute desk effects'}
      className={`font-mono-label fixed right-4 top-4 z-[var(--z-hud)] inline-flex min-h-[44px] cursor-pointer items-center gap-2 border px-3 py-1.5 text-[length:var(--fs-xs)] font-medium shadow-[var(--shadow-paper-low)] transition-transform duration-150 active:translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1f4fd8] focus-visible:outline-offset-2 md:right-5 md:top-5 md:min-h-0 ${
        dark
          ? 'border-[#33333b] bg-[#141417]/95 text-[#ededea]'
          : 'border-[var(--color-ink)] bg-[var(--color-paper)] text-[var(--color-ink)]'
      }`}
    >
      <svg
        width="13"
        height="13"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M11 5 6 9H2v6h4l5 4V5Z" />
        {muted ? (
          <>
            <line x1="22" y1="9" x2="16" y2="15" />
            <line x1="16" y1="9" x2="22" y2="15" />
          </>
        ) : (
          <>
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
          </>
        )}
      </svg>
      <span>{muted ? 'SOUND: OFF' : 'SOUND: ON'}</span>
    </button>
  );
}
