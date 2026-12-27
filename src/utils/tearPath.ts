import { createSeededRandom } from './seededRandom';

export interface TearPaths {
  leftClip: string;
  rightClip: string;
  /** SVG polygon points (0..100 coordinate box) for left torn sheet fiber lip */
  leftFiberEdge: string;
  /** SVG polygon points (0..100 coordinate box) for right torn sheet fiber lip */
  rightFiberEdge: string;
  /** SVG polyline points for crisp tear crease shadow */
  seamPoints: string;
}

/**
 * Generates deterministic, realistic hand-torn vertical seam geometry down the center
 * of a sheet. Uses multi-octave jitter plus slight feathering spikes and a tiny overlap
 * buffer so zero hairline gaps show before the halves pull apart.
 */
export function generateVerticalTearPaths(
  seed = 2026,
  segments = 52,
  amplitude = 2.8,
): TearPaths {
  const rand = createSeededRandom(seed);
  const seam: Array<[number, number]> = [];
  const leftFiber: Array<[number, number]> = [];
  const rightFiber: Array<[number, number]> = [];

  let drift = 0;
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const y = t * 100;

    // Gentle S-curve drift across the full height so the rip feels organic
    drift += (rand() - 0.5) * 1.1;
    drift = Math.max(-2.6, Math.min(2.6, drift));

    // Micro jagged spikes characteristic of torn cotton paper
    const spike =
      i === 0 || i === segments
        ? 0
        : (rand() - 0.5) * amplitude * 1.45 + (i % 4 === 0 ? (rand() - 0.5) * 1.8 : 0);

    const x = Math.max(41, Math.min(59, 50 + drift + spike));
    const xf = Number(x.toFixed(2));
    const yf = Number(y.toFixed(2));
    seam.push([xf, yf]);

    // Exposed lighter inner paper fiber widths (1.0 - 2.3% of sheet width)
    leftFiber.push([Number(Math.min(100, xf + 0.7 + rand() * 1.1).toFixed(2)), yf]);
    rightFiber.push([Number(Math.max(0, xf - 0.7 - rand() * 1.1).toFixed(2)), yf]);
  }

  // Slight 0.35% overlap on closed seam avoids sub-pixel gap before tearing begins
  const leftPts = seam.map(([x, y]) => `${Number((x + 0.25).toFixed(2))}% ${y}%`).join(', ');
  const rightPts = [...seam]
    .reverse()
    .map(([x, y]) => `${Number((x - 0.25).toFixed(2))}% ${y}%`)
    .join(', ');

  const leftFiberEdge = [
    ...seam.map(([x, y]) => `${x},${y}`),
    ...[...leftFiber].reverse().map(([x, y]) => `${x},${y}`),
  ].join(' ');

  const rightFiberEdge = [
    ...rightFiber.map(([x, y]) => `${x},${y}`),
    ...[...seam].reverse().map(([x, y]) => `${x},${y}`),
  ].join(' ');

  return {
    leftClip: `polygon(0% 0%, ${leftPts}, 0% 100%)`,
    rightClip: `polygon(100% 0%, 100% 100%, ${rightPts})`,
    leftFiberEdge,
    rightFiberEdge,
    seamPoints: seam.map(([x, y]) => `${x},${y}`).join(' '),
  };
}

export interface HorizontalTearPath {
  /** Clip-path polygon keeping everything ABOVE the ragged horizontal rip */
  topClip: string;
  /** SVG polygon (0..100 x 0..100) for the exposed lighter cotton-fiber lip beneath the rip */
  fiberLip: string;
  /** SVG polyline for subtle shadow lip */
  shadowLine: string;
}

/**
 * Generates a deterministic horizontal hand-torn bottom edge across 0..100 width.
 * Used directly on the crumpled hero paper so the paper texture runs right to the rip.
 */
export function generateHorizontalTearPath(
  seed = 77112,
  segments = 96,
  amplitude = 1.6,
): HorizontalTearPath {
  const rand = createSeededRandom(seed);
  const seam: Array<[number, number]> = [];
  const fiber: Array<[number, number]> = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const x = t * 100;
    const wave =
      Math.sin(t * Math.PI * 3.1) * 1.15 +
      Math.sin(t * Math.PI * 11.4) * 0.55 +
      Math.cos(t * Math.PI * 23.0) * 0.25;
    const jitter = (rand() - 0.5) * amplitude;
    const y = Math.max(81, Math.min(91, 86.2 + wave + jitter));
    const xf = Number(x.toFixed(2));
    const yf = Number(y.toFixed(2));
    seam.push([xf, yf]);
    fiber.push([xf, Number(Math.min(95, yf + 0.45 + rand() * 0.55).toFixed(2))]);
  }

  const fiberLip = [
    ...seam.map(([x, y]) => `${x},${y}`),
    ...[...fiber].reverse().map(([x, y]) => `${x},${y}`),
  ].join(' ');

  return {
    topClip: `polygon(0% 0%, 100% 0%, ${seam
      .slice()
      .reverse()
      .map(([x, y]) => `${x}% ${y}%`)
      .join(', ')})`,
    fiberLip,
    shadowLine: fiber.map(([x, y]) => `${x},${Number((y + 0.35).toFixed(2))}`).join(' '),
  };
}
