import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type CSSProperties,
  type ReactNode,
} from 'react';

export interface TerminalRainHandle {
  /** Release a cascading column burst at fractional coordinates (0..1, 0..1). */
  burst: (x?: number, y?: number) => void;
}

export interface TerminalRainProps {
  /** Colour of the falling trails and colour of the bright glyph leading each stream. */
  colors?: [string, string];
  /** Colour behind the rain. */
  backgroundColor?: string;
  /** glow adds light for dark backgrounds; ink prints coloured glyphs for light ones; auto picks from background brightness. */
  mode?: 'auto' | 'glow' | 'ink';
  /** Characters the streams are made of. */
  glyphs?: string;
  /** Font used to draw the glyphs (should already be loaded on the page). */
  fontFamily?: string;
  /** Height of the glyphs in pixels. */
  glyphSize?: number;
  /** Horizontal gap between columns, from 0.6 (packed) to 3 (sparse). */
  spacing?: number;
  /** Share of columns carrying a stream at any moment, from 0 to 1. */
  density?: number;
  /** Length of each stream's fading trail, in glyphs. */
  trail?: number;
  /** Fall speed multiplier. */
  speed?: number;
  /** How much fall speed varies between columns, from 0 to 1. */
  variance?: number;
  /** Tilt of the rain in degrees, as if blown by wind. */
  angle?: number;
  /** How often glyphs in the trails change character, from 0 to 1. */
  shuffle?: number;
  /** Draw every glyph mirrored horizontally. */
  mirror?: boolean;
  /** Visibility of a second, smaller and slower background layer of rain, from 0 to 1. */
  depth?: number;
  /** Soft bloom around bright glyphs, from 0 to 3. */
  glow?: number;
  /** Overall exposure multiplier. */
  intensity?: number;
  /** Respond to pointer movement and clicks. */
  interactive?: boolean;
  /** Time slows around the pointer. */
  bulletTime?: boolean;
  /** Radius of the slowed zone around the pointer, in pixels. */
  slowRadius?: number;
  /** How much time slows at the centre of the zone, from 0 to 1. */
  slowStrength?: number;
  /** Clicking releases a cascade of new streams fanning outward from the click point. */
  clickBurst?: boolean;
  /** How many columns a click cascade spans, from 0 to 3. */
  burstSize?: number;
  /** Freeze the rain. Reduced-motion users always get a still frame. */
  paused?: boolean;
  /** Resolution scale from 0.25 to 1. */
  quality?: number;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

const DEFAULT_TAMIL_GLYPHS =
  'அஆஇஈஉஊஎஏஐஒஓஔகஙசஞடணதநபமயரலவழளறனஜஷஸஹ01{}/;+<>:';

interface StreamDrop {
  colX: number;
  y: number;
  speedMul: number;
  trailLen: number;
  fontSize: number;
  layer: 0 | 1; // 0 = distant depth layer, 1 = foreground primary layer
  glyphs: string[];
  shuffleAccum: number;
  alpha: number;
  active: boolean;
  delay: number;
  boost: number; // extra luminance on click-burst streams
}

interface BurstWave {
  cx: number;
  cy: number;
  age: number;
  maxRadius: number;
  nextColTriggered: Set<number>;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.trim().replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const n = Number.parseInt(full, 16);
  if (Number.isNaN(n)) return [38, 175, 255];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function relativeLuminance(rgb: [number, number, number]): number {
  const [r, g, b] = rgb.map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function splitGlyphPool(raw: string): string[] {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const seg = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    const list = Array.from(seg.segment(raw), (s) => s.segment).filter((c) => c.trim().length > 0);
    if (list.length > 0) return list;
  }
  const fallback = Array.from(raw).filter((c) => c.trim().length > 0);
  return fallback.length > 0 ? fallback : Array.from(DEFAULT_TAMIL_GLYPHS);
}

/**
 * Custom full-featured open-source Terminal Rain canvas background.
 * Supports layered depth, Tamil/custom grapheme pools, auto/glow/ink modes,
 * wind tilt, mirror mode, bullet-time pointer slowdown, click-burst cascades,
 * reduced-motion static frame, and imperative ref.burst(x, y).
 */
export const TerminalRain = forwardRef<TerminalRainHandle, TerminalRainProps>(function TerminalRain(
  {
    colors = ['#9D7BFF', '#FFD6F5'],
    backgroundColor = '#0A0A0A',
    mode = 'auto',
    glyphs = DEFAULT_TAMIL_GLYPHS,
    fontFamily = 'system-ui, ui-monospace, SFMono-Regular, monospace',
    glyphSize = 18,
    spacing = 1,
    density = 0.45,
    trail = 16,
    speed = 1,
    variance = 0.5,
    angle = 0,
    shuffle = 0.35,
    mirror = false,
    depth = 0.6,
    glow = 0.22,
    intensity = 1,
    interactive = true,
    bulletTime = true,
    slowRadius = 170,
    slowStrength = 0.6,
    clickBurst = true,
    burstSize = 1,
    paused = false,
    quality = 1,
    children,
    className = '',
    style,
  },
  ref,
) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const burstTriggerRef = useRef<(fx?: number, fy?: number) => void>(() => {});
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  const primaryHex = colors[0];
  const leadHex = colors[1];

  useImperativeHandle(ref, () => ({
    burst: (x = 0.5, y = 0.25) => burstTriggerRef.current(x, y),
  }));

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas || typeof window === 'undefined') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bgRgb = hexToRgb(backgroundColor);
    const resolvedMode: 'glow' | 'ink' =
      mode === 'auto' ? (relativeLuminance(bgRgb) < 0.45 ? 'glow' : 'ink') : mode;
    const isGlow = resolvedMode === 'glow';

