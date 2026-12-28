import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Environment, Html, Lightformer, useTexture } from '@react-three/drei';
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
  createRoundedCardBodyGeometry,
  createRoundedCardFaceGeometry,
  loadHtmlImage,
  loadWhiteSvgIcon,
} from './helpers';

// Exact physical proportions derived from cropped id-front-card.png (454×710) & id-back-card.png (453×710)
const CARD_WIDTH = 1.62;
const CARD_HEIGHT = 2.54;
const CARD_RADIUS = 0.085;
const CARD_DEPTH = 0.042;
const SEGMENT_LENGTH = 0.42;

// Exact measured normalized coordinates on id-back-card.png (453×710)
const QR_RECT = {
  left: 0.2141,
  top: 0.2859,
  width: 0.5828,
  height: 0.3732,
  bgColor: '#ECE5DB',
};

const ICON_SLOTS = [
  { id: 'linkedin' as const, left: 0.1943, top: 0.8254, width: 0.1148, height: 0.076, icon: '/icons/linkedin.svg' },
  { id: 'github' as const, left: 0.362, top: 0.8254, width: 0.1126, height: 0.076, icon: '/icons/github.svg' },
  { id: 'instagram' as const, left: 0.5276, top: 0.8254, width: 0.1148, height: 0.076, icon: '/icons/instagram.svg' },
  { id: 'x' as const, left: 0.6954, top: 0.8254, width: 0.1125, height: 0.076, icon: '/icons/x.svg' },
];

export interface LanyardCardProps {
  /** Drops the card from above the screen ONCE when Scene 3 reaches 40%. */
  dropped: boolean;
  /** Controlled or external flip trigger (e.g. accessible button outside canvas). */
  flipped: boolean;
  onToggleFlip: () => void;
  onPlaySound?: (sound: 'click' | 'peel' | 'badgeSwish', intensity?: number) => void;
  className?: string;
}

/**
 * Generates the woven fabric texture for the lanyard strap.
 */
function useStrapTexture(): THREE.CanvasTexture {
  return useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 512;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#252936';
    ctx.fillRect(0, 0, c.width, c.height);

    // Subtle diagonal twill weave
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 2;
    for (let y = -128; y < 640; y += 8) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(128, y + 64);
      ctx.stroke();
    }
    // Thin subtle blue edge stitch matching the JK badge accent
    ctx.fillStyle = '#1F4FD8';
    ctx.fillRect(8, 0, 4, 512);
    ctx.fillRect(116, 0, 4, 512);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 3);
    return tex;
  }, []);
}

/**
 * Composites id-back-card.png + real 360×360 QR code + 4 crisp white Simple Icons
 * directly onto a single high-res CanvasTexture so everything renders sharply with lighting.
 */
function useCompositeBackTexture(): THREE.CanvasTexture | null {
  const [tex, setTex] = useState<THREE.CanvasTexture | null>(null);

  useEffect(() => {
    let disposed = false;
    let createdTex: THREE.CanvasTexture | null = null;

    async function build() {
      const base = await loadHtmlImage('/images/id-back-card.webp');
      const W = base.width; // 906
      const H = base.height; // 1420

      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(base, 0, 0, W, H);

      // Draw real 360×360 QR code into the exact rounded-square slot
      const qrCanvas = document.createElement('canvas');
      await QRCode.toCanvas(qrCanvas, profile.contactHubUrl, {
        width: 360,
        margin: 1,
        errorCorrectionLevel: 'M',
        color: {
          dark: '#0B0B0F',
          light: QR_RECT.bgColor,
        },
      });
      const qrX = QR_RECT.left * W;
      const qrY = QR_RECT.top * H;
      const qrW = QR_RECT.width * W;
      const qrH = QR_RECT.height * H;
      const qrSize = Math.min(qrW, qrH) * 0.88;
      ctx.drawImage(
        qrCanvas,
        qrX + (qrW - qrSize) / 2,
        qrY + (qrH - qrSize) / 2,
        qrSize,
        qrSize,
      );

      // Draw the 4 real monochrome white social icons centered inside the 4 empty slots
      await Promise.all(
        ICON_SLOTS.map(async (slot) => {
          try {
            const img = await loadWhiteSvgIcon(slot.icon);
            const sx = slot.left * W;
            const sy = slot.top * H;
            const sw = slot.width * W;
            const sh = slot.height * H;
            const iconSize = Math.min(sw, sh) * 0.56;
            ctx.drawImage(
              img,
              sx + (sw - iconSize) / 2,
              sy + (sh - iconSize) / 2,
              iconSize,
              iconSize,
            );
          } catch {
            // Keep clean empty slot outline if an icon fails to load
          }
        }),
      );

      if (disposed) return;
      createdTex = new THREE.CanvasTexture(canvas);
      createdTex.colorSpace = THREE.SRGBColorSpace;
      createdTex.anisotropy = 4;
      createdTex.needsUpdate = true;
      setTex(createdTex);
    }

    void build();

    return () => {
      disposed = true;
      createdTex?.dispose();
    };
  }, []);

  return tex;
}

