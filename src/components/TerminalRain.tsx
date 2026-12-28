import { useEffect, useRef } from 'react';

export interface TerminalRainProps {
  /** Primary stream ink color and leading highlight color. */
  colors?: [string, string];
  /** Rendering mode: "ink" for light paper backgrounds, "glow" for dark surfaces. */
  mode?: 'ink' | 'glow';
  /** Character set raining down the columns. */
  charset?: 'tamil' | 'mixed' | 'ascii';
  /** Column spacing scale (higher = denser columns). */
  density?: number;
  /** Optional wrapper classes. */
  className?: string;
}

const TAMIL_GLYPHS = [
  'அ', 'ஆ', 'இ', 'ஈ', 'உ', 'ஊ', 'எ', 'ஏ', 'ஐ', 'ஒ', 'ஓ', 'ஔ',
  'க', 'ங', 'ச', 'ஞ', 'ட', 'ண', 'த', 'ந', 'ப', 'ம',
  'ய', 'ர', 'ல', 'வ', 'ழ', 'ள', 'ற', 'ன', 'ஜ', 'ஷ', 'ஸ', 'ஹ',
  'கு', 'சி', 'து', 'நி', 'பு', 'மு', 'ரி', 'லி', 'வி', 'ழை',
];

const CODE_GLYPHS = ['0', '1', '{', '}', '/', ';', '+', '<', '>', ':'];

interface ColumnDrop {
  x: number;
  y: number;
  speed: number;
  trail: number;
  fontSize: number;
  layer: 0 | 1; // 0 = distant muted stream, 1 = crisp foreground stream
  glyphs: string[];
  stepAccum: number;
  opacity: number;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = Number.parseInt(full, 16);
  if (Number.isNaN(num)) return [38, 175, 255];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function pickGlyph(charset: 'tamil' | 'mixed' | 'ascii'): string {
  if (charset === 'ascii') return CODE_GLYPHS[Math.floor(Math.random() * CODE_GLYPHS.length)];
  if (charset === 'tamil') {
    // 85% Tamil script, 15% crisp terminal numerals/braces for technical flavor
    return Math.random() < 0.85
      ? TAMIL_GLYPHS[Math.floor(Math.random() * TAMIL_GLYPHS.length)]
      : CODE_GLYPHS[Math.floor(Math.random() * CODE_GLYPHS.length)];
  }
  return Math.random() < 0.65
    ? TAMIL_GLYPHS[Math.floor(Math.random() * TAMIL_GLYPHS.length)]
    : CODE_GLYPHS[Math.floor(Math.random() * CODE_GLYPHS.length)];
}

/**
 * Custom layered canvas Terminal Rain background with authentic Tamil script glyphs.
 * Built from scratch for light paper ("ink" mode) and dark ("glow" mode) surfaces.
 * Automatically respects prefers-reduced-motion (renders a crisp static frame),
 * scales to devicePixelRatio, and pauses when the browser tab is hidden.
 */
export function TerminalRain({
  colors = ['#26afff', '#E8FFF0'],
  mode = 'ink',
  charset = 'tamil',
  density = 1,
  className = '',
}: TerminalRainProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const primaryColor = colors[0];
  const highlightColor = colors[1];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const [pr, pg, pb] = hexToRgb(primaryColor);
    const [hr, hg, hb] = hexToRgb(highlightColor);
    // Darker ink-blue companion derived from primary color for crisp contrast on light paper
    const dr = Math.round(pr * 0.34);
    const dg = Math.round(pg * 0.44);
    const db = Math.round(pb * 0.62);

    const isInk = mode === 'ink';
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let drops: ColumnDrop[] = [];
    let rafId = 0;
    let lastTime = 0;

    const makeDrop = (x: number, layer: 0 | 1, randomizeY: boolean): ColumnDrop => {
      const fontSize = layer === 1 ? 15 : 12;
      const trail = layer === 1 ? 10 + Math.floor(Math.random() * 10) : 7 + Math.floor(Math.random() * 8);
      const speed = layer === 1 ? 38 + Math.random() * 44 : 18 + Math.random() * 24;
      const glyphs = Array.from({ length: trail }, () => pickGlyph(charset));
      return {
        x,
        y: randomizeY ? Math.random() * (height + trail * fontSize) - trail * fontSize : -trail * fontSize * (0.3 + Math.random()),
        speed,
        trail,
        fontSize,
        layer,
        glyphs,
        stepAccum: Math.random(),
        opacity: layer === 1 ? 0.68 + Math.random() * 0.27 : 0.3 + Math.random() * 0.18,
      };
    };

    const initColumns = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const safeDensity = Math.max(0.4, Math.min(1.8, density));
      const baseSpacing = width < 640 ? 34 : 30;
      const colStepBack = Math.round((baseSpacing * 1.45) / safeDensity);
      const colStepFront = Math.round((baseSpacing * 1.15) / safeDensity);

      const nextDrops: ColumnDrop[] = [];
      for (let x = 14; x < width - 8; x += colStepBack) {
        if (Math.random() < 0.72) nextDrops.push(makeDrop(x, 0, true));
      }
      for (let x = 22; x < width - 8; x += colStepFront) {
        if (Math.random() < 0.62) nextDrops.push(makeDrop(x, 1, true));
      }
      drops = nextDrops;
    };

