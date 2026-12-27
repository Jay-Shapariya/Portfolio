import { ContactShadows, Environment, Lightformer } from "@react-three/drei";

export default function Lights({
  rimColor = "#00E5FF",
  accentColor = "#4A5BFF",
  showShadows = true,
  shadowY = -1.5,
}) {
  return (
    <>
      <ambientLight intensity={0.48} color="#EEF1F8" />
      <directionalLight position={[-4.5, 5.5, 5.5]} intensity={1.9} color="#FFFFFF" />
      <directionalLight position={[5, 2, -2]} intensity={1.55} color={rimColor} />
      <directionalLight position={[-3, -4, 3]} intensity={0.8} color={accentColor} />

      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.6}
          position={[-4.5, 4.5, 4]}
          scale={[7, 6, 1]}
          target={[0, 0, 0]}
          color="#FFFFFF"
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          position={[5.5, 0.5, -1.5]}
          scale={[5, 8, 1]}
          target={[0, 0, 0]}
          color={rimColor}
        />
        <Lightformer
          form="rect"
          intensity={1.5}
          position={[-5, -1, -2]}
          scale={[4, 6, 1]}
          target={[0, 0, 0]}
          color={accentColor}
        />
        <Lightformer
          form="ring"
          intensity={1.1}
          position={[0, 6, 1]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={10}
          color="#E2E8FF"
        />
      </Environment>

      {showShadows && (
        <ContactShadows
          position={[0, shadowY, 0]}
          opacity={0.48}
          scale={6.5}
          blur={2.6}
          far={4}
          resolution={256}
          frames={1}
          color="#050816"
        />
      )}
    </>
  );
}
