import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useAudio } from '@/hooks/useAudio';
import { motionPresets } from '@/lib/motion/presets';

const ROUTES = [
  { to: '/', label: 'Desk' },
  { to: '/work', label: 'Work' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
] as const;

export interface SectionNavProps {
  /** Use dark chrome on dark routes like /work */
  tone?: 'light' | 'dark';
}

/**
 * Route-aware single-line editorial header + accessible mobile drawer (>= 44x44px targets).
 * Persists nothing external; plays subtle Web Audio hoverTick / mechClick cues when unmuted.
 */
export function SectionNav({ tone = 'light' }: SectionNavProps) {
  const { pathname } = useLocation();
  const { play } = useAudio();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isDark = tone === 'dark';
  const surfaceClass = isDark
    ? 'border-[#33333b] bg-[#141417]/95 text-[#ededea]'
    : 'border-[#0b0b0f]/20 bg-[#f4f1ea]/94 text-[#0b0b0f]';

  const isActive = (to: string) =>
    to === '/' ? pathname === '/' : pathname === to || (to === '/work' && pathname.startsWith('/projects/'));

  return (
    <>
      {/* Desktop single-line nav pill */}
      <nav
        aria-label="Primary navigation"
        className={`fixed left-5 top-5 z-[var(--z-hud)] hidden items-center gap-0.5 border px-1.5 py-1 shadow-[var(--shadow-paper-low)] md:inline-flex ${surfaceClass}`}
      >
        {ROUTES.map((item) => {
          const active = isActive(item.to);
          return (
            <Link
              key={item.to}
              to={item.to}
              onMouseEnter={() => play('hoverTick')}
              onClick={() => play('click')}
              aria-current={active ? 'page' : undefined}
              className={`font-mono-label relative px-3 py-1.5 text-[0.64rem] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1f4fd8] focus-visible:outline-offset-1 ${
                active
                  ? isDark
                    ? 'bg-[#ededea] text-[#0e0e10]'
                    : 'bg-[#0b0b0f] text-[#f4f1ea]'
                  : isDark
                    ? 'text-[#c9c9cf] hover:bg-[#23232a] hover:text-[#ededea]'
                    : 'text-[#2c2c34] hover:bg-[#e5dfd2]'
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Mobile menu button (>= 44x44px touch target) */}
      <button
        type="button"
        onClick={() => {
          play(drawerOpen ? 'click' : 'modalOpen');
          setDrawerOpen((o) => !o);
        }}
        aria-expanded={drawerOpen}
        aria-label={drawerOpen ? 'Close navigation menu' : 'Open navigation menu'}
        className={`font-mono-label fixed left-4 top-4 z-[var(--z-hud)] inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center border px-3 text-[0.64rem] font-bold shadow-[var(--shadow-paper-low)] md:hidden ${surfaceClass}`}
      >
        {drawerOpen ? 'CLOSE' : 'MENU'}
      </button>

      {/* Mobile accessible slide-over drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[75] bg-[#0b0b0f]/50 md:hidden"
            onClick={() => setDrawerOpen(false)}
          >
            <motion.nav
              aria-label="Mobile navigation"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={motionPresets.editorialSettle}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-[78vw] max-w-[300px] flex-col justify-between border-r border-[#0b0b0f]/20 bg-[#f4f1ea] p-6 text-[#0b0b0f] shadow-2xl"
            >
              <div>
                <p className="font-mono-label text-[0.64rem] font-bold text-[#666670]">
                  JK · Desk Index
                </p>
                <ul className="mt-8 space-y-2">
                  {ROUTES.map((item) => {
                    const active = isActive(item.to);
                    return (
                      <li key={item.to}>
                        <Link
                          to={item.to}
                          onClick={() => {
                            play('click');
                            setDrawerOpen(false);
                          }}
                          className={`font-display flex min-h-[48px] items-center justify-between border-b border-[#0b0b0f]/12 px-2 text-2xl font-black ${
                            active ? 'text-[#1f4fd8]' : 'text-[#0b0b0f]'
                          }`}
                        >
                          <span>{item.label}</span>
                          <span className="font-mono-label text-[0.64rem]">→</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
              <p className="font-mono-label text-[0.6rem] text-[#666670]">
                Jagetheswaren K. · V3
              </p>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
