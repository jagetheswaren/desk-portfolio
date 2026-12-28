import type { StickerFinish } from '@/components/react-bits/StickerPeel';

export interface StickerAsset {
  id: string;
  src: string;
  alt: string;
  finish: StickerFinish;
  defaultWidth: number;
  defaultRotate: number;
}

/**
 * Full catalog of 30 transparent die-cut vinyl stickers (cut sheet stickers + custom originals).
 */
export const STICKER_CATALOG: Record<string, StickerAsset> = {
  helloName: {
    id: 'helloName',
    src: '/assets/stickers/hello-name-jk.png',
    alt: 'Hello my name is Jagetheswaren K. sticker',
    finish: 'matte',
    defaultWidth: 210,
    defaultRotate: -8,
  },
  copyPaste: {
    id: 'copyPaste',
    src: '/assets/stickers/copy-paste.png',
    alt: 'copy paste pill sticker',
    finish: 'gloss',
    defaultWidth: 146,
    defaultRotate: 7,
  },
  jkDevSeal: {
    id: 'jkDevSeal',
    src: '/assets/stickers/jk-dev-seal.png',
    alt: 'JK software developer seal sticker',
    finish: 'holo',
    defaultWidth: 112,
    defaultRotate: 9,
  },
  sparkleViolet: {
    id: 'sparkleViolet',
    src: '/assets/stickers/sparkle-violet.png',
    alt: 'violet sparkle star sticker',
    finish: 'gloss',
    defaultWidth: 80,
    defaultRotate: -12,
  },
  ctrlKeycap: {
    id: 'ctrlKeycap',
    src: '/assets/stickers/ctrl-keycap.png',
    alt: 'Everything is under CTRL keycap sticker',
    finish: 'gloss',
    defaultWidth: 136,
    defaultRotate: -6,
  },
  aiDsBadge: {
    id: 'aiDsBadge',
    src: '/assets/stickers/ai-ds-badge.png',
    alt: 'AI & DS SECE B.Tech badge sticker',
    finish: 'matte',
    defaultWidth: 158,
    defaultRotate: 5,
  },
  smileyYellow: {
    id: 'smileyYellow',
    src: '/assets/stickers/smiley-yellow.png',
    alt: 'yellow smiley vinyl sticker',
    finish: 'gloss',
    defaultWidth: 84,
    defaultRotate: -10,
  },
  workFolderLime: {
    id: 'workFolderLime',
    src: '/assets/stickers/work-folder-lime.png',
    alt: 'WORK folder sticker',
    finish: 'holo',
    defaultWidth: 156,
    defaultRotate: -8,
  },
  creativeFolder: {
    id: 'creativeFolder',
    src: '/assets/stickers/creative-folder.png',
    alt: 'creative stuff folder sticker',
    finish: 'gloss',
    defaultWidth: 152,
    defaultRotate: 6,
  },
  shipIt: {
    id: 'shipIt',
    src: '/assets/stickers/ship-it.png',
    alt: 'SHIP IT check sticker',
    finish: 'matte',
    defaultWidth: 142,
    defaultRotate: -5,
  },
  progressTicket: {
    id: 'progressTicket',
    src: '/assets/stickers/progress-ticket.png',
    alt: 'Progress over perfection ticket sticker',
    finish: 'matte',
    defaultWidth: 152,
    defaultRotate: -9,
  },
  madeThoughts: {
    id: 'madeThoughts',
    src: '/assets/stickers/made-thoughts.png',
    alt: 'Made thoughts worth seeing starburst sticker',
    finish: 'matte',
    defaultWidth: 120,
    defaultRotate: 8,
  },
  futureReady: {
    id: 'futureReady',
    src: '/assets/stickers/future-ready.png',
    alt: 'Future Ready holographic globe sticker',
    finish: 'holo',
    defaultWidth: 152,
    defaultRotate: 9,
  },
  fps60: {
    id: 'fps60',
    src: '/assets/stickers/fps-60.png',
    alt: '60 FPS lightning badge sticker',
    finish: 'gloss',
    defaultWidth: 126,
    defaultRotate: -8,
  },
  bsodLaptop: {
    id: 'bsodLaptop',
    src: '/assets/stickers/bsod-laptop.png',
    alt: 'Retro blue screen laptop sticker',
    finish: 'gloss',
    defaultWidth: 150,
    defaultRotate: -7,
  },
  overthinkDesign: {
    id: 'overthinkDesign',
    src: '/assets/stickers/overthink-design.png',
    alt: 'Overthink design repeat sticker',
    finish: 'matte',
    defaultWidth: 148,
    defaultRotate: 6,
  },
  noLimits: {
    id: 'noLimits',
    src: '/assets/stickers/no-limits.png',
    alt: 'NO LIMITS neon sticker',
    finish: 'holo',
    defaultWidth: 158,
    defaultRotate: -5,
  },
  buildLearnShip: {
    id: 'buildLearnShip',
    src: '/assets/stickers/build-learn-ship.png',
    alt: 'BUILD LEARN SHIP banner sticker',
    finish: 'matte',
    defaultWidth: 162,
    defaultRotate: 4,
  },
  lightSpeed: {
    id: 'lightSpeed',
    src: '/assets/stickers/light-speed.png',
    alt: 'Light Speed pixel spaceship sticker',
    finish: 'gloss',
    defaultWidth: 160,
    defaultRotate: -4,
  },
  clock0901: {
    id: 'clock0901',
    src: '/assets/stickers/clock-0901.png',
    alt: '09:01 orbital clock sticker',
    finish: 'gloss',
    defaultWidth: 138,
    defaultRotate: 8,
  },
  webgl3d: {
    id: 'webgl3d',
    src: '/assets/stickers/webgl-3d.png',
    alt: 'WebGL 3D shader cube sticker',
    finish: 'holo',
    defaultWidth: 144,
    defaultRotate: -7,
  },
  noBadVibes: {
    id: 'noBadVibes',
    src: '/assets/stickers/no-bad-vibes.png',
    alt: 'No Bad Vibes warning triangle sticker',
    finish: 'matte',
    defaultWidth: 138,
    defaultRotate: 6,
  },
  turnIdeas: {
    id: 'turnIdeas',
    src: '/assets/stickers/turn-ideas.png',
    alt: 'Turn ideas into impact sticker',
    finish: 'matte',
    defaultWidth: 142,
    defaultRotate: -8,
  },
  openSource: {
    id: 'openSource',
    src: '/assets/stickers/open-source.png',
    alt: 'Open Source public repos sticker',
    finish: 'gloss',
    defaultWidth: 148,
    defaultRotate: -5,
  },
  debugMode: {
    id: 'debugMode',
    src: '/assets/stickers/debug-mode.png',
    alt: 'Debug mode zero errors sticker',
    finish: 'matte',
    defaultWidth: 142,
    defaultRotate: 6,
  },
  reactTs: {
    id: 'reactTs',
    src: '/assets/stickers/react-ts.png',
    alt: 'React TypeScript Vite 6 sticker',
    finish: 'gloss',
    defaultWidth: 140,
    defaultRotate: -6,
  },
  coffeeCode: {
    id: 'coffeeCode',
    src: '/assets/stickers/coffee-code.png',
    alt: 'Code and Chai mug sticker',
    finish: 'matte',
    defaultWidth: 130,
    defaultRotate: 7,
  },
  stickerDiamond: {
    id: 'stickerDiamond',
    src: '/assets/stickers/sticker-diamond.png',
    alt: 'Holographic retro diamond sticker',
    finish: 'holo',
    defaultWidth: 136,
    defaultRotate: 8,
  },
  dontJustExist: {
    id: 'dontJustExist',
    src: '/assets/stickers/dont-just-exist.png',
    alt: 'Dont just exist create sticker',
    finish: 'matte',
    defaultWidth: 146,
    defaultRotate: -6,
  },
  blackAsterisk: {
    id: 'blackAsterisk',
    src: '/assets/stickers/black-asterisk.png',
    alt: 'Die-cut black asterisk sticker',
    finish: 'matte',
    defaultWidth: 78,
    defaultRotate: 14,
  },
};

