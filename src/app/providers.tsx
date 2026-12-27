import React, { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { MotionConfig } from 'framer-motion';
import { Howl, Howler } from 'howler';
import { useReducedMotion } from '@/hooks/useReducedMotion';

// Single global GSAP plugin registration
gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

export type SoundEffect = 'click' | 'tear' | 'rustle' | 'peel' | 'scanner' | 'stamp';

const SOUND_FILES: Record<SoundEffect, { src: string; volume: number }> = {
  click: { src: '/audio/click.mp3', volume: 0.45 },
  rustle: { src: '/audio/rustle.mp3', volume: 0.35 },
  tear: { src: '/audio/tear.mp3', volume: 0.5 },
  peel: { src: '/audio/peel.mp3', volume: 0.38 },
  scanner: { src: '/audio/scanner.mp3', volume: 0.28 },
  stamp: { src: '/audio/stamp.mp3', volume: 0.5 },
};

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
 * - Howler audio controller (muted by default; clips lazy-load on first unmute)
 * - Framer Motion reduced-motion respect
 */
export function AppProviders({ children }: { children: React.ReactNode }) {
  const reducedMotion = useReducedMotion();
  const [lenisInstance, setLenisInstance] = useState<Lenis | null>(null);
  const [muted, setMuted] = useState(true);
  const soundsRef = useRef<Partial<Record<SoundEffect, Howl>>>({});

  useEffect(() => {
    Howler.mute(muted);
  }, [muted]);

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

  const getSound = useCallback((sound: SoundEffect): Howl => {
    const existing = soundsRef.current[sound];
    if (existing) return existing;
    const cfg = SOUND_FILES[sound];
    const howl = new Howl({
      src: [cfg.src],
      volume: cfg.volume,
      preload: true,
    });
    soundsRef.current[sound] = howl;
    return howl;
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      Howler.mute(next);
      if (!next) {
        // Give crisp immediate feedback when enabling sound
        getSound('click').play();
      }
      return next;
    });
  }, [getSound]);

  const play = useCallback(
    (sound: SoundEffect) => {
      if (muted) return;
      getSound(sound).play();
    },
    [muted, getSound],
  );

  useEffect(() => {
    const sounds = soundsRef.current;
    return () => {
      Object.values(sounds).forEach((howl) => howl?.unload());
    };
  }, []);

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
