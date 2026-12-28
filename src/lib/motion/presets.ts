import type { Transition } from 'framer-motion';

/**
 * Unified spring & easing tokens across every Framer Motion interaction.
 */
export const motionPresets = {
  /** Snappy mechanical button press / keycap snap */
  tactilePress: {
    type: 'spring',
    stiffness: 520,
    damping: 28,
    mass: 0.8,
  } satisfies Transition,

  /** Calm editorial settle curve matching paper mass */
  editorialSettle: {
    duration: 0.65,
    ease: [0.22, 1, 0.36, 1] as const,
  } satisfies Transition,

  /** Physical tilt frame spring */
  cardTilt: {
    type: 'spring',
    stiffness: 300,
    damping: 22,
    mass: 0.9,
  } satisfies Transition,

  /** Fast tab / filter pill switch */
  layoutSwitch: {
    type: 'spring',
    stiffness: 420,
    damping: 32,
  } satisfies Transition,
};
