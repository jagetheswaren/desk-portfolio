import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Environment, Html, Lightformer } from '@react-three/drei';
import {
  BallCollider,
  CuboidCollider,
  Physics,
  RigidBody,
  useRopeJoint,
  type RapierRigidBody,
} from '@react-three/rapier';
import * as THREE from 'three';
import QRCode from 'qrcode';
import { profile } from '@/data/profile';
import {
  MAX_CANVAS_DPR,
  createPunchEyeletGeometry,
  createRoundedCardBodyGeometry,
  createRoundedCardFaceGeometry,
  loadHtmlImage,
  loadWhiteSvgIcon,
  type PunchSlotSpec,
} from './helpers';

// Authentic ISO/IEC 7810 ID-1 vertical proportions (~54×85.6 mm scaled to scene units)
// Sculptural ~1.5 mm product-studio thickness so chamfered white PVC core catches light clearly
const CARD_WIDTH = 1.62;
const CARD_HEIGHT = 2.57;
const CARD_RADIUS = 0.095;
const CARD_DEPTH = 0.068;
const CARD_BEVEL_THICKNESS = CARD_DEPTH * 0.16;
const CARD_TOTAL_THICKNESS = CARD_DEPTH + CARD_BEVEL_THICKNESS * 2;
const PUNCH_SLOT: PunchSlotSpec = {
  width: 0.44,
  height: 0.115,
  centerY: CARD_HEIGHT / 2 - 0.185,
};
const SEGMENT_LENGTH = 0.36;

// High-res programmatic canvas dimensions (zero baked holes or AI watermarks)
const TEX_W = 1024;
const TEX_H = Math.round((TEX_W * CARD_HEIGHT) / CARD_WIDTH); // 1624

// Mathematically aligned slot coordinates on front/back canvas textures (sub-pixel match)
const SLOT_PX_W = (PUNCH_SLOT.width / CARD_WIDTH) * TEX_W;
const SLOT_PX_H = (PUNCH_SLOT.height / CARD_HEIGHT) * TEX_H;
const SLOT_PX_X = (TEX_W - SLOT_PX_W) / 2;
const SLOT_PX_Y = ((CARD_HEIGHT / 2 - (PUNCH_SLOT.centerY + PUNCH_SLOT.height / 2)) / CARD_HEIGHT) * TEX_H;

// Exact coordinates for the 3 verified social icon slots on back canvas (X intentionally omitted)
const BACK_ICON_SLOTS = [
  { id: 'linkedin' as const, x: 0.21, y: 0.805, size: 0.145, icon: '/icons/linkedin.svg' },
  { id: 'github' as const, x: 0.4275, y: 0.805, size: 0.145, icon: '/icons/github.svg' },
  { id: 'instagram' as const, x: 0.645, y: 0.805, size: 0.145, icon: '/icons/instagram.svg' },
];

export interface LanyardCardProps {
  dropped: boolean;
  flipped: boolean;
  onToggleFlip: () => void;
  onPlaySound?: (sound: 'click' | 'peel' | 'badgeSwish', intensity?: number) => void;
  onContextLost?: () => void;
  className?: string;
}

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

/**
 * Generates paired color, bump, and roughness textures for a realistic
 * ~20 mm woven polyester lanyard strap with diagonal twill threads,
 * edge hem stitching, cobalt trim stripe, and box-stitched end fold.
 */
function useWovenStrapTextures() {
  return useMemo(() => {
    const W = 256;
    const H = 512;

    const colorCanvas = document.createElement('canvas');
    colorCanvas.width = W;
    colorCanvas.height = H;
    const cctx = colorCanvas.getContext('2d')!;

    const bumpCanvas = document.createElement('canvas');
    bumpCanvas.width = W;
    bumpCanvas.height = H;
    const bctx = bumpCanvas.getContext('2d')!;

    // Deep charcoal woven polyester base
    cctx.fillStyle = '#202430';
    cctx.fillRect(0, 0, W, H);
    bctx.fillStyle = '#707070';
    bctx.fillRect(0, 0, W, H);

    // Herringbone / diagonal twill weave threads
    for (let y = -W; y < H + W; y += 6) {
      cctx.strokeStyle = y % 12 === 0 ? 'rgba(255,255,255,0.065)' : 'rgba(0,0,0,0.28)';
      cctx.lineWidth = 2.4;
      cctx.beginPath();
      cctx.moveTo(0, y);
      cctx.lineTo(W / 2, y + 64);
      cctx.lineTo(W, y);
      cctx.stroke();

      bctx.strokeStyle = y % 12 === 0 ? '#c8c8c8' : '#303030';
      bctx.lineWidth = 2.4;
      bctx.beginPath();
      bctx.moveTo(0, y);
      bctx.lineTo(W / 2, y + 64);
      bctx.lineTo(W, y);
      bctx.stroke();
    }

    // Subtle cobalt edge trim stripes matching the badge accent (crisp under raking light)
    cctx.fillStyle = '#2b66ff';
    cctx.fillRect(14, 0, 10, H);
    cctx.fillRect(W - 24, 0, 10, H);

    // Visible woven hem stitching along both borders
    cctx.strokeStyle = 'rgba(235,240,255,0.5)';
    cctx.lineWidth = 2.6;
    cctx.setLineDash([8, 6]);
    [30, W - 30].forEach((sx) => {
      cctx.beginPath();
      cctx.moveTo(sx, 0);
      cctx.lineTo(sx, H);
      cctx.stroke();
    });

    // Subtle edge darkening for woven thickness
    const edgeGrad = cctx.createLinearGradient(0, 0, W, 0);
    edgeGrad.addColorStop(0, 'rgba(0,0,0,0.45)');
    edgeGrad.addColorStop(0.08, 'rgba(0,0,0,0)');
    edgeGrad.addColorStop(0.92, 'rgba(0,0,0,0)');
    edgeGrad.addColorStop(1, 'rgba(0,0,0,0.45)');
    cctx.fillStyle = edgeGrad;
    cctx.fillRect(0, 0, W, H);

    const colorTex = new THREE.CanvasTexture(colorCanvas);
    colorTex.colorSpace = THREE.SRGBColorSpace;
    colorTex.wrapS = THREE.ClampToEdgeWrapping;
    colorTex.wrapT = THREE.RepeatWrapping;
    colorTex.repeat.set(1, 3.2);
    colorTex.anisotropy = 4;

    const bumpTex = new THREE.CanvasTexture(bumpCanvas);
    bumpTex.wrapS = THREE.ClampToEdgeWrapping;
    bumpTex.wrapT = THREE.RepeatWrapping;
    bumpTex.repeat.set(1, 3.2);

    return { colorTex, bumpTex };
  }, []);
}

