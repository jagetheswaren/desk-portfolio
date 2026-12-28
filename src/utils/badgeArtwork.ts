import QRCode from 'qrcode';
import { profile } from '@/data/profile';
import { loadHtmlImage, loadWhiteSvgIcon } from '@/three/helpers';

// Exact React Bits Lanyard portrait aspect ratio (1.6 x 2.25)
const TEX_W = 1024;
const TEX_H = Math.round((TEX_W * 2.25) / 1.6); // 1440

// React Bits punched slot coordinates: width 0.34, height 0.07, centerY = 2.25/2 - 0.13 = 0.995
const SLOT_W = (0.34 / 1.6) * TEX_W;
const SLOT_H = (0.07 / 2.25) * TEX_H;
const SLOT_X = (TEX_W - SLOT_W) / 2;
const SLOT_Y = ((2.25 / 2 - (0.995 + 0.07 / 2)) / 2.25) * TEX_H;

const BACK_ICON_SLOTS = [
  { x: 0.21, y: 0.79, size: 0.145, icon: '/icons/linkedin.svg' },
  { x: 0.4275, y: 0.79, size: 0.145, icon: '/icons/github.svg' },
  { x: 0.645, y: 0.79, size: 0.145, icon: '/icons/instagram.svg' },
];

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export interface BadgeArtworkUrls {
  frontUrl: string;
  backUrl: string;
  strapUrl: string;
}

/**
 * Generates crisp 1024x1440 front & back badge artwork plus a repeatable woven
 * lanyard strap texture matching the exact React Bits <Lanyard /> aspect ratio.
 * Zero baked holes, zero AI watermarks, zero phone number, zero unconfigured X icon.
 */
