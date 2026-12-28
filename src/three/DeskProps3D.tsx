import { Suspense, useMemo, useRef, type MutableRefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { DRACO_DECODER_PATH, MAX_CANVAS_DPR } from './helpers';

interface PropPlacement {
  url: string;
  /** Normalized screen fraction (-0.5..+0.5 from center) */
  fx: number;
  fy: number;
  /** Target largest dimension in viewport width units */
  sizeFrac: number;
  rotation: [number, number, number];
  /** Offset direction when entering during 0..10% scroll */
  enterOffset: [number, number];
  parallaxSpeed: number;
}

const DESK_PROPS: PropPlacement[] = [
  {
    // White over-ear headphones placed cleanly on right edge facing slightly inward
    // (rotated so inner ear-cup geometry faces cleanly without cross-bar view)
    url: '/models/white-wireless-headphones.glb',
    fx: 0.42,
    fy: -0.05,
    sizeFrac: 0.165,
    rotation: [0.18, -0.36, -0.32],
    enterOffset: [1.6, 0.2],
    parallaxSpeed: 0.22,
  },
  {
    // Wireless mouse tucked bottom-left well clear of ID card & FLIP button
    url: '/models/wireless-mouse.glb',
    fx: -0.41,
    fy: -0.25,
    sizeFrac: 0.09,
    rotation: [Math.PI / 2, 0.08, 0.3],
    enterOffset: [-1.4, 0.2],
    parallaxSpeed: 0.16,
  },
  {
    // Smartphone moved to upper-right desk gap completely clear of hanging ID badge & sticky note
    url: '/models/modern-smartphone.glb',
    fx: 0.255,
    fy: 0.24,
    sizeFrac: 0.105,
    rotation: [0.04, -0.05, -0.14],
    enterOffset: [1.4, 0.45],
    parallaxSpeed: 0.18,
  },
  {
    // Mechanical keyboard positioned cleanly at lower-right corner
    url: '/models/mechanical-keyboard.glb',
    fx: 0.33,
    fy: -0.36,
    sizeFrac: 0.23,
    rotation: [Math.PI / 2 - 0.1, 0.04, 0.12],
    enterOffset: [0.4, -1.4],
    parallaxSpeed: 0.2,
  },
  {
    // Blue ballpoint pen resting cleanly in wide-open cobalt corridor right of folder (zero clipping)
    url: '/models/ballpoint-pen.glb',
    fx: 0.265,
    fy: -0.02,
    sizeFrac: 0.115,
    rotation: [Math.PI / 2, 0.05, 0.22],
    enterOffset: [0.8, 0.8],
    parallaxSpeed: 0.14,
  },
];

function NormalizedGlbProp({
  config,
  progressRef,
}: {
  config: PropPlacement;
  progressRef: MutableRefObject<number>;
}) {
  const { scene } = useGLTF(config.url, DRACO_DECODER_PATH);
  const { viewport } = useThree();
  const groupRef = useRef<THREE.Group>(null);

  const cloned = useMemo(() => {
    const copy = scene.clone(true);
    const box = new THREE.Box3().setFromObject(copy);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    copy.position.sub(center);
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    copy.userData.normScale = 1 / maxDim;
    return copy;
  }, [scene]);

  useFrame(() => {
    const g = groupRef.current;
    if (!g) return;
    const p = progressRef.current;
    // 0 -> 0.12: Slide smoothly from outside desk edges
    const enterT = Math.min(1, Math.max(0, p / 0.14));
    const eased = 1 - Math.pow(1 - enterT, 3);
    const slide = 1 - eased;

    const baseX = config.fx * viewport.width;
    const baseY = config.fy * viewport.height;

    // Gentle scroll-linked mouse drift & parallax across the mat
    const parallaxY = (p - 0.5) * config.parallaxSpeed * viewport.height * 0.18;
    const extraX =
      config.url.includes('mouse') && p > 0.1 && p < 0.3
        ? Math.sin(((p - 0.1) / 0.2) * Math.PI) * 0.18
        : 0;

    g.position.set(
      baseX + config.enterOffset[0] * slide * 2.2 + extraX,
      baseY + config.enterOffset[1] * slide * 2.2 + parallaxY,
      0.12,
    );

    const targetScale = (config.sizeFrac * viewport.width) * (cloned.userData.normScale ?? 1);
    g.scale.setScalar(targetScale);
    g.rotation.set(
      config.rotation[0],
      config.rotation[1],
      config.rotation[2] + (p - 0.5) * 0.06,
    );
  });

  return (
    <group ref={groupRef}>
      <primitive object={cloned} />
    </group>
  );
}

/**
 * Local transparent R3F canvas rendering the real Draco-compressed 3D desk props
 * (headphones, wireless mouse, smartphone, mechanical keyboard, pen) around the cutting mat.
 * Driven purely via mutable progressRef — zero React re-renders during scroll.
 */
export function DeskProps3D({ progressRef }: { progressRef: MutableRefObject<number> }) {
  return (
    <div
      className="pointer-events-none absolute inset-0 z-[18]"
      style={{
        filter: 'drop-shadow(10px 18px 20px rgba(8, 16, 44, 0.45))',
      }}
    >
      <Canvas
        dpr={[1, MAX_CANVAS_DPR]}
        camera={{ position: [0, 0, 10], fov: 36 }}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        style={{ width: '100%', height: '100%' }}
      >
        <Environment resolution={64} frames={1}>
          <Lightformer
            intensity={1.5}
            position={[-5, 6, 5]}
            scale={[8, 8, 1]}
            color="#fff9ee"
          />
          <Lightformer
            intensity={0.8}
            position={[4, -3, 3]}
            scale={[6, 6, 1]}
            color="#d8e4ff"
          />
        </Environment>

        <ambientLight intensity={0.78} />
        <directionalLight position={[-5, 6, 6]} intensity={1.35} color="#fffaf0" />
        <directionalLight position={[4, -4, 3]} intensity={0.42} color="#b7ceff" />

        <Suspense fallback={null}>
          {DESK_PROPS.map((prop) => (
            <NormalizedGlbProp key={prop.url} config={prop} progressRef={progressRef} />
          ))}
        </Suspense>
      </Canvas>
    </div>
  );
}

export default DeskProps3D;