/**
 * Generates subtle matte laminated PVC micro-grain & hairline wear roughness map
 * so studio raking light reads as real manufactured plastic, not flat WebGL paint.
 */
function usePvcRoughnessTexture(): THREE.CanvasTexture {
  return useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d')!;
    // Base matte lamination roughness (~0.44 -> grey 112)
    ctx.fillStyle = 'rgb(112,112,112)';
    ctx.fillRect(0, 0, 512, 512);

    // Fine PVC bead grain
    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 6500; i++) {
      const v = 96 + Math.floor(rand() * 34);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(rand() * 512, rand() * 512, 2, 2);
    }

    // Very subtle real-world micro-scuffs near corners/edges
    ctx.strokeStyle = 'rgba(170,170,170,0.28)';
    ctx.lineWidth = 0.8;
    for (let i = 0; i < 18; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (rand() - 0.5) * 44, y + (rand() - 0.5) * 18);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }, []);
}

/**
 * Generates brushed stainless steel micro-scratch roughness map for crimp & clasp.
 */
function useBrushedMetalTexture(): THREE.CanvasTexture {
  return useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = 'rgb(58,58,58)';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 2) {
      const v = 42 + ((y * 13) % 34);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(0, y, 256, 1.5);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }, []);
}

/**
 * Builds crisp programmatic 1024×1630 PVC front & back textures:
 * - Zero fake baked holes or blank AI stickers
 * - Uses unmodified sharp studio portrait (resized from user's 1122×1402 photo)
 * - Real 512×512 QR code + 3 pure-white verified social icons (LinkedIn, GitHub, Instagram)
 */