    const [pr, pg, pb] = hexToRgb(primaryHex);
    const [lr, lg, lb] = hexToRgb(leadHex);
    const dr = Math.round(pr * 0.35);
    const dg = Math.round(pg * 0.45);
    const db = Math.round(pb * 0.65);

    const pool = splitGlyphPool(glyphs);
    const pick = () => pool[Math.floor(Math.random() * pool.length)] ?? 'அ';
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const safeGlyphSize = clamp(glyphSize, 10, 42);
    const safeSpacing = clamp(spacing, 0.6, 3);
    const safeDensity = clamp(density, 0, 1);
    const safeTrail = Math.max(4, Math.round(trail));
    const safeVariance = clamp(variance, 0, 1);
    const safeShuffle = clamp(shuffle, 0, 1);
    const safeDepth = clamp(depth, 0, 1);
    const safeGlow = clamp(glow, 0, 3);
    const safeIntensity = clamp(intensity, 0.1, 2.5);
    const safeQuality = clamp(quality, 0.25, 1);
    const safeSlowStrength = clamp(slowStrength, 0, 1);
    const safeBurstSize = clamp(burstSize, 0, 3);
    const rad = (angle * Math.PI) / 180;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let padSpan = 0;
    let frontDrops: StreamDrop[] = [];
    let backDrops: StreamDrop[] = [];
    let bursts: BurstWave[] = [];
    let rafId = 0;
    let lastTime = 0;

    const pointer = { x: -9999, y: -9999, active: false };

    const makeStream = (colX: number, layer: 0 | 1, randomY: boolean, forceActive = false, startY?: number): StreamDrop => {
      const fs = layer === 1 ? safeGlyphSize : Math.max(10, Math.round(safeGlyphSize * 0.72));
      const len = layer === 1
        ? Math.max(5, Math.round(safeTrail * (0.7 + Math.random() * 0.6)))
        : Math.max(4, Math.round(safeTrail * (0.55 + Math.random() * 0.4)));
      const speedMul = 1 - safeVariance * 0.5 + Math.random() * safeVariance * 1.15;
      const active = forceActive || Math.random() < (layer === 1 ? safeDensity : safeDensity * 0.75);
      return {
        colX,
        y: startY !== undefined
          ? startY
          : randomY
            ? Math.random() * (height + len * fs * 1.35) - len * fs * 0.5
            : -fs * (1 + Math.random() * 6),
        speedMul: layer === 1 ? speedMul : speedMul * 0.58,
        trailLen: len,
        fontSize: fs,
        layer,
        glyphs: Array.from({ length: len }, pick),
        shuffleAccum: Math.random(),
        alpha: layer === 1
          ? (0.58 + Math.random() * 0.4) * clamp(safeIntensity, 0.2, 1.4)
          : (0.28 + Math.random() * 0.22) * safeDepth * clamp(safeIntensity, 0.2, 1.4),
        active,
        delay: active ? 0 : 0.4 + Math.random() * 4.5,
        boost: forceActive ? 1 : 0,
      };
    };

    const init = () => {
      const rect = root.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2) * safeQuality;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      padSpan = Math.abs(Math.sin(rad)) * Math.max(width, height) + 60;
      const colStepFront = Math.max(12, Math.round(safeGlyphSize * safeSpacing * 1.25));
      const colStepBack = Math.max(10, Math.round(safeGlyphSize * safeSpacing * 1.05));

      frontDrops = [];
      for (let x = -padSpan; x <= width + padSpan; x += colStepFront) {
        frontDrops.push(makeStream(x, 1, true));
      }

      backDrops = [];
      if (safeDepth > 0.02) {
        for (let x = -padSpan; x <= width + padSpan; x += colStepBack) {
          backDrops.push(makeStream(x + colStepBack * 0.45, 0, true));
        }
      }
    };

