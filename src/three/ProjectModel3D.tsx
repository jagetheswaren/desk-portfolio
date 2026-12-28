import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface ProjectModel3DProps {
  /** Project slug used to deterministically vary silhouette & accent. */
  slug: string;
  /** Primary verified language from GitHub Languages API. */
  primaryLanguage?: string;
  /** Project tier from archive metadata. */
  tier: 'featured' | 'engineering' | 'archive';
}

function getModelStyle(language = '', tier: ProjectModel3DProps['tier']) {
  const l = language.toLowerCase();
  if (l.includes('python') || l.includes('jupyter')) {
    return { kind: 'neural' as const, color: 0x3b82f6, accent: 0xa9d565, label: 'AI / Python Node' };
  }
  if (l.includes('typescript') || l.includes('javascript')) {
    return {
      kind: tier === 'featured' ? ('modular' as const) : ('prism' as const),
      color: tier === 'featured' ? 0xe8623d : 0x1f4fd8,
      accent: 0xf4f1ea,
      label: tier === 'featured' ? 'Modular Architecture' : 'Web Application Stack',
    };
  }
  if (l.includes('c++') || l.includes('c#') || l.includes('godot')) {
    return { kind: 'spatial' as const, color: 0x9d7bff, accent: 0xffd6f5, label: 'Interactive 3D Mesh' };
  }
  return { kind: 'spatial' as const, color: 0x1f4fd8, accent: 0xa9d565, label: 'Engineering Artifact' };
}

/**
 * Lightweight interactive procedural Three.js artifact representing the active project.
 * Pointer-draggable with smooth damping, zero external model fetches, and clean fallback
 * when WebGL is unavailable or prefers-reduced-motion is active.
 */