function useBadgeCardTextures(): {
  frontTex: THREE.CanvasTexture | null;
  backTex: THREE.CanvasTexture | null;
} {
  const [textures, setTextures] = useState<{
    frontTex: THREE.CanvasTexture | null;
    backTex: THREE.CanvasTexture | null;
  }>({ frontTex: null, backTex: null });

  useEffect(() => {
    let disposed = false;
    let front: THREE.CanvasTexture | null = null;
    let back: THREE.CanvasTexture | null = null;

    async function build() {
      const portrait = await loadHtmlImage('/images/id-portrait-clean.webp');

      // --- FRONT FACE ---
      const fc = document.createElement('canvas');
      fc.width = TEX_W;
      fc.height = TEX_H;
      const f = fc.getContext('2d')!;

      // Matte PVC base (deep archival obsidian black)
      f.fillStyle = '#0d0e13';
      f.fillRect(0, 0, TEX_W, TEX_H);

      // Oversized cropped architectural "JK" monogram geometry (cream left, cobalt right)
      f.save();
      f.fillStyle = '#F4F1EA';
      f.font = '900 1080px "Archivo Black", "Inter", sans-serif';
      f.fillText('J', -70, 955);
      f.fillStyle = '#1F4FD8';
      f.fillRect(508, 0, 516, 1020);
      f.fillStyle = '#0D2980';
      f.font = '900 1040px "Archivo Black", "Inter", sans-serif';
      f.fillText('K', 455, 920);
      f.restore();

      // Subtle architectural grid registration rule & dark lower panel
      f.fillStyle = '#111217';
      f.fillRect(0, 1015, TEX_W, TEX_H - 1015);
      f.fillStyle = 'rgba(244,241,234,0.05)';
      f.fillRect(0, 0, 38, TEX_H);

      // Subtle vertical printed microtext along left margin
      f.save();
      f.translate(28, 1280);
      f.rotate(-Math.PI / 2);
      f.fillStyle = 'rgba(244,241,234,0.58)';
      f.font = '500 20px "JetBrains Mono", monospace';
      f.fillText('DEV-2026  ·  SECE  ·  POLLACHI TN  ·  VERIFIED PUBLIC BADGE', 0, 0);
      f.restore();

      // Exact sub-pixel keyline aligning with the 3D punched slot & brushed steel eyelet
      f.strokeStyle = 'rgba(244,241,234,0.42)';
      f.lineWidth = 4;
      drawRoundedRect(f, SLOT_PX_X - 18, SLOT_PX_Y - 18, SLOT_PX_W + 36, SLOT_PX_H + 36, (SLOT_PX_H + 36) / 2);
      f.stroke();

      // Portrait frame centered nicely below punched slot
      const px = 192;
      const py = 278;
      const pw = 640;
      const ph = 750;
      f.save();
      drawRoundedRect(f, px - 10, py - 10, pw + 20, ph + 20, 32);
      f.fillStyle = '#F4F1EA';
      f.fill();
      drawRoundedRect(f, px, py, pw, ph, 24);
      f.clip();
      f.filter = 'grayscale(1) contrast(1.08) brightness(1.03)';
      // Draw cover crop preserving natural head/shoulders framing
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

      // Crisp small issue pill tag top-right of portrait
      f.fillStyle = '#F4F1EA';
      drawRoundedRect(f, px + pw - 168, py + 22, 146, 44, 6);
      f.fill();
      f.fillStyle = '#0B0B0F';
      f.font = '700 22px "JetBrains Mono", monospace';
      f.textAlign = 'center';
      f.fillText('ID · 2026', px + pw - 95, py + 52);

      // Name, cobalt divider, role & discipline
      f.textAlign = 'center';
      f.fillStyle = '#F4F1EA';
      f.font = '700 84px "Space Grotesk", "Inter", sans-serif';
      f.fillText(profile.name, TEX_W / 2, 1148);

      f.fillStyle = '#1F4FD8';
      f.fillRect(142, 1188, TEX_W - 284, 7);

      f.fillStyle = 'rgba(244,241,234,0.92)';
      f.font = '500 46px "Inter", sans-serif';
      f.fillText(profile.role, TEX_W / 2, 1262);

      f.fillStyle = 'rgba(244,241,234,0.74)';
      f.font = '500 24px "JetBrains Mono", monospace';
      f.fillText('AI & DATA SCIENCE  ·  SECE', TEX_W / 2, 1318);

      // Crisp printed Code-39-style geometric barcode strip
      const bx = 262;
      const by = 1388;
      const bw = 500;
      const bh = 126;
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
          f.fillRect(cursor, by + 16, barW, 74);
        }
        cursor += barW + gapW;
      }
      f.font = '600 18px "JetBrains Mono", monospace';
      f.fillText('J K  -  2 0 2 6  -  D E V', TEX_W / 2, by + 112);

      // Subtle print grain over PVC front
      for (let i = 0; i < 2400; i++) {
        seed = (seed * 16807) % 2147483647;
        const x = (seed % 1000) / 1000 * TEX_W;
        seed = (seed * 16807) % 2147483647;
        const y = (seed % 1000) / 1000 * TEX_H;
        f.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.03)';
        f.fillRect(x, y, 2, 2);
      }

      // --- BACK FACE ---
      const bc = document.createElement('canvas');
      bc.width = TEX_W;
      bc.height = TEX_H;
      const b = bc.getContext('2d')!;

      b.fillStyle = '#111217';
      b.fillRect(0, 0, TEX_W, TEX_H);

      // Subtle architectural cobalt L-stripe echoing front side
      b.fillStyle = '#1F4FD8';
      b.fillRect(0, 0, 290, 560);
      b.fillStyle = '#F4F1EA';
      b.fillRect(0, 560, 128, 36);

      // Exact sub-pixel keyline around punched slot & steel eyelet
      b.strokeStyle = 'rgba(244,241,234,0.42)';
      b.lineWidth = 4;
      drawRoundedRect(b, SLOT_PX_X - 18, SLOT_PX_Y - 18, SLOT_PX_W + 36, SLOT_PX_H + 36, (SLOT_PX_H + 36) / 2);
      b.stroke();

      // Top microtext header
      b.fillStyle = 'rgba(244,241,234,0.58)';
      b.font = '500 22px "JetBrains Mono", monospace';
      b.textAlign = 'right';
      b.fillText('VERIFIED PUBLIC HUB', TEX_W - 64, 240);
      b.fillStyle = 'rgba(244,241,234,0.38)';
      b.font = '500 18px "JetBrains Mono", monospace';
      b.fillText('GITHUB.COM/JAGETHESWAREN', TEX_W - 64, 276);

      // Real high-res 512×512 QR code inside rounded off-white panel
      const qrBoxSize = 620;
      const qx = (TEX_W - qrBoxSize) / 2;
      const qy = 390;
      b.fillStyle = '#F4F1EA';
      drawRoundedRect(b, qx, qy, qrBoxSize, qrBoxSize, 42);
      b.fill();

      const qrCanvas = document.createElement('canvas');
      await QRCode.toCanvas(qrCanvas, profile.contactHubUrl, {
        width: 512,
        margin: 1,
        errorCorrectionLevel: 'M',
        color: { dark: '#0B0B0F', light: '#F4F1EA' },
      });
      b.drawImage(qrCanvas, qx + 54, qy + 54, 512, 512);

      // "Scan to connect" & divider
      b.textAlign = 'center';
      b.fillStyle = '#F4F1EA';
      b.font = '700 66px "Space Grotesk", "Inter", sans-serif';
      b.fillText('Scan to connect', TEX_W / 2, 1142);

      b.fillStyle = '#1F4FD8';
      b.fillRect(142, 1184, TEX_W - 284, 6);

      // 3 crisp verified social icon boxes (LinkedIn, GitHub, Instagram — X omitted)
      await Promise.all(
        BACK_ICON_SLOTS.map(async (slot) => {
          const sx = slot.x * TEX_W;
          const sy = slot.y * TEX_H;
          const s = slot.size * TEX_W;
          b.strokeStyle = 'rgba(244,241,234,0.8)';
          b.lineWidth = 6;
          drawRoundedRect(b, sx, sy, s, s, 26);
          b.stroke();

          try {
            const img = await loadWhiteSvgIcon(slot.icon);
            const iconSz = s * 0.52;
            b.drawImage(img, sx + (s - iconSz) / 2, sy + (s - iconSz) / 2, iconSz, iconSz);
          } catch {
            // keep crisp empty border if icon fails
          }
        }),
      );

      // Bottom subtle manufacturing footer
      b.fillStyle = 'rgba(244,241,234,0.42)';
      b.font = '500 20px "JetBrains Mono", monospace';
      b.fillText('NO PRIVATE PHONE DATA  ·  DESK EDITION V4', TEX_W / 2, 1540);

      if (disposed) return;

      front = new THREE.CanvasTexture(fc);
      front.colorSpace = THREE.SRGBColorSpace;
      front.anisotropy = 4;
      front.needsUpdate = true;

      back = new THREE.CanvasTexture(bc);
      back.colorSpace = THREE.SRGBColorSpace;
      back.anisotropy = 4;
      back.needsUpdate = true;

      setTextures({ frontTex: front, backTex: back });
    }

    void build();

    return () => {
      disposed = true;
      front?.dispose();
      back?.dispose();
    };
  }, []);

  return textures;
}