interface BandRigProps {
  dropped: boolean;
  flipped: boolean;
  onToggleFlip: () => void;
  onPlaySound?: (sound: 'click' | 'peel' | 'badgeSwish', intensity?: number) => void;
}

function LanyardPhysicsWorld({ dropped, flipped, onToggleFlip, onPlaySound }: BandRigProps) {
  const { size, viewport } = useThree();
  const frontTex = useTexture('/images/id-front-card.webp');
  const backTex = useCompositeBackTexture();
  const strapTex = useStrapTexture();

  useMemo(() => {
    frontTex.colorSpace = THREE.SRGBColorSpace;
    frontTex.anisotropy = 4;
  }, [frontTex]);

  // Geometries allocated once & disposed on unmount
  const faceGeo = useMemo(
    () => createRoundedCardFaceGeometry(CARD_WIDTH, CARD_HEIGHT, CARD_RADIUS),
    [],
  );
  const bodyGeo = useMemo(
    () => createRoundedCardBodyGeometry(CARD_WIDTH, CARD_HEIGHT, CARD_RADIUS, CARD_DEPTH),
    [],
  );
  const strapGeo = useMemo(() => new THREE.BufferGeometry(), []);

  useEffect(() => {
    return () => {
      faceGeo.dispose();
      bodyGeo.dispose();
      strapGeo.dispose();
      strapTex.dispose();
    };
  }, [faceGeo, bodyGeo, strapGeo, strapTex]);

  // Anchor top-left (approx 16% from left edge on desktop, centered-top on narrow)
  const isNarrow = size.width < 768;
  const anchorX = isNarrow ? 0 : -viewport.width * 0.31;
  const anchorY = viewport.height * 0.56;

  // Rope chain rigid bodies: anchor -> j1 -> j2 -> j3 -> j4 -> card
  const fixedRef = useRef<RapierRigidBody>(null);
  const j1Ref = useRef<RapierRigidBody>(null);
  const j2Ref = useRef<RapierRigidBody>(null);
  const j3Ref = useRef<RapierRigidBody>(null);
  const j4Ref = useRef<RapierRigidBody>(null);
  const cardRef = useRef<RapierRigidBody>(null);

  const flipGroupRef = useRef<THREE.Group>(null);
  const flipAngleRef = useRef(0);
  const flipVelRef = useRef(0);

  const [dragging, setDragging] = useState(false);
  const dragOffset = useRef(new THREE.Vector3());
  const dragStartPx = useRef({ x: 0, y: 0 });
  const dragTarget = useRef(new THREE.Vector3());
  const didDropRef = useRef(false);

  // Rope joints chaining 5 segments from fixed anchor down to card top
  useRopeJoint(fixedRef, j1Ref, [[0, 0, 0], [0, 0, 0], SEGMENT_LENGTH * 0.9]);
  useRopeJoint(j1Ref, j2Ref, [[0, 0, 0], [0, 0, 0], SEGMENT_LENGTH]);
  useRopeJoint(j2Ref, j3Ref, [[0, 0, 0], [0, 0, 0], SEGMENT_LENGTH]);
  useRopeJoint(j3Ref, j4Ref, [[0, 0, 0], [0, 0, 0], SEGMENT_LENGTH]);
  useRopeJoint(j4Ref, cardRef, [[0, 0, 0], [0, CARD_HEIGHT * 0.5 + 0.08, 0], 0.24]);

  // Temp vectors (zero allocations inside useFrame)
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
    body.setTranslation({ x: anchorX + 0.22, y: anchorY + 2.2, z: 0.1 }, true);
    body.setLinvel({ x: -0.35, y: -3.2, z: 0 }, true);
    body.setAngvel({ x: 0.15, y: 0.4, z: -0.85 }, true);
    onPlaySound?.('peel');
  }, [dropped, anchorX, anchorY, onPlaySound]);

  // Cursor affordance while hovering/dragging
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
      0.18,
    );
  };

  const handlePointerUp = (e: ThreeEvent<PointerEvent>) => {
    if (!dragging) return;
    e.stopPropagation();
    (e.target as Element & { releasePointerCapture?: (id: number) => void })?.releasePointerCapture?.(
      e.pointerId,
    );
    setDragging(false);

    // If user barely moved the pointer, treat as click-to-flip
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

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.04);

    // Spring-damper flip around Y axis (0 = front, PI = back)
    const targetAngle = flipped ? Math.PI : 0;
    const stiffness = 130;
    const damping = 15;
    const force = (targetAngle - flipAngleRef.current) * stiffness;
    flipVelRef.current += (force - flipVelRef.current * damping) * dt;
    flipAngleRef.current += flipVelRef.current * dt;
    if (flipGroupRef.current) {
      flipGroupRef.current.rotation.y = flipAngleRef.current;
    }

    // Drive kinematic position when dragging
    const cardBody = cardRef.current;
    if (dragging && cardBody) {
      cardBody.wakeUp();
      cardBody.setNextKinematicTranslation({
        x: dragTarget.current.x,
        y: dragTarget.current.y,
        z: 0.15,
      });
    }

    // Subtle velocity-scaled air swish when badge swings briskly (throttled in SoundEngine)
    if (dropped && cardBody) {
      const lv = cardBody.linvel();
      const speed = Math.hypot(lv.x, lv.y);
      if (speed > 1.8) {
        onPlaySound?.('badgeSwish', Math.min(1.2, speed / 4.2));
      }
    }

    // Update woven strap ribbon geometry along live rope joint translations
    const bodies = [fixedRef.current, j1Ref.current, j2Ref.current, j3Ref.current, j4Ref.current];
    if (bodies.every(Boolean) && cardBody) {
      for (let i = 0; i < 5; i++) {
        const t = bodies[i]!.translation();
        curvePts[i].set(t.x, t.y, t.z);
      }
      const ct = cardBody.translation();
      const cr = cardBody.rotation();
      vecA.set(0, CARD_HEIGHT * 0.5 + 0.08, 0).applyQuaternion(
        new THREE.Quaternion(cr.x, cr.y, cr.z, cr.w),
      );
      curvePts[5].set(ct.x + vecA.x, ct.y + vecA.y, ct.z + vecA.z);

      const samples = 24;
      const halfWidth = 0.125;
      for (let i = 0; i <= samples; i++) {
        const u = i / samples;
        curve.getPoint(u, vecA);
        curve.getTangent(u, vecB);
        // Side perpendicular in XY plane
        vecC.set(-vecB.y, vecB.x, 0).normalize().multiplyScalar(halfWidth);

        const base = i * 6;
        strapPositions[base] = vecA.x - vecC.x;
        strapPositions[base + 1] = vecA.y - vecC.y;
        strapPositions[base + 2] = vecA.z - 0.015;
        strapPositions[base + 3] = vecA.x + vecC.x;
        strapPositions[base + 4] = vecA.y + vecC.y;
        strapPositions[base + 5] = vecA.z + 0.015;

        const uvBase = i * 4;
        strapUvs[uvBase] = 0;
        strapUvs[uvBase + 1] = u;
        strapUvs[uvBase + 2] = 1;
        strapUvs[uvBase + 3] = u;
      }

      const posAttr = strapGeo.attributes.position as THREE.BufferAttribute;
      const uvAttr = strapGeo.attributes.uv as THREE.BufferAttribute;
      posAttr.needsUpdate = true;
      uvAttr.needsUpdate = true;
      strapGeo.computeVertexNormals();
    }
  });

  // Social links matched strictly from profile.ts
  const socialById = useMemo(() => {
    const map: Record<string, (typeof profile.socials)[number]> = {};
    for (const s of profile.socials) map[s.id] = s;
    return map;
  }, []);

  return (
    <>
      {/* Woven physical lanyard strap mesh connecting joints */}
      <mesh geometry={strapGeo} frustumCulled={false}>
        <meshStandardMaterial
          map={strapTex}
          roughness={0.86}
          metalness={0.05}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Top fixed anchor slightly above frame */}
      <RigidBody ref={fixedRef} type="fixed" position={[anchorX, anchorY, 0]}>
        <BallCollider args={[0.04]} sensor />
      </RigidBody>

      {/* 4 damped rope joint segments */}
      <RigidBody
        ref={j1Ref}
        position={[anchorX, anchorY - SEGMENT_LENGTH, 0]}
        linearDamping={2.4}
        angularDamping={2.4}
        colliders={false}
      >
        <BallCollider args={[0.06]} mass={0.18} />
      </RigidBody>
      <RigidBody
        ref={j2Ref}
        position={[anchorX, anchorY - SEGMENT_LENGTH * 2, 0]}
        linearDamping={2.4}
        angularDamping={2.4}
        colliders={false}
      >
        <BallCollider args={[0.06]} mass={0.18} />
      </RigidBody>
      <RigidBody
        ref={j3Ref}
        position={[anchorX, anchorY - SEGMENT_LENGTH * 3, 0]}
        linearDamping={2.4}
        angularDamping={2.4}
        colliders={false}
      >
        <BallCollider args={[0.06]} mass={0.18} />
      </RigidBody>
      <RigidBody
        ref={j4Ref}
        position={[anchorX, anchorY - SEGMENT_LENGTH * 4, 0]}
        linearDamping={2.4}
        angularDamping={2.4}
        colliders={false}
      >
        <BallCollider args={[0.06]} mass={0.18} />
      </RigidBody>

      {/* Hanging ID badge rigid body */}
      <RigidBody
        ref={cardRef}
        position={[anchorX, anchorY - SEGMENT_LENGTH * 4 - 1.5, 0]}
        type={dragging ? 'kinematicPosition' : 'dynamic'}
        linearDamping={2.0}
        angularDamping={2.5}
        colliders={false}
      >
        <CuboidCollider args={[CARD_WIDTH / 2, CARD_HEIGHT / 2, CARD_DEPTH]} mass={1.1} />

        {/* Flip spring group around Y axis */}
        <group
          ref={flipGroupRef}
          onPointerOver={() => setHovered(true)}
          onPointerOut={() => setHovered(false)}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
        >
          {/* Matte dark charcoal 3D plastic core slab */}
          <mesh geometry={bodyGeo}>
            <meshPhysicalMaterial
              color="#14151b"
              roughness={0.34}
              metalness={0.12}
              clearcoat={0.5}
              clearcoatRoughness={0.28}
            />
          </mesh>

          {/* Chrome swivel clasp & top D-ring hardware */}
          <group position={[0, CARD_HEIGHT / 2 + 0.14, 0]}>
            <mesh position={[0, 0.12, 0]}>
              <torusGeometry args={[0.14, 0.026, 12, 24]} />
              <meshStandardMaterial color="#cfd3da" metalness={0.92} roughness={0.2} />
            </mesh>
            <mesh position={[0, -0.05, 0]}>
              <cylinderGeometry args={[0.055, 0.07, 0.14, 16]} />
              <meshStandardMaterial color="#b7bcc6" metalness={0.92} roughness={0.22} />
            </mesh>
            <mesh position={[0, -0.19, 0.01]} rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[0.09, 0.022, 10, 20]} />
              <meshStandardMaterial color="#d4d8df" metalness={0.92} roughness={0.22} />
            </mesh>
          </group>

          {/* Front face — id-front-card.png (placed cleanly outside ExtrudeGeometry bevel) */}
          <mesh geometry={faceGeo} position={[0, 0, CARD_DEPTH / 2 + 0.012]}>
            <meshPhysicalMaterial
              map={frontTex}
              roughness={0.34}
              metalness={0.04}
              clearcoat={0.5}
              clearcoatRoughness={0.28}
              envMapIntensity={0.65}
              transparent
              alphaTest={0.2}
            />
          </mesh>

          {/* Back face — id-back-card.png + composited real QR + 4 white Simple Icons */}
          <mesh
            geometry={faceGeo}
            position={[0, 0, -(CARD_DEPTH / 2 + 0.012)]}
            rotation={[0, Math.PI, 0]}
          >
            <meshPhysicalMaterial
              key={backTex ? backTex.uuid : 'back-loading'}
              map={backTex ?? undefined}
              color={backTex ? '#ffffff' : '#14151b'}
              roughness={0.34}
              metalness={0.04}
              clearcoat={0.5}
              clearcoatRoughness={0.28}
              envMapIntensity={0.65}
              transparent={Boolean(backTex)}
              alphaTest={backTex ? 0.2 : 0}
            />
          </mesh>

          {/* Interactive hotspots mounted over the exact 4 icon squares when flipped */}
          {flipped && (
            <Html
              transform
              position={[0, 0, -(CARD_DEPTH / 2 + 0.024)]}
              rotation={[0, Math.PI, 0]}
              distanceFactor={4.05}
              style={{ pointerEvents: 'auto' }}
            >
              <div
                className="relative"
                style={{ width: '160px', height: '250px', pointerEvents: 'none' }}
              >
                {ICON_SLOTS.map((slot) => {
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
                        left: `${slot.left * 100}%`,
                        top: `${slot.top * 100}%`,
                        width: `${slot.width * 100}%`,
                        height: `${slot.height * 100}%`,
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
      <Environment resolution={64} frames={1}>
        <Lightformer intensity={1.6} position={[-4, 5, 4]} scale={[6, 6, 1]} color="#fffaf0" />
        <Lightformer intensity={0.9} position={[4, -2, 3]} scale={[5, 5, 1]} color="#dce6ff" />
      </Environment>

      <ambientLight intensity={0.7} />
      <directionalLight position={[-4, 6, 5]} intensity={1.35} color="#fff9ee" />
      <directionalLight position={[4, -2, 2]} intensity={0.45} color="#cbd8ff" />

      <Physics gravity={[0, -24, 0]} paused={!props.dropped} timeStep="vary">
        <LanyardPhysicsWorld {...props} />
      </Physics>
    </>
  );
}

/**
 * Dedicated local transparent R3F canvas rendering the hanging ID card above the desk.
 * Lazy-loaded via React.lazy inside AboutDesk.tsx.
 */
export function LanyardCard({
  dropped,
  flipped,
  onToggleFlip,
  onPlaySound,
  className = '',
}: LanyardCardProps) {
  return (
    <div
      className={`pointer-events-none h-full w-full ${className}`}
      style={{ opacity: dropped ? 1 : 0, transition: 'opacity 0.25s ease' }}
    >
      <Canvas
        dpr={[1, MAX_CANVAS_DPR]}
        camera={{ position: [0, 0, 8.2], fov: 42 }}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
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
