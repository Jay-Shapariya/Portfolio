import { ContactShadows, Environment, Lightformer } from "@react-three/drei";

export default function Lights({
  rimColor = "#2436E8",
  showShadows = true,
  shadowY = -1.35,
}) {
  return (
    <>
      <ambientLight intensity={0.45} color="#EEF1F8" />
      <directionalLight
        position={[-4, 5, 5]}
        intensity={1.55}
        color="#FFFFFF"
      />
      <directionalLight
        position={[4.5, 1.5, -2.5]}
        intensity={1.25}
        color={rimColor}
      />

      <Environment resolution={128} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.2}
          position={[-4, 4, 4]}
          scale={[6, 6, 1]}
          target={[0, 0, 0]}
          color="#FFFFFF"
        />
        <Lightformer
          form="rect"
          intensity={1.6}
          position={[5, 0.5, -2]}
          scale={[4, 7, 1]}
          target={[0, 0, 0]}
          color={rimColor}
        />
        <Lightformer
          form="ring"
          intensity={0.85}
          position={[0, 5, 1]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={8}
          color="#EEF1F8"
        />
      </Environment>

      {showShadows && (
        <ContactShadows
          position={[0, shadowY, 0]}
          opacity={0.42}
          scale={5.5}
          blur={2.4}
          far={3.5}
          resolution={256}
          frames={1}
          color="#0C1030"
        />
      )}
    </>
  );
}