function useBoxStitchTabTexture(): THREE.CanvasTexture {
  return useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 160;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#1f2330';
    ctx.fillRect(0, 0, 256, 160);
    // Subtle cobalt edge stripes matching lanyard strap
    ctx.fillStyle = '#2b66ff';
    ctx.fillRect(14, 0, 10, 160);
    ctx.fillRect(232, 0, 10, 160);
    // Authentic box-and-cross stitching securing the strap loop above the steel crimp
    ctx.strokeStyle = 'rgba(236,241,252,0.72)';
    ctx.lineWidth = 4;
    ctx.setLineDash([9, 6]);
    ctx.strokeRect(48, 28, 160, 104);
    ctx.beginPath();
    ctx.moveTo(48, 28);
    ctx.lineTo(208, 132);
    ctx.moveTo(208, 28);
    ctx.lineTo(48, 132);
    ctx.stroke();
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);
}

/**
 * Brushed stainless steel lanyard crimp with chamfered side rivets, box-stitched end fold,
 * D-ring, sculpted swivel barrel, and sculpted lobster clasp J-hook with recessed spring gate
 * passing cleanly through the punched steel-eyelet slot without clipping.
 */
function MetalClaspAssembly({ brushedRoughness }: { brushedRoughness: THREE.CanvasTexture }) {
  const boxStitchTex = useBoxStitchTabTexture();
  useEffect(() => () => boxStitchTex.dispose(), [boxStitchTex]);

  const steelProps = {
    color: '#eff2f7',
    metalness: 0.72,
    roughness: 1,
    roughnessMap: brushedRoughness,
    envMapIntensity: 1.5,
  };
  const polishedSteelProps = {
    color: '#f4f6fa',
    metalness: 0.88,
    roughness: 0.22,
    envMapIntensity: 1.5,
  };

  return (
    <group position={[0, CARD_HEIGHT / 2 - 0.035, 0]}>
      {/* Box-stitched folded polyester strap tab gripped by steel crimp */}
      <mesh position={[0, 0.50, 0]}>
        <boxGeometry args={[0.372, 0.23, 0.072]} />
        <meshStandardMaterial map={boxStitchTex} roughness={0.86} metalness={0.02} />
      </mesh>
      {/* Brushed stainless-steel crimp collar with beveled shoulder caps */}
      <mesh position={[0, 0.365, 0]}>
        <boxGeometry args={[0.425, 0.14, 0.098]} />
        <meshStandardMaterial {...steelProps} />
      </mesh>
      <mesh position={[0, 0.435, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.049, 0.049, 0.425, 16]} />
        <meshStandardMaterial {...polishedSteelProps} />
      </mesh>
      <mesh position={[0, 0.295, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.044, 0.044, 0.425, 16]} />
        <meshStandardMaterial {...polishedSteelProps} />
      </mesh>
      {/* Twin pressed steel crimp rivets (front & back symmetry) */}
      {[-0.145, 0.145].flatMap((rx) =>
        [0.05, -0.05].map((rz) => (
          <mesh key={`${rx}-${rz}`} position={[rx, 0.365, rz]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.022, 0.022, 0.012, 12]} />
            <meshStandardMaterial color="#d8dde6" metalness={0.86} roughness={0.28} />
          </mesh>
        )),
      )}
      {/* D-ring connecting crimp down to swivel */}
      <mesh position={[0, 0.225, 0]} rotation={[0, 0, Math.PI]}>
        <torusGeometry args={[0.145, 0.027, 14, 28, Math.PI]} />
        <meshStandardMaterial {...polishedSteelProps} />
      </mesh>
      <mesh position={[-0.145, 0.255, 0]}>
        <cylinderGeometry args={[0.027, 0.027, 0.08, 12]} />
        <meshStandardMaterial {...polishedSteelProps} />
      </mesh>
      <mesh position={[0.145, 0.255, 0]}>
        <cylinderGeometry args={[0.027, 0.027, 0.08, 12]} />
        <meshStandardMaterial {...polishedSteelProps} />
      </mesh>
      {/* Sculpted swivel barrel joint + collar ring */}
      <mesh position={[0, 0.165, 0]}>
        <cylinderGeometry args={[0.078, 0.078, 0.028, 22]} />
        <meshStandardMaterial {...polishedSteelProps} />
      </mesh>
      <mesh position={[0, 0.105, 0]}>
        <cylinderGeometry args={[0.062, 0.074, 0.10, 22]} />
        <meshStandardMaterial {...steelProps} />
      </mesh>
      {/* Lobster clasp loop passing visibly through the punched steel-eyelet slot */}
      <mesh position={[0, -0.055, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.132, 0.026, 14, 28]} />
        <meshStandardMaterial {...polishedSteelProps} />
      </mesh>
      {/* Sculpted lobster clasp spine & spring pivot rivet */}
      <mesh position={[0.015, 0.01, 0.024]} rotation={[0, 0, -0.18]}>
        <boxGeometry args={[0.056, 0.105, 0.04]} />
        <meshStandardMaterial {...steelProps} />
      </mesh>
      <mesh position={[0.02, -0.02, 0.045]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.016, 0.016, 0.012, 12]} />
        <meshStandardMaterial color="#adb4c2" metalness={0.94} roughness={0.22} />
      </mesh>
      {/* Thumb spring trigger lever on lobster clasp */}
      <mesh position={[0.064, 0.012, 0.02]} rotation={[0, 0, -0.5]}>
        <boxGeometry args={[0.058, 0.026, 0.028]} />
        <meshStandardMaterial {...polishedSteelProps} />
      </mesh>
    </group>
  );
}

