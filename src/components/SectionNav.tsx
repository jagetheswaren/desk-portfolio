import { useLenis } from '@/hooks/useLenis';

const NAV_ITEMS = [
  { id: 'scene-about-desk', label: 'About' },
  { id: 'scene-projects', label: 'Projects' },
  { id: 'scene-timeline', label: 'Timeline' },
  { id: 'scene-scanner', label: 'Resume' },
  { id: 'scene-contact', label: 'Contact' },
] as const;

/**
 * Compact, restrained top-left section index bar matching the archival desk aesthetic.
 * Hidden on narrow mobile viewports to keep the header clutter-free.
 */
export function SectionNav() {
  const lenis = useLenis();

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (lenis) {
      lenis.scrollTo(el, { duration: 1.05 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <nav
      aria-label="Desk sections"
      className="fixed left-5 top-5 z-[var(--z-hud)] hidden items-center gap-0.5 border border-[var(--color-ink)]/20 bg-[var(--color-paper)]/92 px-1.5 py-1 shadow-[var(--shadow-paper-low)] md:inline-flex"
    >
      {NAV_ITEMS.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => scrollToSection(item.id)}
          className="font-mono-label cursor-pointer px-2.5 py-1 text-[0.62rem] font-medium text-[var(--color-ink)] transition-colors hover:bg-[var(--color-paper-warm)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent-about)] focus-visible:outline-offset-1"
        >
          {item.label}
        </button>
      ))}
    </nav>
  );
}