export function ProjectModel3D({ slug, primaryLanguage, tier }: ProjectModel3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [fallback, setFallback] = useState(false);
  const style = getModelStyle(primaryLanguage, tier);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    } catch {
      setFallback(true);
      return undefined;
    }

    const width = Math.max(180, container.clientWidth);
    const height = Math.max(180, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 50);
    camera.position.set(0, 1.05, 5.1);
    camera.lookAt(0, 0, 0);

    const ambient = new THREE.AmbientLight(0xf6f4ef, 1.0);
    scene.add(ambient);
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(3.5, 4.5, 4);
    key.castShadow = true;
    scene.add(key);
    const rim = new THREE.DirectionalLight(style.accent, 1.1);
    rim.position.set(-4, -2, -3);
    scene.add(rim);

    const group = new THREE.Group();
    const seed = slug.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

    const primaryMat = new THREE.MeshStandardMaterial({
      color: style.color,
      roughness: 0.28,
      metalness: 0.36,
    });
    const frameMat = new THREE.MeshStandardMaterial({
      color: 0xf4f1ea,
      roughness: 0.45,
      metalness: 0.18,
      wireframe: true,
    });
    const coreMat = new THREE.MeshStandardMaterial({
      color: style.accent,
      roughness: 0.22,
      metalness: 0.55,
    });

    if (style.kind === 'modular') {
      // Interlocking beveled modular workspace blocks
      const offsets: Array<[number, number, number]> = [
        [-0.58, 0.32, 0.22],
        [0.54, 0.22, -0.18],
        [-0.18, -0.45, 0.38],
        [0.32, -0.34, 0.28],
      ];
      const boxGeo = new THREE.BoxGeometry(0.76, 0.52, 0.76);
      offsets.forEach(([x, y, z], i) => {
        const mesh = new THREE.Mesh(boxGeo, i === 0 ? coreMat : primaryMat);
        mesh.position.set(x, y, z);
        mesh.rotation.set(0.1 * i, (seed % 5) * 0.08 + i * 0.18, 0);
        group.add(mesh);
      });
      const cage = new THREE.Mesh(new THREE.OctahedronGeometry(1.52, 0), frameMat);
      group.add(cage);
    } else if (style.kind === 'neural') {
      // Geodesic node + orbital rings representing AI/data workflows
      const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.92, 1), primaryMat);
      group.add(core);
      const wire = new THREE.Mesh(new THREE.IcosahedronGeometry(1.26, 1), frameMat);
      group.add(wire);
      const ringGeo = new THREE.TorusGeometry(1.42, 0.032, 12, 64);
      const ring = new THREE.Mesh(ringGeo, coreMat);
      ring.rotation.x = Math.PI * 0.36;
      ring.rotation.y = (seed % 4) * 0.25;
      group.add(ring);
    } else if (style.kind === 'prism') {
      const outer = new THREE.Mesh(new THREE.DodecahedronGeometry(1.06, 0), primaryMat);
      group.add(outer);
      const inner = new THREE.Mesh(new THREE.OctahedronGeometry(1.42, 0), frameMat);
      group.add(inner);
      const bar = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.03, 12, 48), coreMat);
      bar.rotation.x = Math.PI / 2.2;
      group.add(bar);
    } else {
      const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.76, 0.22, 80, 14), primaryMat);
      group.add(knot);
      const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(1.48, 0), frameMat);
      group.add(shell);
    }

    // Subtle ground contact ring shadow
    const plate = new THREE.Mesh(
      new THREE.RingGeometry(0.85, 0.92, 48),
      new THREE.MeshBasicMaterial({ color: 0xf4f1ea, opacity: 0.22, transparent: true, side: THREE.DoubleSide }),
    );
    plate.rotation.x = -Math.PI / 2;
    plate.position.y = -1.62;
    scene.add(plate);

    scene.add(group);

    let targetRotX = 0.24;
    let targetRotY = (seed % 7) * 0.4;
    let currentRotX = targetRotX;
    let currentRotY = targetRotY;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let raf = 0;

    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      renderer.domElement.setPointerCapture?.(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      targetRotY += (e.clientX - lastX) * 0.012;
      targetRotX = Math.max(-0.9, Math.min(0.9, targetRotX + (e.clientY - lastY) * 0.009));
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onUp = (e: PointerEvent) => {
      dragging = false;
      if (renderer.domElement.hasPointerCapture?.(e.pointerId)) {
        renderer.domElement.releasePointerCapture(e.pointerId);
      }
    };

    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('pointermove', onMove);
    renderer.domElement.addEventListener('pointerup', onUp);
    renderer.domElement.addEventListener('pointercancel', onUp);

    const onResize = () => {
      const w = Math.max(180, container.clientWidth);
      const h = Math.max(180, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    const renderFrame = () => {
      if (!dragging && !reduce) targetRotY += 0.0045;
      currentRotX += (targetRotX - currentRotX) * 0.08;
      currentRotY += (targetRotY - currentRotY) * 0.08;
      group.rotation.set(currentRotX, currentRotY, 0);
      renderer.render(scene, camera);
      raf = requestAnimationFrame(renderFrame);
    };
    renderFrame();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('pointermove', onMove);
      renderer.domElement.removeEventListener('pointerup', onUp);
      renderer.domElement.removeEventListener('pointercancel', onUp);
      primaryMat.dispose();
      frameMat.dispose();
      coreMat.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [slug, style.accent, style.color, style.kind]);

  return (
    <div className="relative flex flex-col items-center justify-center border border-[var(--color-paper)]/25 bg-[#0e152c]/82 p-4 shadow-[var(--shadow-paper-high)]">
      {fallback ? (
        <div
          aria-label={`${style.label} preview`}
          className="flex h-[210px] w-full items-center justify-center border border-[var(--color-paper)]/18 bg-[#121c3a]"
        >
          <svg width="96" height="96" viewBox="0 0 96 96" fill="none" aria-hidden="true">
            <polygon points="48,8 84,28 84,68 48,88 12,68 12,28" stroke="#f4f1ea" strokeWidth="2" />
            <polyline points="12,28 48,48 84,28" stroke="#a9d565" strokeWidth="2" />
            <line x1="48" y1="48" x2="48" y2="88" stroke="#a9d565" strokeWidth="2" />
          </svg>
        </div>
      ) : (
        <div
          ref={mountRef}
          role="img"
          aria-label={`Interactive 3D ${style.label} model — drag to rotate`}
          className="h-[220px] w-full cursor-grab active:cursor-grabbing"
          style={{ touchAction: 'none' }}
        />
      )}
      <div className="mt-3 flex w-full items-center justify-between gap-2 border-t border-[var(--color-paper)]/16 pt-2.5 text-[var(--color-paper)]/80">
        <span className="font-mono-label text-[0.58rem] uppercase tracking-[0.14em]">
          {style.label}
        </span>
        <span className="font-mono-label text-[0.56rem] text-[var(--color-paper)]/60">
          {fallback ? '2D FALLBACK' : 'DRAG TO ROTATE'}
        </span>
      </div>
    </div>
  );
}