interface BandRigProps {
  dropped: boolean;
  flipped: boolean;
  onToggleFlip: () => void;
  onPlaySound?: (sound: 'click' | 'peel' | 'badgeSwish', intensity?: number) => void;
}

function LanyardPhysicsWorld({ dropped, flipped, onToggleFlip, onPlaySound }: BandRigProps) {
  const { size, viewport } = useThree();
  const { frontTex, backTex } = useBadgeCardTextures();
  const strapTex = useWovenStrapTextures();
  const pvcRoughness = usePvcRoughnessTexture();
  const brushedRoughness = useBrushedMetalTexture();

  // Geometries allocated once with genuine punched slot holes + steel eyelet sleeve
  const faceGeo = useMemo(
    () => createRoundedCardFaceGeometry(CARD_WIDTH, CARD_HEIGHT, CARD_RADIUS, PUNCH_SLOT),
    [],
  );
  const bodyGeo = useMemo(
    () =>
      createRoundedCardBodyGeometry(CARD_WIDTH, CARD_HEIGHT, CARD_RADIUS, CARD_DEPTH, PUNCH_SLOT),
    [],
  );
  const eyeletGeo = useMemo(
    () => createPunchEyeletGeometry(PUNCH_SLOT, CARD_TOTAL_THICKNESS, 0.032),
    [],
  );
  const strapGeo = useMemo(() => new THREE.BufferGeometry(), []);

  useEffect(() => {
    return () => {
      faceGeo.dispose();
      bodyGeo.dispose();
      eyeletGeo.dispose();
      strapGeo.dispose();
      strapTex.colorTex.dispose();
      strapTex.bumpTex.dispose();
      pvcRoughness.dispose();
      brushedRoughness.dispose();
    };
  }, [faceGeo, bodyGeo, eyeletGeo, strapGeo, strapTex, pvcRoughness, brushedRoughness]);

  // Suspended directly from top-left edge of screen clear of desk clipboard & smartphone
  const isNarrow = size.width < 768;
  const anchorX = isNarrow ? 0 : -viewport.width * 0.355;
  const anchorY = viewport.height * 0.54;

  const fixedRef = useRef<RapierRigidBody>(null);
  const j1Ref = useRef<RapierRigidBody>(null);
  const j2Ref = useRef<RapierRigidBody>(null);
  const j3Ref = useRef<RapierRigidBody>(null);
  const j4Ref = useRef<RapierRigidBody>(null);
  const cardRef = useRef<RapierRigidBody>(null);

  const flipGroupRef = useRef<THREE.Group>(null);
  const flipAngleRef = useRef(0);
  const flipVelRef = useRef(0);
  const floatTiltXRef = useRef(0);
  const floatTiltYRef = useRef(-0.18);
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const sync = () => {
      reducedMotionRef.current = Boolean(mq?.matches);
    };
    sync();
    mq?.addEventListener?.('change', sync);
    return () => mq?.removeEventListener?.('change', sync);
  }, []);

  const [dragging, setDragging] = useState(false);
  const dragOffset = useRef(new THREE.Vector3());
  const dragStartPx = useRef({ x: 0, y: 0 });
  const dragTarget = useRef(new THREE.Vector3());
  const didDropRef = useRef(false);

  // Rope joints connecting fixed top edge -> crimp -> clasp -> card slot
  useRopeJoint(fixedRef, j1Ref, [[0, 0, 0], [0, 0, 0], SEGMENT_LENGTH * 0.9]);
  useRopeJoint(j1Ref, j2Ref, [[0, 0, 0], [0, 0, 0], SEGMENT_LENGTH]);
  useRopeJoint(j2Ref, j3Ref, [[0, 0, 0], [0, 0, 0], SEGMENT_LENGTH]);
  useRopeJoint(j3Ref, j4Ref, [[0, 0, 0], [0, 0, 0], SEGMENT_LENGTH]);
  useRopeJoint(j4Ref, cardRef, [[0, 0, 0], [0, CARD_HEIGHT * 0.5 + 0.34, 0], 0.14]);

  const vecA = useMemo(() => new THREE.Vector3(), []);
  const vecB = useMemo(() => new THREE.Vector3(), []);
  const vecC = useMemo(() => new THREE.Vector3(), []);
  const strapPositions = useMemo(() => new Float32Array(25 * 2 * 3), []);
  const strapUvs = useMemo(() => new Float32Array(25 * 2 * 2), []);
  const strapIndices = useMemo(() => {
    const idx: number[] = [];
    for (let i = 0; i < 24; i++) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      idx.push(a, b, c, b, d, c);
    }
    return idx;
  }, []);

  useMemo(() => {
    strapGeo.setAttribute('position', new THREE.BufferAttribute(strapPositions, 3));
    strapGeo.setAttribute('uv', new THREE.BufferAttribute(strapUvs, 2));
    strapGeo.setIndex(strapIndices);
  }, [strapGeo, strapPositions, strapUvs, strapIndices]);

  // Trigger ONE physical drop impulse when Scene 3 reaches 40%
  useEffect(() => {
    if (!dropped || didDropRef.current) return;
    didDropRef.current = true;
    const body = cardRef.current;
    if (!body) return;
    // Reset chain cleanly above anchor so strap never kinks on frame 1
    [j1Ref, j2Ref, j3Ref, j4Ref].forEach((ref, idx) => {
      const seg = ref.current;
      if (!seg) return;
      seg.setTranslation({ x: anchorX, y: anchorY - SEGMENT_LENGTH * (idx + 1), z: 0 }, true);
      seg.setLinvel({ x: 0, y: 0, z: 0 }, true);
      seg.setAngvel({ x: 0, y: 0, z: 0 }, true);
    });
    body.setTranslation({ x: anchorX + 0.06, y: anchorY - SEGMENT_LENGTH * 4 - 1.35, z: 0.04 }, true);
    body.setLinvel({ x: -0.06, y: -0.8, z: 0 }, true);
    body.setAngvel({ x: 0.02, y: 0, z: -0.1 }, true);
    onPlaySound?.('peel');
  }, [dropped, anchorX, anchorY, onPlaySound]);

  const [hovered, setHovered] = useState(false);
  useEffect(() => {
    document.body.style.cursor = dragging ? 'grabbing' : hovered ? 'grab' : '';
    return () => {
      document.body.style.cursor = '';
    };
  }, [dragging, hovered]);

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    const body = cardRef.current;
    if (!body) return;
    (e.target as Element & { setPointerCapture?: (id: number) => void })?.setPointerCapture?.(
      e.pointerId,
    );
    const t = body.translation();
    dragOffset.current.set(e.point.x - t.x, e.point.y - t.y, 0);
    dragStartPx.current = { x: e.clientX, y: e.clientY };
    dragTarget.current.set(t.x, t.y, t.z);
    setDragging(true);
  };

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (!dragging) return;
    e.stopPropagation();
    dragTarget.current.set(
      e.point.x - dragOffset.current.x,
      e.point.y - dragOffset.current.y,
      0.16,
    );
  };

  const handlePointerUp = (e: ThreeEvent<PointerEvent>) => {
    if (!dragging) return;
    e.stopPropagation();
    (e.target as Element & { releasePointerCapture?: (id: number) => void })?.releasePointerCapture?.(
      e.pointerId,
    );
    setDragging(false);

    const dist = Math.hypot(
      e.clientX - dragStartPx.current.x,
      e.clientY - dragStartPx.current.y,
    );
    if (dist < 6) {
      onToggleFlip();
      onPlaySound?.('click');
    }
  };

  const curvePts = useMemo(
    () => [
      new THREE.Vector3(),
      new THREE.Vector3(),
      new THREE.Vector3(),
      new THREE.Vector3(),
      new THREE.Vector3(),
      new THREE.Vector3(),
    ],
    [],
  );
  const curve = useMemo(() => new THREE.CatmullRomCurve3(curvePts), [curvePts]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.04);
    const tClock = state.clock.elapsedTime;
    const isReduced = reducedMotionRef.current;

    // Subtle product-studio floating buoyancy + resting 3/4 yaw so white PVC core & steel clasp catch light
    const restYaw = flipped ? Math.PI + 0.16 : -0.17;
    const floatYaw = isReduced ? 0 : Math.sin(tClock * 0.72) * 0.055;
    const floatPitch = isReduced ? 0.035 : 0.042 + Math.sin(tClock * 0.56 + 0.8) * 0.025;
    const floatRoll = isReduced ? 0 : Math.cos(tClock * 0.64) * 0.018;
    const floatBobY = isReduced ? 0 : Math.sin(tClock * 0.95) * 0.032;

    // Gentle pointer parallax tilt when moving across the canvas (zero twitch while dragging)
    const ptrYaw = dragging || isReduced ? 0 : state.pointer.x * 0.24;
    const ptrPitch = dragging || isReduced ? 0 : -state.pointer.y * 0.14;

    // Damped spring flip around Y axis toward resting 3/4 angle + float + pointer influence
    const targetAngle = restYaw + floatYaw + ptrYaw;
    const force = (targetAngle - flipAngleRef.current) * 85;
    flipVelRef.current += (force - flipVelRef.current * 13) * dt;
    flipAngleRef.current += flipVelRef.current * dt;

    floatTiltXRef.current += (floatPitch + ptrPitch - floatTiltXRef.current) * Math.min(1, dt * 5.2);
    floatTiltYRef.current += (floatRoll - floatTiltYRef.current) * Math.min(1, dt * 5.2);

    if (flipGroupRef.current) {
      flipGroupRef.current.rotation.y = flipAngleRef.current;
      flipGroupRef.current.rotation.x = floatTiltXRef.current;
      flipGroupRef.current.rotation.z = floatTiltYRef.current;
      flipGroupRef.current.position.y = floatBobY;
    }

    const cardBody = cardRef.current;
    if (dragging && cardBody) {
      cardBody.wakeUp();
      cardBody.setNextKinematicTranslation({
        x: dragTarget.current.x,
        y: dragTarget.current.y,
        z: 0.16,
      });
    } else if (dropped && hovered && !isReduced && cardBody) {
      // Gentle physical hover breeze impulse scaled slightly by pointer x (never knocks card off-frame)
      cardBody.applyImpulse({ x: state.pointer.x * 0.0028, y: 0, z: 0 }, true);
    }

    if (dropped && cardBody) {
      const lv = cardBody.linvel();
      const speed = Math.hypot(lv.x, lv.y);
      if (speed > 1.8) {
        onPlaySound?.('badgeSwish', Math.min(1.2, speed / 4.2));
      }
    }

    // Update wide (~20 mm proportional) woven polyester ribbon strap into crimp top
    const bodies = [fixedRef.current, j1Ref.current, j2Ref.current, j3Ref.current, j4Ref.current];
    if (bodies.every(Boolean) && cardBody) {
      for (let i = 0; i < 5; i++) {
        const t = bodies[i]!.translation();
        curvePts[i].set(t.x, t.y, t.z);
      }
      const ct = cardBody.translation();
      const cr = cardBody.rotation();
      vecA.set(0, CARD_HEIGHT * 0.5 + 0.44 + floatBobY, 0).applyQuaternion(
        new THREE.Quaternion(cr.x, cr.y, cr.z, cr.w),
      );
      curvePts[5].set(ct.x + vecA.x, ct.y + vecA.y, ct.z + vecA.z);

      const samples = 24;
      const halfWidth = 0.185; // ~20 mm lanyard proportion vs 54 mm wide PVC badge
      for (let i = 0; i <= samples; i++) {
        const u = i / samples;
        curve.getPoint(u, vecA);
        curve.getTangent(u, vecB);
        vecC.set(-vecB.y, vecB.x, 0).normalize().multiplyScalar(halfWidth);

        const base = i * 6;
        strapPositions[base] = vecA.x - vecC.x;
        strapPositions[base + 1] = vecA.y - vecC.y;
        strapPositions[base + 2] = vecA.z - 0.014;
        strapPositions[base + 3] = vecA.x + vecC.x;
        strapPositions[base + 4] = vecA.y + vecC.y;
        strapPositions[base + 5] = vecA.z + 0.014;

        const uvBase = i * 4;
        strapUvs[uvBase] = 0;
        strapUvs[uvBase + 1] = u;
        strapUvs[uvBase + 2] = 1;
        strapUvs[uvBase + 3] = u;
      }

      (strapGeo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      (strapGeo.attributes.uv as THREE.BufferAttribute).needsUpdate = true;
      strapGeo.computeVertexNormals();
    }
  });

  const socialById = useMemo(() => {
    const map: Record<string, (typeof profile.socials)[number]> = {};
    for (const s of profile.socials) map[s.id] = s;
    return map;
  }, []);

  return (
    <>
      {/* 20 mm woven polyester lanyard strap with twill weave + bump + stitched hems */}
      <mesh geometry={strapGeo} frustumCulled={false}>
        <meshStandardMaterial
          map={strapTex.colorTex}
          bumpMap={strapTex.bumpTex}
          bumpScale={0.018}
          roughness={0.88}
          metalness={0.02}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Fixed top-edge screen anchor */}
      <RigidBody ref={fixedRef} type="fixed" position={[anchorX, anchorY, 0]}>
        <BallCollider args={[0.04]} sensor />
      </RigidBody>

      {/* Damped rope joint chain */}
      {[j1Ref, j2Ref, j3Ref, j4Ref].map((ref, idx) => (
        <RigidBody
          key={idx}
          ref={ref}
          position={[anchorX, anchorY - SEGMENT_LENGTH * (idx + 1), 0]}
          linearDamping={2.6}
          angularDamping={2.6}
          colliders={false}
        >
          <BallCollider args={[0.05]} mass={0.18} />
        </RigidBody>
      ))}

      {/* Hanging bare matte PVC badge — Y-axis locked on physics body so flipGroupRef owns front/back orientation 100% deterministically */}
      <RigidBody
        ref={cardRef}
        position={[anchorX, anchorY - SEGMENT_LENGTH * 4 - 1.5, 0]}
        type={dragging ? 'kinematicPosition' : 'dynamic'}
        enabledRotations={[true, false, true]}
        linearDamping={3.4}
        angularDamping={4.2}
        colliders={false}
      >
        <CuboidCollider args={[CARD_WIDTH / 2, CARD_HEIGHT / 2, CARD_DEPTH]} mass={1.15} />

        <group
          ref={flipGroupRef}
          onPointerOver={() => setHovered(true)}
          onPointerOut={() => setHovered(false)}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
        >
          {/* White laminated PVC core slab showing real ~1.5mm chamfered thickness on every 3/4 angle */}
          <mesh geometry={bodyGeo}>
            <meshPhysicalMaterial
              color="#e6e2d8"
              roughness={0.48}
              roughnessMap={pvcRoughness}
              metalness={0.02}
              clearcoat={0.2}
              clearcoatRoughness={0.48}
              envMapIntensity={0.85}
            />
          </mesh>

          {/* Genuine brushed stainless-steel eyelet/grommet sleeve lining the punched slot */}
          <mesh geometry={eyeletGeo}>
            <meshStandardMaterial
              color="#ebedf2"
              metalness={0.88}
              roughness={0.26}
              envMapIntensity={1.35}
            />
          </mesh>

          {/* Realistic brushed steel crimp, twin rivets, D-ring, swivel barrel & sculpted lobster clasp */}
          <MetalClaspAssembly brushedRoughness={brushedRoughness} />

          {/* Front programmatic artwork flush against beveled PVC face (rich velvety matte ink) */}
          <mesh geometry={faceGeo} position={[0, 0, CARD_DEPTH / 2 + CARD_BEVEL_THICKNESS + 0.0012]}>
            <meshPhysicalMaterial
              key={frontTex ? frontTex.uuid : 'front-loading'}
              map={frontTex ?? undefined}
              color={frontTex ? '#ffffff' : '#0d0e13'}
              roughness={0.56}
              roughnessMap={pvcRoughness}
              metalness={0.02}
              clearcoat={0.12}
              clearcoatRoughness={0.58}
              envMapIntensity={0.34}
            />
          </mesh>

          {/* Back programmatic artwork + real QR + 3 verified white social icons */}
          <mesh
            geometry={faceGeo}
            position={[0, 0, -(CARD_DEPTH / 2 + CARD_BEVEL_THICKNESS + 0.0012)]}
            rotation={[0, Math.PI, 0]}
          >
            <meshPhysicalMaterial
              key={backTex ? backTex.uuid : 'back-loading'}
              map={backTex ?? undefined}
              color={backTex ? '#ffffff' : '#0d0e13'}
              roughness={0.56}
              roughnessMap={pvcRoughness}
              metalness={0.02}
              clearcoat={0.12}
              clearcoatRoughness={0.58}
              envMapIntensity={0.34}
            />
          </mesh>

          {/* Interactive link hotspots aligned precisely over the 3 verified icon boxes */}
          {flipped && (
            <Html
              transform
              position={[0, 0, -(CARD_DEPTH / 2 + CARD_BEVEL_THICKNESS + 0.015)]}
              rotation={[0, Math.PI, 0]}
              distanceFactor={4.05}
              style={{ pointerEvents: 'auto' }}
            >
              <div
                className="relative"
                style={{ width: '160px', height: '255px', pointerEvents: 'none' }}
              >
                {BACK_ICON_SLOTS.map((slot) => {
                  const social = socialById[slot.id];
                  if (!social || !social.isConfigured) return null;
                  return (
                    <a
                      key={slot.id}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${social.label}: ${social.handle}`}
                      title={social.label}
                      onPointerDown={(ev) => ev.stopPropagation()}
                      onPointerUp={(ev) => ev.stopPropagation()}
                      onClick={(ev) => {
                        ev.stopPropagation();
                        onPlaySound?.('click');
                      }}
                      style={{
                        position: 'absolute',
                        left: `${slot.x * 100}%`,
                        top: `${slot.y * 100}%`,
                        width: `${slot.size * 100}%`,
                        height: `${(slot.size * TEX_W / TEX_H) * 100}%`,
                        pointerEvents: 'auto',
                        borderRadius: '4px',
                      }}
                      className="block transition-transform duration-150 hover:-translate-y-0.5 hover:ring-2 hover:ring-[#f4f1ea] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f4f1ea]"
                    />
                  );
                })}
              </div>
            </Html>
          )}
        </group>
      </RigidBody>
    </>
  );
}

function LanyardBandRig(props: BandRigProps) {
  return (
    <>
      {/* Wrap-around studio softbox environment tuned for obsidian matte PVC + gleaming brushed steel */}
      <Environment resolution={128} frames={1}>
        <Lightformer intensity={2.2} position={[-5, 6, 4]} scale={[8, 8, 1]} color="#fffaf2" />
        <Lightformer intensity={1.05} position={[0, 2, 7]} scale={[7, 5, 1]} color="#f5f8ff" />
        <Lightformer intensity={1.55} position={[5, -1, 4]} scale={[7, 8, 1]} color="#d7e4ff" />
        <Lightformer intensity={1.25} position={[-6, 0, -2]} scale={[5, 10, 1]} color="#eef2ff" />
        <Lightformer intensity={1.0} position={[0, 6, -4]} scale={[10, 4, 1]} color="#ffffff" />
      </Environment>

      {/* Product-studio 3-point lighting: soft key, gentle cool fill, crisp rim separating PVC thickness */}
      <ambientLight intensity={0.62} />
      <directionalLight position={[-4.5, 6.2, 5.5]} intensity={1.45} color="#fff9ef" />
      <directionalLight position={[4.5, -1.8, 3.2]} intensity={0.58} color="#cfdcff" />
      <directionalLight position={[3.2, 4.0, -4.5]} intensity={1.05} color="#eef3ff" />

      <Physics gravity={[0, -24, 0]} paused={!props.dropped} timeStep="vary">
        <LanyardPhysicsWorld {...props} />
      </Physics>
    </>
  );
}

/**
 * Dedicated local transparent R3F canvas rendering the suspended floating bare matte PVC ID card,
 * white laminated chamfered core, steel eyelet grommet, sculpted lobster clasp, and 20 mm woven stitched lanyard.
 */
export function LanyardCard({
  dropped,
  flipped,
  onToggleFlip,
  onPlaySound,
  onContextLost,
  className = '',
}: LanyardCardProps) {
  return (
    <div
      className={`pointer-events-none h-full w-full ${className}`}
      style={{
        opacity: dropped ? 1 : 0,
        transition: 'opacity 0.25s ease',
        filter: 'drop-shadow(14px 26px 24px rgba(5, 10, 28, 0.44))',
      }}
    >
      <Canvas
        dpr={[1, MAX_CANVAS_DPR]}
        camera={{ position: [0, 0, 8.2], fov: 42 }}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener(
            'webglcontextlost',
            (ev) => {
              ev.preventDefault();
              onContextLost?.();
            },
            { once: true },
          );
        }}
        style={{ pointerEvents: dropped ? 'auto' : 'none', width: '100%', height: '100%' }}
      >
        <LanyardBandRig
          dropped={dropped}
          flipped={flipped}
          onToggleFlip={onToggleFlip}
          onPlaySound={onPlaySound}
        />
      </Canvas>
    </div>
  );
}

export default LanyardCard;
