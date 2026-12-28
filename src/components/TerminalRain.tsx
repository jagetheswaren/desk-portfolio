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
  /** How much fall speed varies between columns, from 0 (uniform) to 1. */
  variance?: number;
  /** Tilt of the rain in degrees, as if blown by wind. */
  angle?: number;
  /** How often glyphs in the trails change character, from 0 (frozen) to 1. */
  shuffle?: number;
  /** Draw every glyph mirrored horizontally. */
  mirror?: boolean;
  /** Visibility of a second, smaller and slower background layer of rain, from 0 (off) to 1. */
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
  'அஆஇஈஉஊஎஏஐஒஓஔகஙசஞடணதநபமயரலவழளறனஜஷஸஹ0123456789ABCDEF0123456789ABCDEF';

interface StreamDrop {
  colIdx: number;
  colX: number;
  headRow: number; // continuous row position (snaps cleanly per cell)
  speedRows: number; // rows per second
  trailLen: number;
  fontSize: number;
  lineH: number;
  layer: 0 | 1; // 0 = distant depth layer, 1 = crisp foreground stream
  cellGlyphs: Map<number, string>; // deterministic glyph per row index so glyphs stay locked like real terminals
  alpha: number;
  boost: number; // extra bloom on click-burst streams
}

interface BurstWave {
  cx: number;
  cy: number;
  age: number;
  maxRadius: number;
  triggeredCols: Set<number>;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.trim().replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const n = Number.parseInt(full, 16);
  if (Number.isNaN(n)) return [157, 123, 255];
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
 * Engineered with cell-locked falling ribbons, multiple staggered streams per column,
 * additive incandescent bloom halos, Tamil/custom grapheme pools, wind tilt, mirror mode,
 * bullet-time pointer slowdown, click-burst cascades, reduced-motion static frame, and ref.burst.
 */
export const TerminalRain = forwardRef<TerminalRainHandle, TerminalRainProps>(function TerminalRain(
  {
    colors = ['#9D7BFF', '#FFD6F5'],
    backgroundColor = '#070609',
    mode = 'auto',
    glyphs = DEFAULT_TAMIL_GLYPHS,
    fontFamily = '"Noto Sans Tamil", "Nirmala UI", "JetBrains Mono", monospace',
    glyphSize = 15,
    spacing = 1.0,
    density = 0.7,
    trail = 22,
    speed = 1,
    variance = 0.5,
    angle = 0,
    shuffle = 0.35,
    mirror = false,
    depth = 0.68,
    glow = 0.9,
    intensity = 1,
    interactive = true,
    bulletTime = true,
    slowRadius = 175,
    slowStrength = 0.65,
    clickBurst = true,
    burstSize = 1.2,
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
    // Hot core highlight tinted gently toward leadHex (incandescent film-title head)
    const hr = Math.round(lr + (255 - lr) * 0.72);
    const hg = Math.round(lg + (255 - lg) * 0.72);
    const hb = Math.round(lb + (255 - lb) * 0.72);
    const dr = Math.round(pr * 0.35);
    const dg = Math.round(pg * 0.45);
    const db = Math.round(pb * 0.65);

    const pool = splitGlyphPool(glyphs);
    const pick = () => pool[Math.floor(Math.random() * pool.length)] ?? 'அ';
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const safeGlyphSize = clamp(glyphSize, 10, 38);
    const safeSpacing = clamp(spacing, 0.6, 3);
    const safeDensity = clamp(density, 0, 1);
    const safeTrail = Math.max(6, Math.round(trail));
    const safeVariance = clamp(variance, 0, 1);
    const safeShuffle = clamp(shuffle, 0, 1);
    const safeDepth = clamp(depth, 0, 1);
    const safeGlow = clamp(glow, 0, 3);
    const safeIntensity = clamp(intensity, 0.1, 2.5);
    const safeQuality = clamp(quality, 0.25, 1);
    const safeSlowStrength = clamp(slowStrength, 0, 1);
    const safeBurstSize = clamp(burstSize, 0, 3);
    const rad = (angle * Math.PI) / 180;

    // Pre-render a single soft radial bloom sprite once (zero per-frame shadowBlur -> locked 60fps!)
    const bloomSprite = document.createElement('canvas');
    bloomSprite.width = 96;
    bloomSprite.height = 96;
    const bctx = bloomSprite.getContext('2d');
    if (bctx) {
      const grad = bctx.createRadialGradient(48, 48, 0, 48, 48, 48);
      grad.addColorStop(0, `rgba(${hr}, ${hg}, ${hb}, 0.85)`);
      grad.addColorStop(0.22, `rgba(${lr}, ${lg}, ${lb}, 0.52)`);
      grad.addColorStop(0.5, `rgba(${pr}, ${pg}, ${pb}, 0.22)`);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      bctx.fillStyle = grad;
      bctx.fillRect(0, 0, 96, 96);
    }

    // Pre-render a compact baked-glow sprite per glyph for incandescent head/near-head chars
    const headGlyphCache = new Map<string, HTMLCanvasElement>();
    const getHeadSprite = (ch: string): HTMLCanvasElement => {
      let sp = headGlyphCache.get(ch);
      if (sp) return sp;
      sp = document.createElement('canvas');
      const pad = 16;
      const box = Math.ceil(safeGlyphSize * 1.8) + pad * 2;
      sp.width = box;
      sp.height = box;
      const sctx = sp.getContext('2d');
      if (sctx) {
        sctx.font = `500 ${safeGlyphSize}px ${fontFamily}`;
        sctx.textAlign = 'center';
        sctx.textBaseline = 'middle';
        if (isGlow && safeGlow > 0) {
          sctx.shadowColor = `rgba(${pr}, ${pg}, ${pb}, 0.95)`;
          sctx.shadowBlur = Math.round(12 * safeGlow);
          sctx.fillStyle = `rgba(${lr}, ${lg}, ${lb}, 0.95)`;
          sctx.fillText(ch, box / 2, box / 2);
          sctx.shadowColor = `rgba(${lr}, ${lg}, ${lb}, 0.9)`;
          sctx.shadowBlur = Math.round(5 * safeGlow);
        }
        sctx.fillStyle = isGlow ? `rgba(${hr}, ${hg}, ${hb}, 1)` : `rgba(${pr}, ${pg}, ${pb}, 1)`;
        sctx.fillText(ch, box / 2, box / 2);
      }
      headGlyphCache.set(ch, sp);
      return sp;
    };

    let width = 0;
    let height = 0;
    let dpr = 1;
    let padSpan = 0;
    let frontCols: number[] = [];
    let streams: StreamDrop[] = [];
    let bursts: BurstWave[] = [];
    let rafId = 0;
    let lastTime = 0;

    const pointer = { x: -9999, y: -9999, active: false };

    const makeStream = (
      colIdx: number,
      colX: number,
      layer: 0 | 1,
      randomRow: boolean,
      startHeadRow?: number,
      boost = 0,
    ): StreamDrop => {
      const fs = layer === 1 ? safeGlyphSize : Math.max(10, Math.round(safeGlyphSize * 0.76));
      const lineH = Math.round(fs * 1.12); // tight cell ribbon spacing just like classic terminal rain
      const totalRows = Math.ceil((height + padSpan * 2) / lineH);
      const len = layer === 1
        ? Math.max(8, Math.round(safeTrail * (0.55 + Math.random() * 0.85)))
        : Math.max(6, Math.round(safeTrail * (0.45 + Math.random() * 0.65)));
      const speedMul = 1 - safeVariance * 0.55 + Math.random() * safeVariance * 1.25;
      const baseRowsPerSec = (layer === 1 ? 6.2 : 3.2) * Math.max(0.05, speed);
      const headRow =
        startHeadRow !== undefined
          ? startHeadRow
          : randomRow
            ? Math.random() * (totalRows + len) - len * 0.25
            : -Math.random() * 14 - 1;
      return {
        colIdx,
        colX,
        headRow,
        speedRows: baseRowsPerSec * speedMul,
        trailLen: len,
        fontSize: fs,
        lineH,
        layer,
        cellGlyphs: new Map<number, string>(),
        alpha: layer === 1
          ? (0.72 + Math.random() * 0.28) * clamp(safeIntensity, 0.2, 1.4)
          : (0.26 + Math.random() * 0.2) * safeDepth * clamp(safeIntensity, 0.2, 1.4),
        boost,
      };
    };

    const getCellGlyph = (s: StreamDrop, row: number): string => {
      let ch = s.cellGlyphs.get(row);
      if (!ch) {
        ch = pick();
        s.cellGlyphs.set(row, ch);
      }
      return ch;
    };

    const init = () => {
      const rect = root.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2) * safeQuality;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      padSpan = Math.abs(Math.sin(rad)) * Math.max(width, height) + 28;
      // Match reference video cadence (~30px pitch across 1440px, interleaved with faint background depth columns)
      const frontPitch = Math.max(16, Math.round(safeGlyphSize * 1.95 * safeSpacing));
      const backPitch = Math.max(14, Math.round(frontPitch * 0.88));

      frontCols = [];
      streams = [];

      // Background depth layer: 1–2 streams per column
      if (safeDepth > 0.02) {
        let bIdx = 0;
        for (let x = -padSpan + backPitch * 0.5; x <= width + padSpan; x += backPitch) {
          const count = Math.random() < safeDensity * 0.9 ? (Math.random() < 0.45 ? 2 : 1) : 0;
          for (let k = 0; k < count; k += 1) {
            streams.push(makeStream(bIdx, x, 0, true));
          }
          bIdx += 1;
        }
      }

      // Foreground bright layer: staggered multiple streams running simultaneously in columns
      let fIdx = 0;
      for (let x = -padSpan + 14; x <= width + padSpan; x += frontPitch) {
        frontCols.push(x);
        const streamsInCol =
          Math.random() < safeDensity
            ? Math.random() < 0.58
              ? 2
              : 1
            : Math.random() < safeDensity * 0.35
              ? 1
              : 0;
        for (let k = 0; k < streamsInCol; k += 1) {
          const drop = makeStream(fIdx, x, 1, true);
          // Spread second stream vertically so heads never stack together
          if (k === 1) {
            const totalRows = Math.ceil(height / drop.lineH);
            drop.headRow = (drop.headRow + totalRows * (0.45 + Math.random() * 0.2)) % (totalRows + drop.trailLen);
          }
          streams.push(drop);
        }
        fIdx += 1;
      }
    };

    const triggerBurst = (fx = 0.5, fy = 0.25) => {
      if (safeBurstSize <= 0) return;
      const cx = clamp(fx, 0, 1) * width;
      const cy = clamp(fy, 0, 1) * height;
      const colStep = Math.max(16, Math.round(safeGlyphSize * 1.95 * safeSpacing));
      const maxRadius = Math.max(colStep * 2.5, colStep * (2.5 + safeBurstSize * 4.5));
      bursts.push({ cx, cy, age: 0, maxRadius, triggeredCols: new Set() });
      if (!rafId && !reduce) rafId = requestAnimationFrame(tick);
    };

    burstTriggerRef.current = triggerBurst;

    const stepSimulation = (dt: number) => {
      // Process cascading click-burst waves fanning outward column by column
      for (let b = bursts.length - 1; b >= 0; b -= 1) {
        const wave = bursts[b];
        wave.age += dt;
        const waveRadius = wave.age * (300 + safeBurstSize * 140);
        for (let c = 0; c < frontCols.length; c += 1) {
          if (wave.triggeredCols.has(c)) continue;
          if (Math.abs(frontCols[c] - wave.cx) <= waveRadius) {
            wave.triggeredCols.add(c);
            const lineH = Math.round(safeGlyphSize * 1.12);
            const rowAtClick = wave.cy / lineH + (Math.random() - 0.5) * 1.8;
            streams.push(makeStream(c, frontCols[c], 1, false, rowAtClick, 1));
          }
        }
        if (waveRadius > wave.maxRadius) bursts.splice(b, 1);
      }

      // Cap total concurrent streams cleanly so bursts never accumulate unboundedly
      if (streams.length > frontCols.length * 4) {
        streams.splice(0, streams.length - frontCols.length * 4);
      }

      for (let i = streams.length - 1; i >= 0; i -= 1) {
        const s = streams[i];
        const headY = s.headRow * s.lineH;

        let timeScale = 1;
        if (interactive && bulletTime && pointer.active) {
          const dist = Math.hypot(s.colX - pointer.x, headY - pointer.y);
          if (dist < slowRadius) {
            const f = 1 - dist / slowRadius;
            timeScale = 1 - safeSlowStrength * f * f;
          }
        }

        const localDt = dt * timeScale;
        const prevRow = Math.floor(s.headRow);
        s.headRow += s.speedRows * localDt;
        const currRow = Math.floor(s.headRow);

        if (s.boost > 0) s.boost = Math.max(0, s.boost - dt * 0.75);

        // Lock new cell glyphs as the head enters each row; shuffle occasional trail cells
        if (currRow !== prevRow) {
          s.cellGlyphs.set(currRow, pick());
          // Trim expired glyphs behind the tail
          const oldestKeep = currRow - s.trailLen - 2;
          for (const key of s.cellGlyphs.keys()) {
            if (key < oldestKeep) s.cellGlyphs.delete(key);
          }
        }
        if (safeShuffle > 0 && Math.random() < safeShuffle * localDt * 4.5) {
          const rOffset = 1 + Math.floor(Math.random() * Math.max(1, s.trailLen - 2));
          s.cellGlyphs.set(currRow - rOffset, pick());
        }

        // Respawn stream cleanly when tail clears bottom edge
        if ((s.headRow - s.trailLen) * s.lineH > height + padSpan + 40) {
          if (s.boost > 0) {
            // Let burst extras retire naturally once finished
            streams.splice(i, 1);
          } else {
            streams[i] = makeStream(s.colIdx, s.colX, s.layer, false);
          }
        }
      }
    };

    const drawLayer = (layer: 0 | 1) => {
      const fs = layer === 1 ? safeGlyphSize : Math.max(10, Math.round(safeGlyphSize * 0.76));
      const lineH = Math.round(fs * 1.12);
      ctx.font = `${layer === 1 ? 500 : 400} ${fs}px ${fontFamily}`;

      for (let i = 0; i < streams.length; i += 1) {
        const s = streams[i];
        if (s.layer !== layer) continue;

        const leadRow = Math.floor(s.headRow);
        const leadY = leadRow * lineH;

        // Wide incandescent radial halo stamped once via pre-rendered bloomSprite
        if (isGlow && layer === 1 && safeGlow > 0 && leadY > -fs * 3 && leadY < height + fs * 3) {
          const bloomR = fs * (2.4 + safeGlow * 1.35 + s.boost * 1.1);
          ctx.globalAlpha = clamp((0.36 + s.boost * 0.24) * safeGlow, 0, 0.78);
          ctx.drawImage(bloomSprite, s.colX - bloomR, leadY - bloomR, bloomR * 2, bloomR * 2);
          ctx.globalAlpha = 1;
        }

        for (let g = 0; g < s.trailLen; g += 1) {
          const row = leadRow - g;
          const gy = row * lineH;
          if (gy < -padSpan - lineH || gy > height + padSpan + lineH) continue;

          const t = 1 - g / s.trailLen;
          const fade = Math.pow(t, 1.85);
          const baseAlpha = (s.alpha + s.boost * 0.35) * fade;
          if (baseAlpha < 0.02) continue;

          const ch = getCellGlyph(s, row);

          if (g <= 1 && isGlow && layer === 1) {
            const sp = getHeadSprite(ch);
            ctx.globalAlpha = clamp(g === 0 ? baseAlpha * 1.3 : baseAlpha * 0.95, 0, 1);
            if (mirror) {
              ctx.save();
              ctx.translate(s.colX, gy);
              ctx.scale(-1, 1);
              ctx.drawImage(sp, -sp.width / 2, -sp.height / 2);
              ctx.restore();
            } else {
              ctx.drawImage(sp, s.colX - sp.width / 2, gy - sp.height / 2);
            }
            ctx.globalAlpha = 1;
            continue;
          }

          if (g === 0) {
            ctx.fillStyle = isGlow
              ? `rgba(${lr}, ${lg}, ${lb}, ${clamp(baseAlpha * 1.15, 0, 0.85).toFixed(3)})`
              : `rgba(${pr}, ${pg}, ${pb}, ${clamp(baseAlpha * 1.25, 0, 1).toFixed(3)})`;
          } else if (g <= 5 && isGlow && layer === 1) {
            const mix = (6 - g) / 6;
            const rr = Math.round(pr + (lr - pr) * mix * 0.72);
            const rg = Math.round(pg + (lg - pg) * mix * 0.72);
            const rb = Math.round(pb + (lb - pb) * mix * 0.72);
            ctx.fillStyle = `rgba(${rr}, ${rg}, ${rb}, ${clamp(baseAlpha, 0, 1).toFixed(3)})`;
          } else if (isGlow) {
            ctx.fillStyle = `rgba(${pr}, ${pg}, ${pb}, ${clamp(baseAlpha, 0, 1).toFixed(3)})`;
          } else {
            const inkMix = Math.min(1, g / (s.trailLen * 0.65));
            const rr = Math.round(pr + (dr - pr) * inkMix);
            const rg = Math.round(pg + (dg - pg) * inkMix);
            const rb = Math.round(pb + (db - pb) * inkMix);
            ctx.fillStyle = `rgba(${rr}, ${rg}, ${rb}, ${clamp(baseAlpha, 0, 1).toFixed(3)})`;
          }

          if (mirror) {
            ctx.save();
            ctx.translate(s.colX, gy);
            ctx.scale(-1, 1);
            ctx.fillText(ch, 0, 0);
            ctx.restore();
          } else {
            ctx.fillText(ch, s.colX, gy);
          }
        }
      }
    };

    const drawFrame = (dt: number, animate: boolean) => {
      if (animate) stepSimulation(dt);

      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = backgroundColor;
      ctx.fillRect(0, 0, width, height);

      ctx.save();
      if (angle !== 0) {
        ctx.translate(width / 2, height / 2);
        ctx.rotate(rad);
        ctx.translate(-width / 2, -height / 2);
      }
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Use additive light blending in glow mode so overlapping halos look cinematic & crisp
      if (isGlow) ctx.globalCompositeOperation = 'screen';

      if (safeDepth > 0.02) drawLayer(0);
      drawLayer(1);

      ctx.globalCompositeOperation = 'source-over';
      if (isGlow && interactive && bulletTime && pointer.active && !reduce) {
        const g = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          slowRadius,
        );
        g.addColorStop(0, `rgba(${pr}, ${pg}, ${pb}, 0.08)`);
        g.addColorStop(0.5, `rgba(${lr}, ${lg}, ${lb}, 0.025)`);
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
      if (
        e.target instanceof Element &&
        e.target.closest('a, button, input, textarea, select, [role="button"]')
      ) {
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
