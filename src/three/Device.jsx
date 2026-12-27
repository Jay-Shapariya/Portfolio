import { useEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  DEVICE_SPECS,
  createDeviceBodyGeometry,
  createExtrudedRoundedPlate,
  createRoundedRingGeometry,
  createScreenGeometry,
  getScreenFrontZ,
} from "./geometry";

export default function Device({
  variant = "phone",
  screenTexture = null,
  screenColor = "#0C1445",
  bodyColor = "#1B2248",
  frameTint = "#48548C",
  showScreen = true,
  children,
}) {
  const spec = DEVICE_SPECS[variant] || DEVICE_SPECS.phone;
  const { gl } = useThree();

  // Ensure every screen texture uses sRGB, max anisotropy, mipmaps, and clean 1:1 UV mapping.
  useEffect(() => {
    if (!screenTexture) return;
    const maxAniso = gl?.capabilities?.getMaxAnisotropy?.() || 8;
    screenTexture.colorSpace = THREE.SRGBColorSpace;
    screenTexture.generateMipmaps = true;
    screenTexture.minFilter = THREE.LinearMipmapLinearFilter;
    screenTexture.magFilter = THREE.LinearFilter;
    screenTexture.anisotropy = maxAniso;
    screenTexture.repeat.set(1, 1);
    screenTexture.offset.set(0, 0);
    screenTexture.needsUpdate = true;
  }, [screenTexture, gl]);

  const {
    bodyGeo,
    screenGeo,
    bezelRingGeo,
    camBumpGeo,
    backPlateGeo,
    frontZ,
    backZ,
  } = useMemo(() => {
    const fz = getScreenFrontZ(variant);
    const bz = -(spec.depth / 2 + spec.bevel);
    return {
      bodyGeo: createDeviceBodyGeometry(variant),
      screenGeo: createScreenGeometry(variant),
      bezelRingGeo: createRoundedRingGeometry(
        spec.width - 0.014,
        spec.height - 0.014,
        spec.corner - 0.008,
        0.012,
        0.018
      ),
      camBumpGeo:
        variant === "phone"
          ? createExtrudedRoundedPlate(0.42, 0.44, 0.095, 0.036, 0.012)
          : null,
      backPlateGeo:
        variant === "phone"
          ? createScreenGeometry("phone", 0.99)
          : null,
      frontZ: fz,
      backZ: bz,
    };
  }, [variant, spec]);

  useEffect(() => {
    return () => {
      bodyGeo.dispose();
      screenGeo.dispose();
      bezelRingGeo.dispose();
      camBumpGeo?.dispose();
      backPlateGeo?.dispose();
    };
  }, [bodyGeo, screenGeo, bezelRingGeo, camBumpGeo, backPlateGeo]);

  return (
    <group>
      {/* Extruded titanium-finish chassis */}
      <mesh geometry={bodyGeo} castShadow receiveShadow>
        <meshStandardMaterial
          color={bodyColor}
          metalness={0.78}
          roughness={0.22}
        />
      </mesh>

      {/* Machined outer bezel highlight ring */}
      <mesh geometry={bezelRingGeo} position={[0, 0, spec.depth / 2 + 0.008]}>
        <meshStandardMaterial
          color={frameTint}
          metalness={0.9}
          roughness={0.18}
        />
      </mesh>

      {/* Front OLED bezel plate (always visible even under transparent layers) */}
      <mesh geometry={screenGeo} position={[0, 0, frontZ - 0.001]}>
        <meshStandardMaterial
          color="#060A1E"
          roughness={0.15}
          metalness={0.25}
        />
      </mesh>

      {/* Screen plane */}
      {showScreen && (
        <mesh geometry={screenGeo} position={[0, 0, frontZ]}>
          <meshBasicMaterial
            key={screenTexture ? "mapped" : "solid"}
            map={screenTexture || undefined}
            color={screenTexture ? "#FFFFFF" : screenColor}
            toneMapped={false}
          />
        </mesh>
      )}

      {/* Subtle glass clearcoat glare layer (<= 0.04 opacity) */}
      {showScreen && (
        <mesh geometry={screenGeo} position={[0, 0, frontZ + 0.0015]}>
          <meshPhysicalMaterial
            transparent
            opacity={0.035}
            color="#FFFFFF"
            roughness={0.08}
            metalness={0.05}
            clearcoat={0.6}
            clearcoatRoughness={0.08}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Dynamic Island camera pill */}
      {spec.cameraPill && (
        <group
          position={[
            0,
            spec.height / 2 - spec.inset - spec.cameraPill.yOffset,
            frontZ + 0.005,
          ]}
        >
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry
              args={[
                spec.cameraPill.height / 2,
                Math.max(0.001, spec.cameraPill.width - spec.cameraPill.height),
                6,
                14,
              ]}
            />
            <meshStandardMaterial
              color="#040610"
              roughness={0.18}
              metalness={0.3}
            />
          </mesh>
          {/* Tiny camera lens glint */}
          {variant === "phone" && (
            <mesh position={[0.065, 0, 0.025]}>
              <circleGeometry args={[0.014, 16]} />
              <meshStandardMaterial
                color="#1E3A8A"
                emissive="#2436E8"
                emissiveIntensity={0.6}
                roughness={0.1}
                metalness={0.9}
              />
            </mesh>
          )}
        </group>
      )}

      {/* Rear hardware detail (visible when dragging phone 360°) */}
      {variant === "phone" && (
        <group position={[0, 0, backZ - 0.001]} rotation={[0, Math.PI, 0]}>
          {/* Matte frosted glass backplate */}
          <mesh geometry={backPlateGeo}>
            <meshStandardMaterial
              color="#11183A"
              roughness={0.42}
              metalness={0.35}
            />
          </mesh>

          {/* Subtle glowing studio accent ring on rear center */}
          <mesh position={[0, -0.05, 0.004]}>
            <ringGeometry args={[0.16, 0.175, 48]} />
            <meshBasicMaterial
              color="#4A5BFF"
              transparent
              opacity={0.45}
              toneMapped={false}
            />
          </mesh>

          {/* Triple-lens machined camera plateau */}
          <group position={[-0.22, 0.68, 0.02]}>
            <mesh geometry={camBumpGeo} castShadow>
              <meshStandardMaterial
                color="#18204B"
                metalness={0.72}
                roughness={0.22}
              />
            </mesh>

            {/* Three camera lenses */}
            {[
              [-0.095, 0.1],
              [-0.095, -0.1],
              [0.095, 0],
            ].map(([lx, ly], idx) => (
              <group key={idx} position={[lx, ly, 0.032]}>
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.072, 0.076, 0.026, 24]} />
                  <meshStandardMaterial
                    color="#4A5894"
                    metalness={0.92}
                    roughness={0.14}
                  />
                </mesh>
                <mesh position={[0, 0, 0.014]}>
                  <circleGeometry args={[0.056, 24]} />
                  <meshStandardMaterial
                    color="#050816"
                    metalness={0.8}
                    roughness={0.08}
                  />
                </mesh>
                <mesh position={[0.014, 0.014, 0.0155]}>
                  <circleGeometry args={[0.016, 16]} />
                  <meshBasicMaterial color="#00E5FF" transparent opacity={0.55} />
                </mesh>
              </group>
            ))}

            {/* LED flash dot */}
            <mesh position={[0.1, 0.135, 0.032]}>
              <circleGeometry args={[0.028, 20]} />
              <meshStandardMaterial
                color="#FEF3C7"
                emissive="#FDE68A"
                emissiveIntensity={0.35}
                roughness={0.25}
              />
            </mesh>

            {/* LiDAR sensor */}
            <mesh position={[0.1, -0.135, 0.032]}>
              <circleGeometry args={[0.026, 20]} />
              <meshStandardMaterial color="#060917" metalness={0.4} roughness={0.2} />
            </mesh>
          </group>
        </group>
      )}

      {/* Machined side buttons for phone (same color as frame, sticking out <= 0.006) */}
      {variant === "phone" && (
        <group>
          <mesh position={[spec.width / 2 + spec.bevel, 0.28, 0]}>
            <boxGeometry args={[0.012, 0.28, 0.036]} />
            <meshStandardMaterial
              color={frameTint}
              metalness={0.85}
              roughness={0.22}
            />
          </mesh>
          {/* Action button */}
          <mesh position={[-spec.width / 2 - spec.bevel, 0.56, 0]}>
            <boxGeometry args={[0.012, 0.11, 0.036]} />
            <meshStandardMaterial
              color={frameTint}
              metalness={0.85}
              roughness={0.22}
            />
          </mesh>
          {/* Volume up */}
          <mesh position={[-spec.width / 2 - spec.bevel, 0.34, 0]}>
            <boxGeometry args={[0.012, 0.2, 0.036]} />
            <meshStandardMaterial
              color={frameTint}
              metalness={0.85}
              roughness={0.22}
            />
          </mesh>
          {/* Volume down */}
          <mesh position={[-spec.width / 2 - spec.bevel, 0.08, 0]}>
            <boxGeometry args={[0.012, 0.2, 0.036]} />
            <meshStandardMaterial
              color={frameTint}
              metalness={0.85}
              roughness={0.22}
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
            />
          </mesh>
          <mesh position={[0.9, 0, 0]} rotation={[0, 0, -0.2]}>
            <boxGeometry args={[0.06, 0.2, 0.36]} />
            <meshStandardMaterial
              color="#0C1030"
              metalness={0.5}
              roughness={0.35}
            />
          </mesh>
        </group>
      )}

      {children}
    </group>
  );
}
