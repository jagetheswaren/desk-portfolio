import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

interface StudioHeadphones3DProps {
  progressRef: MutableRefObject<number>;
}

/**
 * Product-grade procedural wireless over-ear studio headphones (zero stray wire/stem).
 * Crafted with matte bone-white ABS shells, brushed aluminum sliders/yokes,
 * stitched charcoal leatherette cushion pads, and recessed acoustic mesh drivers.
 */
export function StudioHeadphones3D({ progressRef }: StudioHeadphones3DProps) {
  const { viewport } = useThree();
  const groupRef = useRef<THREE.Group>(null);

  const geometries = useMemo(() => {
    // Outer headband steel/ABS arc
    const outerCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.76, 0.08, 0),
      new THREE.Vector3(-0.72, 0.56, 0),
      new THREE.Vector3(-0.42, 0.88, 0),
      new THREE.Vector3(0, 0.96, 0),
      new THREE.Vector3(0.42, 0.88, 0),
      new THREE.Vector3(0.72, 0.56, 0),
      new THREE.Vector3(0.76, 0.08, 0),
    ]);
    const headbandOuter = new THREE.TubeGeometry(outerCurve, 44, 0.068, 16, false);

    // Underside padded charcoal headband cushion
    const padCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.56, 0.66, 0),
      new THREE.Vector3(-0.32, 0.84, 0),
      new THREE.Vector3(0, 0.895, 0),
      new THREE.Vector3(0.32, 0.84, 0),
      new THREE.Vector3(0.56, 0.66, 0),
    ]);
    const headbandPad = new THREE.TubeGeometry(padCurve, 32, 0.062, 14, false);

    // Earcup cushion torus (flattened oval via scale on mesh)
    const earPad = new THREE.TorusGeometry(0.285, 0.095, 18, 36);
    // Outer earcup metallic trim ring
    const trimRing = new THREE.TorusGeometry(0.335, 0.016, 12, 36);
    // Smooth earcup dome/shell
    const cupShell = new THREE.CylinderGeometry(0.34, 0.315, 0.17, 36);
    // Recessed acoustic grille plate
    const grille = new THREE.CylinderGeometry(0.24, 0.24, 0.03, 28);
    // Brushed slider rod
    const slider = new THREE.CylinderGeometry(0.026, 0.026, 0.32, 16);
    // Swivel collar cap
    const collar = new THREE.CylinderGeometry(0.072, 0.066, 0.08, 18);

    return {
      headbandOuter,
      headbandPad,
      earPad,
      trimRing,
      cupShell,
      grille,
      slider,
      collar,
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(geometries).forEach((g) => g.dispose());
    };
  }, [geometries]);

  // Subtle leather/fabric grain roughness texture for ear cushions
  const padTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = 'rgb(218,218,218)';
    ctx.fillRect(0, 0, 128, 128);
    let seed = 1337;
    for (let i = 0; i < 1600; i++) {
      seed = (seed * 16807) % 2147483647;
      const v = 195 + (seed % 45);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      const x = seed % 128;
      seed = (seed * 16807) % 2147483647;
      ctx.fillRect(x, seed % 128, 2, 2);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }, []);

  useEffect(() => () => padTex.dispose(), [padTex]);

  useFrame(() => {
    const g = groupRef.current;
    if (!g) return;
    const p = progressRef.current;
    const enterT = Math.min(1, Math.max(0, p / 0.14));
    const slide = 1 - (1 - Math.pow(1 - enterT, 3));

    const baseX = 0.398 * viewport.width;
    const baseY = -0.05 * viewport.height;
    const parallaxY = (p - 0.5) * 0.22 * viewport.height * 0.18;

    g.position.set(baseX + 1.6 * slide * 2.2, baseY + 0.2 * slide * 2.2 + parallaxY, 0.14);
    const scale = (0.165 * viewport.width) / 1.9;
    g.scale.setScalar(scale);
    g.rotation.set(0.24, -0.34, -0.32 + (p - 0.5) * 0.05);
  });

  const renderEarCup = (side: -1 | 1) => {
    const cupX = side * 0.67;
    const cupRotY = side * 0.22;
    return (
      <group position={[cupX, -0.22, 0]} rotation={[0, cupRotY, side * -0.14]}>
        {/* Brushed aluminum adjustment slider emerging from headband */}
        <mesh geometry={geometries.slider} position={[side * 0.06, 0.26, 0]}>
          <meshStandardMaterial color="#d2d7e0" metalness={0.94} roughness={0.22} />
        </mesh>
        {/* Collar cap connecting headband end to slider */}
        <mesh geometry={geometries.collar} position={[side * 0.075, 0.34, 0]}>
          <meshStandardMaterial color="#dcdfe6" metalness={0.92} roughness={0.24} />
        </mesh>

        {/* Earcup tilted slightly oval to match real ergonomics */}
        <group scale={[0.92, 1.14, 1]} rotation={[0, 0, Math.PI / 2]}>
          {/* Outer matte bone-white ABS shell */}
          <mesh geometry={geometries.cupShell} position={[0, -side * 0.085, 0]}>
            <meshPhysicalMaterial
              color="#eeece6"
              roughness={0.34}
              metalness={0.04}
              clearcoat={0.36}
              clearcoatRoughness={0.28}
            />
          </mesh>
          {/* Brushed aluminum chamfer accent ring */}
          <mesh
            geometry={geometries.trimRing}
            position={[0, -side * 0.015, 0]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <meshStandardMaterial color="#cfd5df" metalness={0.94} roughness={0.22} />
          </mesh>
          {/* Plush charcoal memory-foam ear cushion */}
          <mesh
            geometry={geometries.earPad}
            position={[0, side * 0.055, 0]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <meshStandardMaterial
              color="#1f222a"
              roughness={0.92}
              roughnessMap={padTex}
              metalness={0.02}
            />
          </mesh>
          {/* Recessed dark acoustic mesh interior */}
          <mesh geometry={geometries.grille} position={[0, side * 0.02, 0]}>
            <meshStandardMaterial color="#14161c" roughness={0.95} metalness={0.05} />
          </mesh>
        </group>

        {/* Tiny anodized ANC/power button + USB-C port detail on right cup */}
        {side === 1 && (
          <group position={[0.08, -0.34, 0.14]} rotation={[0.4, 0, 0]}>
            <mesh>
              <boxGeometry args={[0.07, 0.025, 0.028]} />
              <meshStandardMaterial color="#2a2e38" roughness={0.4} metalness={0.4} />
            </mesh>
            <mesh position={[0.07, 0, 0]}>
              <cylinderGeometry args={[0.012, 0.012, 0.02, 12]} />
              <meshStandardMaterial color="#2e66f5" emissive="#2e66f5" emissiveIntensity={0.4} />
            </mesh>
          </group>
        )}
      </group>
    );
  };

  return (
    <group ref={groupRef}>
      {/* Matte bone-white leatherette headband shell */}
      <mesh geometry={geometries.headbandOuter} scale={[1, 1, 1.35]}>
        <meshPhysicalMaterial
          color="#eae7e0"
          roughness={0.44}
          metalness={0.03}
          clearcoat={0.22}
          clearcoatRoughness={0.38}
        />
      </mesh>
      {/* Inner charcoal padded headband cushion */}
      <mesh geometry={geometries.headbandPad} scale={[1, 1, 1.15]}>
        <meshStandardMaterial
          color="#21252e"
          roughness={0.9}
          roughnessMap={padTex}
          metalness={0.02}
        />
      </mesh>

      {renderEarCup(-1)}
      {renderEarCup(1)}
    </group>
  );
}
