/**
 * Zero-dependency procedural Web Audio API sound synthesizer.
 * - Unlocks AudioContext strictly on first user gesture (pointerdown/keydown).
 * - Persists mute preference in localStorage ('jk-sound-muted').
 * - Defaults safely to muted on first visit to respect browser autoplay policies.
 */

export type SoundEffect =
  | 'click'
  | 'hoverTick'
  | 'tear'
  | 'rustle'
  | 'peel'
  | 'scanner'
  | 'stamp'
  | 'badgeSwish'
  | 'copyChime'
  | 'modalOpen';

const STORAGE_KEY = 'jk-sound-muted';

function readStoredMute(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const val = window.localStorage.getItem(STORAGE_KEY);
    if (val === '0' || val === 'false') return false;
    return true;
  } catch {
    return true;
  }
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted: boolean = readStoredMute();
  private lastHoverAt = 0;
  private lastSwishAt = 0;
  private listeners = new Set<(muted: boolean) => void>();

  constructor() {
    if (typeof window !== 'undefined') {
      const unlock = () => {
        this.ensureContext();
        window.removeEventListener('pointerdown', unlock);
        window.removeEventListener('keydown', unlock);
      };
      window.addEventListener('pointerdown', unlock, { passive: true, once: true });
      window.addEventListener('keydown', unlock, { passive: true, once: true });
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public subscribe(fn: (muted: boolean) => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  public setMuted(next: boolean): void {
    this.muted = next;
    try {
      window.localStorage.setItem(STORAGE_KEY, next ? '1' : '0');
    } catch {
      // ignore storage errors
    }
    if (!next) {
      this.ensureContext();
      this.play('click');
    }
    this.listeners.forEach((fn) => fn(this.muted));
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      this.ctx = new Ctx();
      // Pre-allocate 1 second of white noise for zero-alloc Foley bursts
      const length = this.ctx.sampleRate;
      const buf = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
      this.noiseBuffer = buf;
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public play(sound: SoundEffect, intensity = 1): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const amp = Math.max(0.15, Math.min(1.4, intensity));

    switch (sound) {
      case 'hoverTick': {
        if (performance.now() - this.lastHoverAt < 55) return;
        this.lastHoverAt = performance.now();
        this.noiseBurst(ctx, now, 0.014, 2400, 1.8, 0.03 * amp);
        break;
      }
      case 'click': {
        // Dual-oscillator tactile mechanical switch snap
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(195, now);
        osc.frequency.exponentialRampToValueAtTime(62, now + 0.048);
        gain.gain.setValueAtTime(0.065 * amp, now);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.06);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.065);
        this.noiseBurst(ctx, now, 0.012, 3200, 2.2, 0.045 * amp);
        break;
      }
      case 'copyChime': {
        // Warm low-pass harmonic confirmation chime
        [523.25, 659.25].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const filter = ctx.createBiquadFilter();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + idx * 0.055);
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(1800, now);
          gain.gain.setValueAtTime(0.0001, now + idx * 0.055);
          gain.gain.linearRampToValueAtTime(0.055 * amp, now + idx * 0.055 + 0.014);
          gain.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.055 + 0.24);
          osc.connect(filter).connect(gain).connect(ctx.destination);
          osc.start(now + idx * 0.055);
          osc.stop(now + idx * 0.055 + 0.26);
        });
        break;
      }
      case 'modalOpen': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(240, now);
        osc.frequency.exponentialRampToValueAtTime(360, now + 0.16);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.035 * amp, now + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.22);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.24);
        break;
      }
      case 'badgeSwish': {
        if (performance.now() - this.lastSwishAt < 180) return;
        this.lastSwishAt = performance.now();
        this.noiseBurst(ctx, now, 0.11, 680 + amp * 360, 0.9, 0.032 * amp);
        break;
      }
      case 'rustle': {
        this.noiseBurst(ctx, now, 0.14, 1500, 0.7, 0.038 * amp);
        break;
      }
      case 'peel': {
        this.noiseBurst(ctx, now, 0.16, 2100, 1.2, 0.036 * amp);
        break;
      }
      case 'tear': {
        this.noiseBurst(ctx, now, 0.28, 1200, 0.6, 0.065 * amp);
        this.noiseBurst(ctx, now + 0.11, 0.22, 1850, 0.8, 0.052 * amp);
        break;
      }
      case 'stamp': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(48, now + 0.11);
        gain.gain.setValueAtTime(0.095 * amp, now);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.13);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.14);
        this.noiseBurst(ctx, now, 0.045, 780, 1.1, 0.05 * amp);
        break;
      }
      case 'scanner': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(118, now);
        osc.frequency.linearRampToValueAtTime(126, now + 0.45);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.024 * amp, now + 0.08);
        gain.gain.linearRampToValueAtTime(0.02 * amp, now + 0.55);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.72);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.75);
        break;
      }
    }
  }

  private noiseBurst(
    ctx: AudioContext,
    startTime: number,
    duration: number,
    freq: number,
    q: number,
    peakGain: number,
  ): void {
    if (!this.noiseBuffer) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq, startTime);
    filter.Q.setValueAtTime(q, startTime);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + Math.min(0.008, duration * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);
    src.connect(filter).connect(gain).connect(ctx.destination);
    const offset = Math.random() * 0.4;
    src.start(startTime, offset, duration + 0.02);
  }
}

export const soundEngine = new SoundEngine();
