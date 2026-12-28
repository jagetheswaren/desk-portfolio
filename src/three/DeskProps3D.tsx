import { Suspense, useMemo, useRef, type MutableRefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { DRACO_DECODER_PATH, MAX_CANVAS_DPR } from './helpers';
import { StudioHeadphones3D } from './StudioHeadphones3D';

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
  /** Optional material names to hide cleanly at the mesh level (e.g. detached cable stub) */
  hideMaterials?: string[];
}

const DESK_PROPS: PropPlacement[] = [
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
    // Smartphone positioned cleanly in upper-right desk space clear of badge & sticky note
    url: '/models/modern-smartphone.glb',
    fx: 0.255,
    fy: 0.24,
    sizeFrac: 0.105,
    rotation: [0.04, -0.05, -0.14],
    enterOffset: [1.4, 0.45],
    parallaxSpeed: 0.18,
  },
  {
    // Wireless dark mechanical keyboard — hides the separate Cable_Braid stub mesh cleanly
    url: '/models/mechanical-keyboard.glb',
    fx: 0.33,
    fy: -0.35,
    sizeFrac: 0.235,
    rotation: [Math.PI / 2 - 0.1, 0.04, 0.11],
    enterOffset: [0.4, -1.4],
    parallaxSpeed: 0.2,
    hideMaterials: ['Cable_Braid'],
  },
  {
    // Blue ballpoint pen resting cleanly in wide-open cobalt corridor right of folder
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

    // Cleanly suppress unwanted sub-meshes (e.g. detached cable stub) BEFORE measuring bounds
    if (config.hideMaterials && config.hideMaterials.length > 0) {
      copy.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          if (mats.some((m) => config.hideMaterials!.includes(m.name))) {
            mesh.visible = false;
          }
        }
      });
    }

    const box = new THREE.Box3();
    copy.updateMatrixWorld(true);
    copy.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh && obj.visible) {
        box.expandByObject(obj);
      }
    });
    if (box.isEmpty()) box.setFromObject(copy);

    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    copy.position.sub(center);
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    copy.userData.normScale = 1 / maxDim;
    return copy;
  }, [scene, config.hideMaterials]);

  useFrame(() => {
    const g = groupRef.current;
    if (!g) return;
    const p = progressRef.current;
    const enterT = Math.min(1, Math.max(0, p / 0.14));
    const eased = 1 - Math.pow(1 - enterT, 3);
    const slide = 1 - eased;

    const baseX = config.fx * viewport.width;
    const baseY = config.fy * viewport.height;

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

    const targetScale = config.sizeFrac * viewport.width * (cloned.userData.normScale ?? 1);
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
 * Local transparent R3F canvas rendering the desk peripherals:
 * procedural studio wireless headphones (zero stray wire/stem) + Draco-compressed GLB props
 * (wireless mouse, smartphone, cable-free dark mechanical keyboard, ballpoint pen).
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
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', (ev) => ev.preventDefault(), {
            once: true,
          });
        }}
        style={{ width: '100%', height: '100%' }}
      >
        <Environment resolution={64} frames={1}>
          <Lightformer
            intensity={1.55}
            position={[-5, 6, 5]}
            scale={[8, 8, 1]}
            color="#fff9ee"
          />
          <Lightformer
            intensity={0.85}
            position={[4, -3, 3]}
            scale={[6, 6, 1]}
            color="#d8e4ff"
          />
        </Environment>

        <ambientLight intensity={0.78} />
        <directionalLight position={[-5, 6, 6]} intensity={1.38} color="#fffaf0" />
        <directionalLight position={[4, -4, 3]} intensity={0.44} color="#b7ceff" />

        <Suspense fallback={null}>
          <StudioHeadphones3D progressRef={progressRef} />
          {DESK_PROPS.map((prop) => (
            <NormalizedGlbProp key={prop.url} config={prop} progressRef={progressRef} />
          ))}
        </Suspense>
      </Canvas>
    </div>
  );
}

export default DeskProps3D;
