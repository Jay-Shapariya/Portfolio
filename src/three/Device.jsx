import { useEffect, useMemo } from "react";
import {
  DEVICE_SPECS,
  createDeviceBodyGeometry,
  createScreenGeometry,
  getScreenFrontZ,
} from "./geometry";

export default function Device({
  variant = "phone",
  screenTexture = null,
  screenColor = "#1623B8",
  bodyColor = "#131838",
  wireframe = false,
  showScreen = true,
  children,
}) {
  const spec = DEVICE_SPECS[variant] || DEVICE_SPECS.phone;

  const { bodyGeo, screenGeo, frontZ } = useMemo(
    () => ({
      bodyGeo: createDeviceBodyGeometry(variant),
      screenGeo: createScreenGeometry(variant),
      frontZ: getScreenFrontZ(variant),
    }),
    [variant]
  );

  useEffect(() => {
    return () => {
      bodyGeo.dispose();
      screenGeo.dispose();
    };
  }, [bodyGeo, screenGeo]);

  return (
    <group>
      {/* Extruded chassis */}
      <mesh geometry={bodyGeo} castShadow receiveShadow>
        <meshStandardMaterial
          color={bodyColor}
          metalness={0.55}
          roughness={0.32}
          wireframe={wireframe}
        />
      </mesh>

      {/* Subtle screen plane with toneMapped=false so colors stay accurate */}
      {showScreen && (
        <mesh geometry={screenGeo} position={[0, 0, frontZ]}>
          <meshBasicMaterial
            map={screenTexture || undefined}
            color={screenTexture ? "#FFFFFF" : screenColor}
            toneMapped={false}
            wireframe={wireframe}
          />
        </mesh>
      )}

      {/* Generic front camera pill / dot */}
      {spec.cameraPill && (
        <mesh
          position={[
            0,
            spec.height / 2 - spec.inset - spec.cameraPill.yOffset,
            frontZ + 0.005,
          ]}
          rotation={[0, 0, Math.PI / 2]}
        >
          <capsuleGeometry
            args={[
              spec.cameraPill.height / 2,
              Math.max(0.001, spec.cameraPill.width - spec.cameraPill.height),
              6,
              12,
            ]}
          />
          <meshStandardMaterial
            color="#070A1F"
            roughness={0.2}
            metalness={0.3}
            wireframe={wireframe}
          />
        </mesh>
      )}

      {/* Side buttons for phone */}
      {variant === "phone" && (
        <group>
          {/* Power button (right) */}
          <mesh position={[spec.width / 2 + spec.bevel + 0.008, 0.28, 0]}>
            <boxGeometry args={[0.02, 0.26, 0.036]} />
            <meshStandardMaterial
              color="#2A315A"
              metalness={0.7}
              roughness={0.28}
              wireframe={wireframe}
            />
          </mesh>
          {/* Volume up (left) */}
          <mesh position={[-spec.width / 2 - spec.bevel - 0.008, 0.36, 0]}>
            <boxGeometry args={[0.02, 0.2, 0.036]} />
            <meshStandardMaterial
              color="#2A315A"
              metalness={0.7}
              roughness={0.28}
              wireframe={wireframe}
            />
          </mesh>
          {/* Volume down (left) */}
          <mesh position={[-spec.width / 2 - spec.bevel - 0.008, 0.1, 0]}>
            <boxGeometry args={[0.02, 0.2, 0.036]} />
            <meshStandardMaterial
              color="#2A315A"
              metalness={0.7}
              roughness={0.28}
              wireframe={wireframe}
            />
          </mesh>
        </group>
      )}

      {/* Slim stand legs for TV */}
      {variant === "tv" && (
        <group position={[0, -spec.height / 2 - 0.09, 0]}>
          <mesh position={[-0.9, 0, 0]} rotation={[0, 0, 0.2]}>
            <boxGeometry args={[0.06, 0.2, 0.36]} />
            <meshStandardMaterial
              color="#0C1030"
              metalness={0.5}
              roughness={0.35}
              wireframe={wireframe}
            />
          </mesh>
          <mesh position={[0.9, 0, 0]} rotation={[0, 0, -0.2]}>
            <boxGeometry args={[0.06, 0.2, 0.36]} />
            <meshStandardMaterial
              color="#0C1030"
              metalness={0.5}
              roughness={0.35}
              wireframe={wireframe}
            />
          </mesh>
        </group>
      )}

      {children}
    </group>
  );
}
