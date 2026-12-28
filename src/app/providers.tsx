import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { MotionConfig } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { soundEngine, type SoundEffect } from '@/lib/audio/SoundEngine';
import { GyroscopeCursor } from '@/components/GyroscopeCursor';

// Single global GSAP plugin registration
gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

export type { SoundEffect };

export interface AudioContextValue {
  muted: boolean;
  toggleMute: () => void;
  play: (sound: SoundEffect, intensity?: number) => void;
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
 * - Zero-dependency procedural Web Audio SoundEngine with localStorage persistence
 * - Framer Motion root reducedMotion="user" config
 */
export function AppProviders({ children }: { children: React.ReactNode }) {
  const reducedMotion = useReducedMotion();
  const [lenisInstance, setLenisInstance] = useState<Lenis | null>(null);
  const [muted, setMuted] = useState<boolean>(() => soundEngine.isMuted());

  useEffect(() => soundEngine.subscribe(setMuted), []);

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
    soundEngine.toggleMute();
  }, []);

  const play = useCallback((sound: SoundEffect, intensity?: number) => {
    soundEngine.play(sound, intensity);
  }, []);

  const audioValue = useMemo<AudioContextValue>(
    () => ({ muted, toggleMute, play }),
    [muted, toggleMute, play],
  );

  return (
    <MotionConfig reducedMotion="user">
      <AudioContext.Provider value={audioValue}>
        <LenisContext.Provider value={lenisInstance}>
          {children}
          <GyroscopeCursor color="#3b21ff" outlineColor="#fff8fa" />
        </LenisContext.Provider>
      </AudioContext.Provider>
    </MotionConfig>
  );
}
