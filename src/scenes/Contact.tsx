import { profile } from '@/data/profile';

/**
 * Scene 7 — Contact keyboard (Phase 0 scaffold; built in Phase 5).
 */
export function ContactScene() {
  return (
    <footer
      id="scene-contact"
      aria-label="Scene 7: Contact"
      className="relative flex min-h-[70vh] w-full flex-col justify-between bg-[var(--color-ink)] px-6 py-20 text-[var(--color-paper)] sm:px-12"
    >
      <p className="font-mono-label text-[length:var(--fs-xs)] text-[var(--color-paper)]/60">
        Scene 07 · Contact Keyboard
      </p>
      <div>
        <p className="font-display text-[clamp(1.75rem,4vw,3.25rem)] font-black">
          {profile.email}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          {profile.socials.map((social) => (
            <span
              key={social.id}
              className="font-mono-label border border-[var(--color-paper)]/30 px-3 py-1.5 text-[length:var(--fs-xs)]"
            >
              {social.label}
            </span>
          ))}
        </div>
      </div>
      <p className="font-mono-label text-[length:var(--fs-xs)] text-[var(--color-paper)]/50">
        {profile.name} · {profile.location}
      </p>
    </footer>
  );
}
