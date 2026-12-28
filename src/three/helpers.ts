import * as THREE from 'three';

/** Cap pixel ratio at 1.5 across every local R3F canvas for steady 60 fps. */
export const MAX_CANVAS_DPR = 1.5;

/** Local Three.js Draco decoder copied to /public/draco (zero external CDN requests). */
export const DRACO_DECODER_PATH = '/draco/';

export interface PunchSlotSpec {
  /** Horizontal slot width */
  width: number;
  /** Vertical slot height */
  height: number;
  /** Vertical offset from card center */
  centerY: number;
}

/**
 * Builds a rounded rectangle THREE.Shape centered at (0, 0),
 * optionally punching a real stadium slot hole for the lanyard clasp.
 */
export function createRoundedRectShape(
  width: number,
  height: number,
  radius: number,
  slot?: PunchSlotSpec,
): THREE.Shape {
  const w = width / 2;
  const h = height / 2;
  const r = Math.min(radius, w, h);
  const shape = new THREE.Shape();

  shape.moveTo(-w + r, -h);
  shape.lineTo(w - r, -h);
  shape.quadraticCurveTo(w, -h, w, -h + r);
  shape.lineTo(w, h - r);
  shape.quadraticCurveTo(w, h, w - r, h);
  shape.lineTo(-w + r, h);
  shape.quadraticCurveTo(-w, h, -w, h - r);
  shape.lineTo(-w, -h + r);
  shape.quadraticCurveTo(-w, -h, -w + r, -h);

  if (slot) {
    const sw = slot.width / 2;
    const sh = slot.height / 2;
    const sr = Math.min(sh, sw);
    const cy = slot.centerY;
    const hole = new THREE.Path();
    hole.moveTo(-sw + sr, cy - sh);
    hole.lineTo(sw - sr, cy - sh);
    hole.quadraticCurveTo(sw, cy - sh, sw, cy - sh + sr);
    hole.lineTo(sw, cy + sh - sr);
    hole.quadraticCurveTo(sw, cy + sh, sw - sr, cy + sh);
    hole.lineTo(-sw + sr, cy + sh);
    hole.quadraticCurveTo(-sw, cy + sh, -sw, cy + sh - sr);
    hole.lineTo(-sw, cy - sh + sr);
    hole.quadraticCurveTo(-sw, cy - sh, -sw + sr, cy - sh);
    shape.holes.push(hole);
  }

  return shape;
}

/**
 * Creates a flat rounded-rectangle face with a real punched slot cutout
 * and exact normalized [0..1] UVs so artwork aligns pixel-for-pixel.
 */
export function createRoundedCardFaceGeometry(
  width: number,
  height: number,
  radius: number,
  slot?: PunchSlotSpec,
): THREE.ShapeGeometry {
  const shape = createRoundedRectShape(width, height, radius, slot);
  const geo = new THREE.ShapeGeometry(shape, 20);
  const pos = geo.attributes.position;
  const uv = new Float32Array(pos.count * 2);

  for (let i = 0; i < pos.count; i++) {
    uv[i * 2] = (pos.getX(i) + width / 2) / width;
    uv[i * 2 + 1] = (pos.getY(i) + height / 2) / height;
  }

  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a bare matte laminated PVC slab with chamfered edges
 * and a genuine punched lanyard slot cutout.
 */
export function createRoundedCardBodyGeometry(
  width: number,
  height: number,
  radius: number,
  depth: number,
  slot?: PunchSlotSpec,
): THREE.ExtrudeGeometry {
  const shape = createRoundedRectShape(width, height, radius, slot);
  const bevelThickness = depth * 0.16;
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness,
    bevelSize: depth * 0.09,
    bevelSegments: 4,
    curveSegments: 24,
  });
  geo.translate(0, 0, -depth / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a brushed stainless-steel stadium eyelet/grommet sleeve wrapping around
 * the punched lanyard slot on both front & back faces and through the slot wall.
 */
export function createPunchEyeletGeometry(
  slot: PunchSlotSpec,
  totalCardThickness: number,
  rimWidth = 0.03,
): THREE.ExtrudeGeometry {
  const outer = new THREE.Shape();
  const ow = (slot.width + rimWidth * 2) / 2;
  const oh = (slot.height + rimWidth * 2) / 2;
  const or = oh;
  const cy = slot.centerY;

  outer.moveTo(-ow + or, cy - oh);
  outer.lineTo(ow - or, cy - oh);
  outer.quadraticCurveTo(ow, cy - oh, ow, cy - oh + or);
  outer.lineTo(ow, cy + oh - or);
  outer.quadraticCurveTo(ow, cy + oh, ow - or, cy + oh);
  outer.lineTo(-ow + or, cy + oh);
  outer.quadraticCurveTo(-ow, cy + oh, -ow, cy + oh - or);
  outer.lineTo(-ow, cy - oh + or);
  outer.quadraticCurveTo(-ow, cy - oh, -ow + or, cy - oh);

  const iw = slot.width / 2;
  const ih = slot.height / 2;
  const ir = ih;
  const hole = new THREE.Path();
  hole.moveTo(-iw + ir, cy - ih);
  hole.lineTo(iw - ir, cy - ih);
  hole.quadraticCurveTo(iw, cy - ih, iw, cy - ih + ir);
  hole.lineTo(iw, cy + ih - ir);
  hole.quadraticCurveTo(iw, cy + ih, iw - ir, cy + ih);
  hole.lineTo(-iw + ir, cy + ih);
  hole.quadraticCurveTo(-iw, cy + ih, -iw, cy + ih - ir);
  hole.lineTo(-iw, cy - ih + ir);
  hole.quadraticCurveTo(-iw, cy - ih, -iw + ir, cy - ih);
  outer.holes.push(hole);

  const depth = totalCardThickness + 0.008;
  const geo = new THREE.ExtrudeGeometry(outer, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.005,
    bevelSegments: 3,
    curveSegments: 24,
  });
  geo.translate(0, 0, -depth / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Loads an image URL (PNG, JPG, WebP, or SVG) safely as HTMLImageElement.
 */
export function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

/**
 * Loads an SVG file, tints its fill/stroke cleanly to pure archival white,
 * and returns a ready HTMLImageElement via Blob URL.
 */
export async function loadWhiteSvgIcon(src: string): Promise<HTMLImageElement> {
  const res = await fetch(src);
  let svg = await res.text();
  svg = svg
    .replace(/fill="(?!none)[^"]*"/gi, 'fill="#F4F1EA"')
    .replace(/stroke="(?!none)[^"]*"/gi, 'stroke="#F4F1EA"')
    .replace(/<svg\b([^>]*)>/i, '<svg$1 fill="#F4F1EA">')
    .replace(/<path(?![^>]*fill=)/gi, '<path fill="#F4F1EA"');
  const blob = new Blob([svg], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  try {
    return await loadHtmlImage(url);
  } finally {
    URL.revokeObjectURL(url);
  }
}