    const triggerBurst = (fx = 0.5, fy = 0.25) => {
      if (safeBurstSize <= 0) return;
      const cx = clamp(fx, 0, 1) * width;
      const cy = clamp(fy, 0, 1) * height;
      const colStep = Math.max(12, Math.round(safeGlyphSize * safeSpacing * 1.25));
      const maxRadius = Math.max(colStep * 2.5, colStep * (2.5 + safeBurstSize * 3.8));
      bursts.push({ cx, cy, age: 0, maxRadius, nextColTriggered: new Set() });
      // Ensure loop wakes even after a brief idle pause check
      if (!rafId && !reduce) rafId = requestAnimationFrame(tick);
    };

    burstTriggerRef.current = triggerBurst;

    const updateStreams = (list: StreamDrop[], dt: number, layer: 0 | 1) => {
      const baseVel = (layer === 1 ? 82 : 48) * Math.max(0.05, speed);
      for (let i = 0; i < list.length; i += 1) {
        const s = list[i];
        if (!s.active) {
          s.delay -= dt;
          if (s.delay <= 0) {
            list[i] = makeStream(s.colX, layer, false, Math.random() < safeDensity);
          }
          continue;
        }

        let timeScale = 1;
        if (interactive && bulletTime && pointer.active) {
          const dist = Math.hypot(s.colX - pointer.x, s.y - pointer.y);
          if (dist < slowRadius) {
            const f = 1 - dist / slowRadius;
            timeScale = 1 - safeSlowStrength * f * f;
          }
        }

        const localDt = dt * timeScale;
        s.y += baseVel * s.speedMul * localDt;
        if (s.boost > 0) s.boost = Math.max(0, s.boost - dt * 0.9);

        if (safeShuffle > 0) {
          s.shuffleAccum += localDt * (2 + safeShuffle * 10);
          if (s.shuffleAccum >= 1) {
            s.shuffleAccum = 0;
            s.glyphs.pop();
            s.glyphs.unshift(pick());
            if (s.glyphs.length > 3 && Math.random() < safeShuffle) {
              const idx = 1 + Math.floor(Math.random() * (s.glyphs.length - 2));
              s.glyphs[idx] = pick();
            }
          }
        }

        const lineH = s.fontSize * 1.24;
        if (s.y - s.trailLen * lineH > height + padSpan) {
          list[i] = makeStream(s.colX, layer, false, Math.random() < safeDensity);
        }
      }
    };

    const drawLayer = (list: StreamDrop[], layer: 0 | 1) => {
      const fs = layer === 1 ? safeGlyphSize : Math.max(10, Math.round(safeGlyphSize * 0.72));
      const lineH = fs * 1.24;
      ctx.font = `${layer === 1 ? 600 : 400} ${fs}px ${fontFamily}`;

      for (let i = 0; i < list.length; i += 1) {
        const s = list[i];
        if (!s.active) continue;

        const boostAlpha = s.boost * 0.45;
        for (let g = 0; g < s.trailLen; g += 1) {
          const gy = s.y - g * lineH;
          if (gy < -padSpan - lineH || gy > height + padSpan + lineH) continue;

          const t = 1 - g / s.trailLen;
          const fade = Math.pow(t, 1.55);
          const a = clamp((s.alpha + boostAlpha) * fade, 0, 1);
          if (a < 0.015) continue;

          const ch = s.glyphs[g] ?? 'அ';
          ctx.save();
          ctx.translate(s.colX, gy);
          if (mirror) ctx.scale(-1, 1);

          if (g === 0) {
            if (isGlow) {
              if (safeGlow > 0 && layer === 1) {
                ctx.shadowColor = `rgba(${pr}, ${pg}, ${pb}, ${clamp(0.7 + safeGlow * 0.25, 0, 1)})`;
                ctx.shadowBlur = Math.round((8 + s.boost * 12) * safeGlow);
              }
              ctx.fillStyle = `rgba(${lr}, ${lg}, ${lb}, ${clamp(a * 1.35 + s.boost * 0.35, 0, 1)})`;
            } else {
              ctx.fillStyle = `rgba(${pr}, ${pg}, ${pb}, ${clamp(a * 1.2, 0, 1)})`;
            }
          } else {
            if (isGlow) {
              // Brief transition from lead mint-white tint to primary cyan trail
              const leadMix = g <= 2 ? (3 - g) / 4 : 0;
              const rr = Math.round(pr + (lr - pr) * leadMix);
              const rg = Math.round(pg + (lg - pg) * leadMix);
              const rb = Math.round(pb + (lb - pb) * leadMix);
              if (safeGlow > 0.3 && g <= 2 && layer === 1) {
                ctx.shadowColor = `rgba(${pr}, ${pg}, ${pb}, 0.5)`;
                ctx.shadowBlur = Math.round(5 * safeGlow);
              }
              ctx.fillStyle = `rgba(${rr}, ${rg}, ${rb}, ${a.toFixed(3)})`;
            } else {
              const inkMix = Math.min(1, g / (s.trailLen * 0.65));
              const rr = Math.round(pr + (dr - pr) * inkMix);
              const rg = Math.round(pg + (dg - pg) * inkMix);
              const rb = Math.round(pb + (db - pb) * inkMix);
              ctx.fillStyle = `rgba(${rr}, ${rg}, ${rb}, ${a.toFixed(3)})`;
            }
          }

          ctx.fillText(ch, 0, 0);
          ctx.restore();
        }
      }
    };