export async function buildBadgeArtworkUrls(): Promise<BadgeArtworkUrls> {
  const portrait = await loadHtmlImage('/images/id-portrait-clean.webp');

  // --- FRONT FACE ---
  const fc = document.createElement('canvas');
  fc.width = TEX_W;
  fc.height = TEX_H;
  const f = fc.getContext('2d')!;

  f.fillStyle = '#0d0e13';
  f.fillRect(0, 0, TEX_W, TEX_H);

  // Architectural cropped "JK" monogram (cream left, cobalt right)
  f.save();
  f.fillStyle = '#F4F1EA';
  f.font = '900 940px "Archivo Black", "Inter", sans-serif';
  f.fillText('J', -58, 845);
  f.fillStyle = '#1F4FD8';
  f.fillRect(512, 0, 512, 915);
  f.fillStyle = '#0D2980';
  f.font = '900 920px "Archivo Black", "Inter", sans-serif';
  f.fillText('K', 458, 825);
  f.restore();

  // Obsidian lower panel & subtle left margin registration band
  f.fillStyle = '#0d0e13';
  f.fillRect(0, 910, TEX_W, TEX_H - 910);
  f.fillStyle = 'rgba(244,241,234,0.05)';
  f.fillRect(0, 0, 38, TEX_H);

  f.save();
  f.translate(28, 1180);
  f.rotate(-Math.PI / 2);
  f.fillStyle = 'rgba(244,241,234,0.56)';
  f.font = '500 19px "JetBrains Mono", monospace';
  f.fillText('DEV-2026  ·  SECE  ·  POLLACHI TN  ·  VERIFIED BADGE', 0, 0);
  f.restore();

  // Subtle keyline exactly aligned around React Bits stadium slot
  f.strokeStyle = 'rgba(244,241,234,0.45)';
  f.lineWidth = 4;
  drawRoundedRect(f, SLOT_X - 18, SLOT_Y - 14, SLOT_W + 36, SLOT_H + 28, (SLOT_H + 28) / 2);
  f.stroke();

  // Unmodified sharp studio portrait (grayscale editorial framing)
  const px = 212;
  const py = 205;
  const pw = 600;
  const ph = 680;
  f.save();
  drawRoundedRect(f, px - 10, py - 10, pw + 20, ph + 20, 30);
  f.fillStyle = '#F4F1EA';
  f.fill();
  drawRoundedRect(f, px, py, pw, ph, 22);
  f.clip();
  f.filter = 'grayscale(1) contrast(1.08) brightness(1.03)';
  const srcAspect = portrait.width / portrait.height;
  const dstAspect = pw / ph;
  let sx = 0;
  let sy = 0;
  let sw = portrait.width;
  let sh = portrait.height;
  if (srcAspect > dstAspect) {
    sw = portrait.height * dstAspect;
    sx = (portrait.width - sw) / 2;
  } else {
    sh = portrait.width / dstAspect;
    sy = Math.max(0, (portrait.height - sh) * 0.14);
  }
  f.drawImage(portrait, sx, sy, sw, sh, px, py, pw, ph);
  f.restore();

  // Issue pill tag
  f.fillStyle = '#F4F1EA';
  drawRoundedRect(f, px + pw - 162, py + 20, 142, 42, 6);
  f.fill();
  f.fillStyle = '#0B0B0F';
  f.font = '700 21px "JetBrains Mono", monospace';
  f.textAlign = 'center';
  f.fillText('ID · 2026', px + pw - 91, py + 49);

  // Name, cobalt rule, role & discipline
  f.textAlign = 'center';
  f.fillStyle = '#F4F1EA';
  f.font = '700 82px "Space Grotesk", "Inter", sans-serif';
  f.fillText(profile.name, TEX_W / 2, 1028);

  f.fillStyle = '#1F4FD8';
  f.fillRect(142, 1064, TEX_W - 284, 7);

  f.fillStyle = 'rgba(244,241,234,0.92)';
  f.font = '500 44px "Inter", sans-serif';
  f.fillText(profile.role, TEX_W / 2, 1134);

  f.fillStyle = 'rgba(244,241,234,0.74)';
  f.font = '500 23px "JetBrains Mono", monospace';
  f.fillText('AI & DATA SCIENCE  ·  SECE', TEX_W / 2, 1184);

  // Geometric barcode strip
  const bx = 262;
  const by = 1236;
  const bw = 500;
  const bh = 118;
  f.fillStyle = '#F4F1EA';
  drawRoundedRect(f, bx, by, bw, bh, 8);
  f.fill();
  f.fillStyle = '#0B0B0F';
  let cursor = bx + 30;
  let seed = 8231;
  while (cursor < bx + bw - 34) {
    seed = (seed * 16807) % 2147483647;
    const barW = 3 + (seed % 4) * 3;
    const gapW = 3 + ((seed >> 3) % 3) * 3;
    if (cursor + barW <= bx + bw - 30) {
      f.fillRect(cursor, by + 16, barW, 68);
    }
    cursor += barW + gapW;
  }
  f.font = '600 18px "JetBrains Mono", monospace';
  f.fillText('J K  -  2 0 2 6  -  D E V', TEX_W / 2, by + 104);

  // --- BACK FACE ---
  const bc = document.createElement('canvas');
  bc.width = TEX_W;
  bc.height = TEX_H;
  const b = bc.getContext('2d')!;

  b.fillStyle = '#0d0e13';
  b.fillRect(0, 0, TEX_W, TEX_H);

  // Architectural cobalt L-stripe echoing front side
  b.fillStyle = '#1F4FD8';
  b.fillRect(0, 0, 290, 480);
  b.fillStyle = '#F4F1EA';
  b.fillRect(0, 480, 128, 32);

  b.strokeStyle = 'rgba(244,241,234,0.45)';
  b.lineWidth = 4;
  drawRoundedRect(b, SLOT_X - 18, SLOT_Y - 14, SLOT_W + 36, SLOT_H + 28, (SLOT_H + 28) / 2);
  b.stroke();

  b.fillStyle = 'rgba(244,241,234,0.62)';
  b.font = '500 22px "JetBrains Mono", monospace';
  b.textAlign = 'right';
  b.fillText('VERIFIED PUBLIC HUB', TEX_W - 64, 212);
  b.fillStyle = 'rgba(244,241,234,0.4)';
  b.font = '500 18px "JetBrains Mono", monospace';
  b.fillText('GITHUB.COM/JAGETHESWAREN', TEX_W - 64, 246);

  // Crisp real scannable QR code
  const qrBoxSize = 580;
  const qx = (TEX_W - qrBoxSize) / 2;
  const qy = 315;
  b.fillStyle = '#F4F1EA';
  drawRoundedRect(b, qx, qy, qrBoxSize, qrBoxSize, 38);
  b.fill();

  const qrCanvas = document.createElement('canvas');
  await QRCode.toCanvas(qrCanvas, profile.contactHubUrl, {
    width: 496,
    margin: 1,
    errorCorrectionLevel: 'M',
    color: { dark: '#0B0B0F', light: '#F4F1EA' },
  });
  b.drawImage(qrCanvas, qx + 42, qy + 42, 496, 496);

  b.textAlign = 'center';
  b.fillStyle = '#F4F1EA';
  b.font = '700 62px "Space Grotesk", "Inter", sans-serif';
  b.fillText('Scan to connect', TEX_W / 2, 1012);

  b.fillStyle = '#1F4FD8';
  b.fillRect(142, 1046, TEX_W - 284, 6);

  // 3 verified white social icons (LinkedIn, GitHub, Instagram — X omitted)
  await Promise.all(
    BACK_ICON_SLOTS.map(async (slot) => {
      const sx = slot.x * TEX_W;
      const sy = slot.y * TEX_H;
      const s = slot.size * TEX_W;
      b.strokeStyle = 'rgba(244,241,234,0.82)';
      b.lineWidth = 6;
      drawRoundedRect(b, sx, sy, s, s, 26);
      b.stroke();
      try {
        const img = await loadWhiteSvgIcon(slot.icon);
        const iconSz = s * 0.52;
        b.drawImage(img, sx + (s - iconSz) / 2, sy + (s - iconSz) / 2, iconSz, iconSz);
      } catch {
        // leave clean rounded outline
      }
    }),
  );

  b.fillStyle = 'rgba(244,241,234,0.42)';
  b.font = '500 19px "JetBrains Mono", monospace';
  b.fillText('NO PRIVATE PHONE DATA  ·  DESK EDITION V4', TEX_W / 2, 1392);

  // --- HORIZONTAL REPEATABLE STRAP BAND TEXTURE (React Bits rotates 90 deg) ---
  const sc = document.createElement('canvas');
  sc.width = 512;
  sc.height = 192;
  const sctx = sc.getContext('2d')!;
  sctx.fillStyle = '#181b24';
  sctx.fillRect(0, 0, sc.width, sc.height);

  // Diagonal woven grain lines
  for (let x = -192; x < 704; x += 8) {
    sctx.strokeStyle = x % 16 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.22)';
    sctx.lineWidth = 2.5;
    sctx.beginPath();
    sctx.moveTo(x, 0);
    sctx.lineTo(x + 96, sc.height);
    sctx.stroke();
  }

  // Cobalt trim stripes along both borders
  sctx.fillStyle = '#2b66ff';
  sctx.fillRect(0, 12, sc.width, 9);
  sctx.fillRect(0, sc.height - 21, sc.width, 9);

  // Visible dashed hem stitching
  sctx.strokeStyle = 'rgba(244,241,234,0.52)';
  sctx.lineWidth = 2.5;
  sctx.setLineDash([10, 8]);
  [28, sc.height - 28].forEach((sy) => {
    sctx.beginPath();
    sctx.moveTo(0, sy);
    sctx.lineTo(sc.width, sy);
    sctx.stroke();
  });

  // Subtle woven brand monogram repeating down the polyester band
  sctx.setLineDash([]);
  sctx.fillStyle = 'rgba(244,241,234,0.72)';
  sctx.font = '700 26px "JetBrains Mono", monospace';
  sctx.textAlign = 'center';
  sctx.textBaseline = 'middle';
  sctx.fillText('JK  ·  SOFTWARE DEVELOPER', sc.width / 2, sc.height / 2);

  return {
    frontUrl: fc.toDataURL('image/png'),
    backUrl: bc.toDataURL('image/png'),
    strapUrl: sc.toDataURL('image/png'),
  };
}
