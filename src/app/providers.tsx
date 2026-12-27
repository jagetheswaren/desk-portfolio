import React, { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionConfig } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';

// Single global GSAP ScrollTrigger registration
gsap.registerPlugin(ScrollTrigger);

export type SoundEffect = 'click' | 'tear' | 'rustle' | 'peel' | 'scanner' | 'stamp';

export interface AudioContextValue {
  muted: boolean;
  toggleMute: () => void;
  play: (sound: SoundEffect) => void;
}

export const LenisContext = createContext<Lenis | null>(null);
export const AudioContext = createContext<AudioContextValue>({
  muted: true,
  toggleMute: () => {},
  play: () => {},
});

/**
 * Global application providers:
 * - Single Lenis smooth-scroll instance wired to GSAP ScrollTrigger via one ticker
 * - Audio controller (muted by default, ready for CC0 audio clips in Phase 1)
 * - Framer Motion reduced-motion respect
 */
export function AppProviders({ children }: { children: React.ReactNode }) {
  const reducedMotion = useReducedMotion();
  const [lenisInstance, setLenisInstance] = useState<Lenis | null>(null);
  const [muted, setMuted] = useState(true);
  const audioCtxRef = useRef<globalThis.AudioContext | null>(null);

  useEffect(() => {
    if (reducedMotion) {
      setLenisInstance(null);
      return;
    }

    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
      touchMultiplier: 1.2,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const raf = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    setLenisInstance(lenis);

    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
      setLenisInstance(null);
    };
  }, [reducedMotion]);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      if (!next && typeof window !== 'undefined' && !audioCtxRef.current) {
        const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof globalThis.AudioContext }).webkitAudioContext;
        if (Ctx) audioCtxRef.current = new Ctx();
      }
      if (!next && audioCtxRef.current?.state === 'suspended') {
        void audioCtxRef.current.resume();
      }
      return next;
    });
  }, []);

  const play = useCallback(
    (_sound: SoundEffect) => {
      if (muted) return;
      // Full Howler/WebAudio sound playback wired in Phase 1 once CC0 clips are fetched.
    },
    [muted],
  );

  const audioValue = useMemo<AudioContextValue>(
    () => ({ muted, toggleMute, play }),
    [muted, toggleMute, play],
  );

  return (
    <MotionConfig reducedMotion="user">
      <AudioContext.Provider value={audioValue}>
        <LenisContext.Provider value={lenisInstance}>{children}</LenisContext.Provider>
      </AudioContext.Provider>
    </MotionConfig>
  );
}
