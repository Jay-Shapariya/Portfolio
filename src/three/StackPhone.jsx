import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { easing } from "maath";
import Device from "./Device";
import {
  DEVICE_SPECS,
  createRoundedOutlineGeometry,
  createScreenGeometry,
  getScreenFrontZ,
} from "./geometry";
import { stackLayers } from "../data/skills";
import { sceneState } from "../store/scene";

const DISPLAY_FONT =
  '"Bricolage Grotesque Variable", "Bricolage Grotesque", system-ui, sans-serif';
const BODY_FONT =
  '"Instrument Sans Variable", "Instrument Sans", system-ui, sans-serif';

function createStackLayerTexture(layer, index, total) {
  const w = 512;
  const h = 1080;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");

  const draw = () => {
    ctx.clearRect(0, 0, w, h);

    // Subtle tinted plate representing the layer.
    const bandY = 120 + index * 135;
    const bandH = 124;

    ctx.fillStyle = "rgba(255,255,255,0.06)";
    ctx.fillRect(16, 16, w - 32, h - 32);

    ctx.beginPath();
    ctx.roundRect(28, bandY, w - 56, bandH, 24);
    ctx.fillStyle = index === 0 ? "#2436E8" : "#18204B";
    ctx.fill();

    ctx.fillStyle = "rgba(255,255,255,0.68)";
    ctx.font = `600 20px ${BODY_FONT}`;
    ctx.fillText(`L${total - index}`, 56, bandY + 42);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = `700 34px ${DISPLAY_FONT}`;
    ctx.fillText(layer.name, 56, bandY + 86);

    ctx.fillStyle = "rgba(255,255,255,0.82)";
    ctx.font = `500 20px ${BODY_FONT}`;
    ctx.fillText(
      layer.items.slice(0, 3).join(" · "),
      200,
      bandY + 82
    );
  };

  draw();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return {
    texture,
    redraw() {
      draw();
      texture.needsUpdate = true;
    },
    dispose() {
      texture.dispose();
    },
  };
}

export default function StackPhone({
  activeLayerId,
  onSelectLayer,
  wireframe = false,
}) {
  const rootRef = useRef(null);
  const layerRefs = useRef([]);
  const [hoveredId, setHoveredId] = useState(null);
  const { viewport, size } = useThree();

  const { layerGeo, outlineGeo, frontZ, bundles } = useMemo(() => {
    const spec = DEVICE_SPECS.phone;
    const w = spec.width - spec.inset * 2;
    const h = spec.height - spec.inset * 2;
    const r = Math.max(0.02, spec.corner - spec.inset);
    return {
      layerGeo: createScreenGeometry("phone"),
      outlineGeo: createRoundedOutlineGeometry(
        w + 0.012,
        h + 0.012,
        r + 0.006,
        0.004
      ),
      frontZ: getScreenFrontZ("phone"),
      bundles: stackLayers.map((layer, i) =>
        createStackLayerTexture(layer, i, stackLayers.length)
      ),
    };
  }, []);

  useEffect(() => {
    let active = true;
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (active) bundles.forEach((b) => b.redraw());
      });
    }
    return () => {
      active = false;
      layerGeo.dispose();
      outlineGeo.dispose();
      bundles.forEach((b) => b.dispose());
    };
  }, [layerGeo, outlineGeo, bundles]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const group = rootRef.current;
    if (!group) return;

    const slot = sceneState.stackSlotRect;
    if (slot && slot.width > 0 && slot.height > 0) {
      const cxPx = slot.left + slot.width / 2;
      const cyPx = slot.top + slot.height / 2;
      const slotWorldW = (slot.width / size.width) * viewport.width;
      const slotWorldH = (slot.height / size.height) * viewport.height;
      const nx = (cxPx / size.width - 0.5) * viewport.width;
      const ny = -(cyPx / size.height - 0.5) * viewport.height;
      const targetScale = Math.min(
        0.78,
        Math.max(0.4, Math.min(slotWorldW / 2.8, slotWorldH / 2.85))
      );
      easing.damp3(
        group.position,
        [nx + 0.56 * targetScale, ny + 0.04, -0.54 * targetScale],
        0.2,
        dt
      );
      easing.damp3(
        group.scale,
        [targetScale, targetScale, targetScale],
        0.2,
        dt
      );
    }

    const idleY = Math.sin(state.clock.elapsedTime * 0.7) * 0.035;
    easing.dampE(
      group.rotation,
      [0.2 + sceneState.pointerY * 0.08, -0.58 + idleY + sceneState.pointerX * 0.1, 0],
      0.25,
      dt
    );

    stackLayers.forEach((layer, idx) => {
      const ref = layerRefs.current[idx];
      if (!ref) return;
      const revIdx = stackLayers.length - 1 - idx;
      const active = layer.id === activeLayerId || layer.id === hoveredId;
      const targetZ = frontZ + revIdx * 0.21 + (active ? 0.16 : 0);
      easing.damp3(ref.position, [0, active ? 0.05 : 0, targetZ], 0.22, dt);
    });
  });

  return (
    <group ref={rootRef} position={[-1.5, 0, 0]} rotation={[0.2, -0.58, 0]}>
      <Device
        variant="phone"
        showScreen={false}
        bodyColor="#131838"
        wireframe={wireframe}
      />

      {stackLayers.map((layer, idx) => {
        const isHighlighted =
          layer.id === activeLayerId || layer.id === hoveredId;
        return (
          <group
            key={layer.id}
            ref={(el) => {
              layerRefs.current[idx] = el;
            }}
            position={[0, 0, frontZ + (stackLayers.length - 1 - idx) * 0.21]}
          >
            <mesh
              geometry={layerGeo}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredId(layer.id);
              }}
              onPointerOut={(e) => {
                e.stopPropagation();
                setHoveredId((prev) => (prev === layer.id ? null : prev));
              }}
              onClick={(e) => {
                e.stopPropagation();
                onSelectLayer?.(layer.id);
              }}
            >
              <meshBasicMaterial
                map={bundles[idx].texture}
                transparent
                alphaTest={0.01}
                toneMapped={false}
                depthWrite={false}
                wireframe={wireframe}
              />
            </mesh>
            {isHighlighted && (
              <lineLoop geometry={outlineGeo}>
                <lineBasicMaterial color="#FF3D7F" toneMapped={false} />
              </lineLoop>
            )}
          </group>
        );
      })}
    </group>
  );
}
