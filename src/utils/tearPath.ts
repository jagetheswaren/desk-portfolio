import { createSeededRandom } from './seededRandom';

export interface TearPaths {
  leftClip: string;
  rightClip: string;
  leftFiberPoints: string;
  rightFiberPoints: string;
}

/**
 * Generates matching left & right jagged polygon clip-paths down the vertical center
 * of a sheet, plus SVG polyline points for the thin lighter paper fiber edge.
 */
export function generateVerticalTearPaths(seed = 2026, segments = 34, amplitude = 2.6): TearPaths {
  const rand = createSeededRandom(seed);
  const seam: Array<[number, number]> = [];

  for (let i = 0; i <= segments; i++) {
    const y = (i / segments) * 100;
    const jitter = (rand() - 0.5) * 2 * amplitude;
    const fine = i % 3 === 0 ? (rand() - 0.5) * 1.1 : 0;
    const x = 50 + jitter + fine;
    seam.push([Number(x.toFixed(2)), Number(y.toFixed(2))]);
  }

  const leftPts = seam.map(([x, y]) => `${x}% ${y}%`).join(', ');
  const rightPts = [...seam]
    .reverse()
    .map(([x, y]) => `${x}% ${y}%`)
    .join(', ');

  return {
    leftClip: `polygon(0% 0%, ${leftPts}, 0% 100%)`,
    rightClip: `polygon(100% 0%, 100% 100%, ${rightPts})`,
    leftFiberPoints: seam.map(([x, y]) => `${x},${y}`).join(' '),
    rightFiberPoints: seam.map(([x, y]) => `${x},${y}`).join(' '),
  };
}
