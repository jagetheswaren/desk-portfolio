import * as THREE from 'three';

/** Cap pixel ratio at 1.5 across every local R3F canvas for steady 60 fps. */
export const MAX_CANVAS_DPR = 1.5;

/** Local Three.js Draco decoder copied to /public/draco (zero external CDN requests). */
export const DRACO_DECODER_PATH = '/draco/';

/**
 * Builds a rounded rectangle THREE.Shape centered at (0, 0).
 */
export function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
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
  return shape;
}

/**
 * Creates a flat rounded-rectangle face with exact normalized [0..1] UVs
 * so card artwork aligns pixel-for-pixel without ExtrudeGeometry distortion.
 */
export function createRoundedCardFaceGeometry(
  width: number,
  height: number,
  radius: number,
): THREE.ShapeGeometry {
  const shape = createRoundedRectShape(width, height, radius);
  const geo = new THREE.ShapeGeometry(shape, 18);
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
 * Creates a matte plastic card edge slab with matching rounded corners.
 */
export function createRoundedCardBodyGeometry(
  width: number,
  height: number,
  radius: number,
  depth: number,
): THREE.ExtrudeGeometry {
  const shape = createRoundedRectShape(width, height, radius);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: depth * 0.14,
    bevelSize: depth * 0.08,
    bevelSegments: 2,
    curveSegments: 16,
  });
  geo.translate(0, 0, -depth / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Loads an image URL (PNG, JPG, or SVG) safely as HTMLImageElement.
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
 * Loads an SVG file, tints its fill/stroke cleanly to white (for dark card back slots),
 * and returns a ready HTMLImageElement via Blob URL.
 */
export async function loadWhiteSvgIcon(src: string): Promise<HTMLImageElement> {
  const res = await fetch(src);
  let svg = await res.text();
  // Ensure clean white monochrome ink for every icon shape (handles both fill attr and path defaults)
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