    const drawFrame = (dt: number) => {
      ctx.clearRect(0, 0, width, height);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (let i = 0; i < drops.length; i += 1) {
        const drop = drops[i];
        if (!reduce) {
          drop.y += drop.speed * dt;
          drop.stepAccum += dt * (drop.layer === 1 ? 3.2 : 1.7);
          if (drop.stepAccum >= 1) {
            drop.stepAccum = 0;
            // Mutate head and one subtle body glyph for alive terminal rhythm
            drop.glyphs.pop();
            drop.glyphs.unshift(pickGlyph(charset));
            if (drop.glyphs.length > 3 && Math.random() < 0.35) {
              const idx = 1 + Math.floor(Math.random() * (drop.glyphs.length - 2));
              drop.glyphs[idx] = pickGlyph(charset);
            }
          }
          if (drop.y - drop.trail * drop.fontSize * 1.45 > height + 20) {
            drops[i] = makeDrop(drop.x, drop.layer, false);
            continue;
          }
        }

        const lineH = drop.fontSize * 1.38;
        ctx.font = `${drop.layer === 1 ? 600 : 400} ${drop.fontSize}px "Noto Sans Tamil", "Nirmala UI", "JetBrains Mono", monospace`;

        for (let g = 0; g < drop.trail; g += 1) {
          const gy = drop.y - g * lineH;
          if (gy < -lineH || gy > height + lineH) continue;

          const t = 1 - g / drop.trail; // 1 at head -> 0 at tail
          const alpha = drop.opacity * (t * t * 0.85 + 0.15 * t);

          if (g === 0) {
            if (isInk) {
              // Crisp highlight cap: pale mint-white inner dot + vivid cyan glyph outline
              ctx.fillStyle = `rgba(${hr}, ${hg}, ${hb}, ${Math.min(0.95, alpha * 1.25)})`;
              ctx.beginPath();
              ctx.arc(drop.x, gy, drop.fontSize * 0.62, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = `rgba(${pr}, ${pg}, ${pb}, ${Math.min(0.92, alpha * 1.15)})`;
            } else {
              ctx.shadowColor = `rgba(${pr}, ${pg}, ${pb}, 0.85)`;
              ctx.shadowBlur = 10;
              ctx.fillStyle = `rgba(${hr}, ${hg}, ${hb}, ${Math.min(1, alpha * 1.4)})`;
            }
          } else {
            ctx.shadowBlur = 0;
            if (isInk) {
              // Blend from vibrant #26afff near head to deep architectural ink-blue down the tail
              const mix = Math.min(1, g / (drop.trail * 0.65));
              const rr = Math.round(pr + (dr - pr) * mix);
              const rg = Math.round(pg + (dg - pg) * mix);
              const rb = Math.round(pb + (db - pb) * mix);
              ctx.fillStyle = `rgba(${rr}, ${rg}, ${rb}, ${alpha.toFixed(3)})`;
            } else {
              ctx.fillStyle = `rgba(${pr}, ${pg}, ${pb}, ${alpha.toFixed(3)})`;
            }
          }

          ctx.fillText(drop.glyphs[g] ?? 'அ', drop.x, gy);
        }
        ctx.shadowBlur = 0;
      }
    };

    const tick = (now: number) => {
      if (document.visibilityState === 'hidden') {
        lastTime = now;
        rafId = requestAnimationFrame(tick);
        return;
      }
      const dt = Math.min(0.05, lastTime ? (now - lastTime) / 1000 : 1 / 60);
      lastTime = now;
      drawFrame(dt);
      rafId = requestAnimationFrame(tick);
    };

    initColumns();
    drawFrame(0);

    const resizeObserver = new ResizeObserver(() => {
      initColumns();
      drawFrame(0);
    });
    resizeObserver.observe(canvas);

    if (!reduce) {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
    };
  }, [primaryColor, highlightColor, mode, charset, density]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block h-full w-full ${className}`}
    />
  );
}

export default TerminalRain;