    const drawFrame = (dt: number, stepMotion: boolean) => {
      if (stepMotion) {
        // Process active click-burst ripple waves fanning out column by column
        for (let b = bursts.length - 1; b >= 0; b -= 1) {
          const wave = bursts[b];
          wave.age += dt;
          const waveRadius = wave.age * (260 + safeBurstSize * 120);
          frontDrops.forEach((drop, idx) => {
            if (wave.nextColTriggered.has(idx)) return;
            if (Math.abs(drop.colX - wave.cx) <= waveRadius) {
              wave.nextColTriggered.add(idx);
              frontDrops[idx] = makeStream(drop.colX, 1, false, true, wave.cy + (Math.random() - 0.5) * 24);
            }
          });
          if (waveRadius > wave.maxRadius) bursts.splice(b, 1);
        }

        if (safeDepth > 0.02) updateStreams(backDrops, dt, 0);
        updateStreams(frontDrops, dt, 1);
      }

      ctx.clearRect(0, 0, width, height);
      ctx.save();
      if (angle !== 0) {
        ctx.translate(width / 2, height / 2);
        ctx.rotate(rad);
        ctx.translate(-width / 2, -height / 2);
      }
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      if (safeDepth > 0.02) drawLayer(backDrops, 0);
      drawLayer(frontDrops, 1);

      // Subtle bullet-time focus ring indicator (barely visible halo when slowing time)
      if (isGlow && interactive && bulletTime && pointer.active && !reduce) {
        const g = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          slowRadius,
        );
        g.addColorStop(0, `rgba(${pr}, ${pg}, ${pb}, 0.09)`);
        g.addColorStop(0.55, `rgba(${lr}, ${lg}, ${lb}, 0.03)`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, slowRadius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const tick = (now: number) => {
      if (document.visibilityState === 'hidden') {
        lastTime = now;
        rafId = requestAnimationFrame(tick);
        return;
      }
      const dt = Math.min(0.05, lastTime ? (now - lastTime) / 1000 : 1 / 60);
      lastTime = now;
      drawFrame(dt, !pausedRef.current && !reduce);
      rafId = requestAnimationFrame(tick);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!interactive || e.pointerType === 'touch') return;
      const rect = root.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active =
        pointer.x >= 0 && pointer.y >= 0 && pointer.x <= rect.width && pointer.y <= rect.height;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!interactive || !clickBurst || pausedRef.current || reduce) return;
      // Avoid firing a burst when clicking interactive controls (links/buttons/inputs)
      if (e.target instanceof Element && e.target.closest('a, button, input, textarea, select, [role="button"]')) {
        return;
      }
      const rect = root.getBoundingClientRect();
      const fx = (e.clientX - rect.left) / Math.max(1, rect.width);
      const fy = (e.clientY - rect.top) / Math.max(1, rect.height);
      if (fx >= 0 && fx <= 1 && fy >= 0 && fy <= 1) triggerBurst(fx, fy);
    };

    init();
    drawFrame(0, false);

    const resizeObserver = new ResizeObserver(() => {
      init();
      drawFrame(0, false);
    });
    resizeObserver.observe(root);

    if (interactive) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('pointerdown', onPointerDown, { passive: true });
      document.addEventListener('pointerleave', onPointerLeave);
    }

    if (!reduce) rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [
    primaryHex,
    leadHex,
    backgroundColor,
    mode,
    glyphs,
    fontFamily,
    glyphSize,
    spacing,
    density,
    trail,
    speed,
    variance,
    angle,
    shuffle,
    mirror,
    depth,
    glow,
    intensity,
    interactive,
    bulletTime,
    slowRadius,
    slowStrength,
    clickBurst,
    burstSize,
    quality,
  ]);

  return (
    <div
      ref={rootRef}
      className={`relative min-h-[240px] w-full overflow-hidden ${className}`}
      style={{ backgroundColor, ...style }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 block h-full w-full"
      />
      {children}
    </div>
  );
});

export default TerminalRain;
