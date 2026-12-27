import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { easing } from "maath";
import { sceneState } from "../store/scene";

const PARTICLE_COUNT = 160;

export default function StudioAtmosphere({
  color = "#7C93FF",
  accent = "#00E5FF",
  scene = "hero",
}) {
  const pointsRef = useRef(null);
  const ringARef = useRef(null);
  const ringBRef = useRef(null);
  const clusterRef = useRef(null);

  const positions = useMemo(() => {
    const arr = new Float32Array(PARTICLE_COUNT * 3);
    for (let i = 0; i < PARTICLE_COUNT; i += 1) {
      // Deterministic pseudo-random distribution so layout is consistent.
      const seed = i * 12.9898;
      const rx = Math.sin(seed * 1.1) * 43758.5453;
      const ry = Math.sin(seed * 2.3) * 19341.2311;
      const rz = Math.sin(seed * 3.7) * 28413.7193;
      arr[i * 3] = (rx - Math.floor(rx) - 0.5) * 11;
      arr[i * 3 + 1] = (ry - Math.floor(ry) - 0.5) * 6.5;
      arr[i * 3 + 2] = -0.5 - (rz - Math.floor(rz)) * 5.5;
    }
    return arr;
  }, []);

  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return g;
  }, [positions]);

  useEffect(() => () => geo.dispose(), [geo]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (pointsRef.current) {
      pointsRef.current.rotation.y = t * 0.02 + sceneState.pointerX * 0.06;
      pointsRef.current.rotation.x = sceneState.pointerY * 0.04;
    }

    if (clusterRef.current) {
      const targetX =
        scene === "stack" ? -1.4 : scene === "assemble" ? -1.25 : 1.35;
      easing.damp3(
        clusterRef.current.position,
        [targetX + sceneState.pointerX * 0.16, -sceneState.pointerY * 0.12, -1.85],
        0.28,
        dt
      );
    }

    if (ringARef.current) {
      ringARef.current.rotation.z = t * 0.14;
      ringARef.current.rotation.x = Math.PI * 0.42 + Math.sin(t * 0.25) * 0.08;
    }
    if (ringBRef.current) {
      ringBRef.current.rotation.z = -t * 0.1;
      ringBRef.current.rotation.y = t * 0.18;
    }
  });

  const ringOpacity = scene === "contact" ? 0.14 : 0.22;

  return (
    <group>
      {/* Subtle drifting spatial dust field (1 draw call) */}
      <points ref={pointsRef} geometry={geo}>
        <pointsMaterial
          color={accent}
          size={0.032}
          transparent
          opacity={0.42}
          sizeAttenuation
          depthWrite={false}
        />
      </points>

      {/* Tilted orbital telemetry rings anchored subtly behind active 3D hardware */}
      <group ref={clusterRef} position={[1.35, 0, -1.85]}>
        <mesh ref={ringARef}>
          <torusGeometry args={[1.65, 0.008, 12, 96]} />
          <meshBasicMaterial
            color={accent}
            transparent
            opacity={ringOpacity}
            toneMapped={false}
            depthWrite={false}
          />
        </mesh>
        <mesh ref={ringBRef}>
          <torusGeometry args={[2.15, 0.005, 12, 96]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={ringOpacity * 0.7}
            toneMapped={false}
            depthWrite={false}
          />
        </mesh>
      </group>
    </group>
  );
}