export type StickerId = keyof typeof STICKER_CATALOG;

const PROJECT_POOL: StickerAsset[] = [
  STICKER_CATALOG.shipIt,
  STICKER_CATALOG.openSource,
  STICKER_CATALOG.reactTs,
  STICKER_CATALOG.debugMode,
  STICKER_CATALOG.buildLearnShip,
  STICKER_CATALOG.webgl3d,
  STICKER_CATALOG.fps60,
  STICKER_CATALOG.lightSpeed,
  STICKER_CATALOG.coffeeCode,
  STICKER_CATALOG.stickerDiamond,
  STICKER_CATALOG.dontJustExist,
  STICKER_CATALOG.aiDsBadge,
  STICKER_CATALOG.madeThoughts,
  STICKER_CATALOG.jkDevSeal,
  STICKER_CATALOG.noLimits,
  STICKER_CATALOG.futureReady,
  STICKER_CATALOG.turnIdeas,
  STICKER_CATALOG.progressTicket,
  STICKER_CATALOG.overthinkDesign,
  STICKER_CATALOG.smileyYellow,
  STICKER_CATALOG.sparkleViolet,
  STICKER_CATALOG.blackAsterisk,
  STICKER_CATALOG.workFolderLime,
  STICKER_CATALOG.creativeFolder,
];

function hashSlug(slug: string): number {
  let h = 2166136261;
  for (let i = 0; i < slug.length; i++) {
    h ^= slug.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export interface FreeStickerPlacement {
  sticker: StickerAsset;
  anchor: { xPct: number; yPct: number };
  flyFrom?: { x: number; y: number };
  flyDelay?: number;
  flyDuration?: number;
  width?: number;
  rotate?: number;
  finish?: StickerFinish;
}

/**
 * Deterministically assigns 3 unique free-roaming stickers to every /projects/:slug page
 * (including vel-studio-web, playforge, neurocore, etc.), positioned in open desk margins.
 */
export function getProjectStickers(slug: string): FreeStickerPlacement[] {
  const seed = hashSlug(slug || 'project');
  const len = PROJECT_POOL.length;
  const pick = (step: number) => PROJECT_POOL[(seed + step * 7) % len];
  const s1 = pick(0);
  let s2 = pick(1);
  if (s2.id === s1.id) s2 = PROJECT_POOL[(seed + 11) % len];
  let s3 = pick(2);
  if (s3.id === s1.id || s3.id === s2.id) s3 = PROJECT_POOL[(seed + 17) % len];

  return [
    {
      sticker: s1,
      anchor: { xPct: 0.068, yPct: 0.16 },
      flyFrom: { x: -190, y: -90 },
      flyDelay: 0.1,
      width: Math.min(s1.defaultWidth, 146),
      rotate: -9 + (seed % 7),
    },
    {
      sticker: s2,
      anchor: { xPct: 0.932, yPct: 0.25 },
      flyFrom: { x: 190, y: -60 },
      flyDelay: 0.22,
      width: Math.min(s2.defaultWidth, 146),
      rotate: 4 + (seed % 8),
    },
    {
      sticker: s3,
      anchor: { xPct: 0.072, yPct: 0.68 },
      flyFrom: { x: -180, y: 110 },
      flyDelay: 0.34,
      width: Math.min(s3.defaultWidth, 144),
      rotate: -7 + (seed % 6),
    },
  ];
}
