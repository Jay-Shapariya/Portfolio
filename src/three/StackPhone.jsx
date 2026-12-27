import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { easing } from "maath";
import {
  createExtrudedRoundedPlate,
  createPlanarRectGeometry,
  createRoundedRingGeometry,
} from "./geometry";
import { stackLayers } from "../data/skills";
import { sceneState } from "../store/scene";

const DISPLAY_FONT =
  '"Bricolage Grotesque Variable", "Bricolage Grotesque", system-ui, sans-serif';
const BODY_FONT =
  '"Instrument Sans Variable", "Instrument Sans", system-ui, sans-serif';

const PLATE_W = 2.1;
const PLATE_H = 0.9;
const PLATE_D = 0.056;
const PLATE_R = 0.13;
const STACK_SPACING = 0.44;

function createPlateLabelTexture(layer) {
  const w = 1024;
  const h = 440;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");

  const draw = (isActive = false) => {
    ctx.clearRect(0, 0, w, h);

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, isActive ? layer.accent : "#10193F");
    grad.addColorStop(0.65, isActive ? "#15235E" : "#0C1030");
    grad.addColorStop(1, "#080C24");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Crisp non-overlapping left header row: L6 · UI
    ctx.fillStyle = isActive ? "rgba(255,255,255,0.9)" : layer.accent;
    ctx.font = `700 48px ${DISPLAY_FONT}`;
    ctx.fillText(layer.layerTag, 56, 126);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = `700 76px ${DISPLAY_FONT}`;
    ctx.fillText(layer.shortName, 178, 130);

    // Full layer name cleanly below with generous vertical gap
    ctx.fillStyle = "rgba(255,255,255,0.78)";
    ctx.font = `500 32px ${BODY_FONT}`;
    ctx.fillText(layer.name, 56, 206);

    // Preview tech chips cleanly on bottom band
    let px = 56;
    const py = 276;
    ctx.font = `600 28px ${BODY_FONT}`;
    for (const item of layer.items.slice(0, 4)) {
      const tw = ctx.measureText(item.name).width + 52;
      if (px + tw > w - 44) break;
      ctx.fillStyle = isActive
        ? "rgba(255,255,255,0.22)"
        : "rgba(255,255,255,0.1)";
      ctx.beginPath();
      ctx.roundRect(px, py, tw, 64, 18);
      ctx.fill();
      ctx.strokeStyle = isActive ? "rgba(255,255,255,0.55)" : layer.accent;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = "#FFFFFF";
      ctx.fillText(item.name, px + 26, py + 42);
      px += tw + 18;
    }
  };

  draw(false);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return {
    texture,
    redraw(isActive) {
      draw(isActive);
      texture.needsUpdate = true;
    },
    dispose() {
      texture.dispose();
    },
  };
}

export default function StackPhone({ activeLayerId, onSelectLayer }) {
  const rootRef = useRef(null);
  const plateRefs = useRef([]);
  const [hoveredId, setHoveredId] = useState(null);
  const { viewport, size } = useThree();

  const { plateGeo, faceGeo, ringGeo, bundles } = useMemo(() => {
    return {
      plateGeo: createExtrudedRoundedPlate(
        PLATE_W,
        PLATE_H,
        PLATE_R,
        PLATE_D,
        0.012
      ),
      faceGeo: createPlanarRectGeometry(
        PLATE_W - 0.08,
        PLATE_H - 0.08,
        PLATE_R - 0.03
      ),
      ringGeo: createRoundedRingGeometry(
        PLATE_W - 0.01,
        PLATE_H - 0.01,
        PLATE_R,
        0.018,
        0.016
      ),
      bundles: stackLayers.map((layer) => createPlateLabelTexture(layer)),
    };
  }, []);

  useEffect(() => {
    stackLayers.forEach((layer, i) => {
      bundles[i].redraw(layer.id === activeLayerId || layer.id === hoveredId);
    });
  }, [activeLayerId, hoveredId, bundles]);

  useEffect(() => {
    let active = true;
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (active) {
          stackLayers.forEach((layer, i) => {
            bundles[i].redraw(
              layer.id === activeLayerId || layer.id === hoveredId
            );
          });
        }
      });
    }
    return () => {
      active = false;
      plateGeo.dispose();
      faceGeo.dispose();
      ringGeo.dispose();
      bundles.forEach((b) => b.dispose());
    };
  }, [plateGeo, faceGeo, ringGeo, bundles, activeLayerId, hoveredId]);

  useEffect(() => {
    document.body.style.cursor = hoveredId ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hoveredId]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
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
        0.66,
        Math.max(0.36, Math.min(slotWorldW / 3.1, slotWorldH / 4.2))
      );
      const yOffset = size.width >= 1024 ? -0.14 : 0;
      easing.damp3(group.position, [nx, ny + yOffset, 0], 0.18, dt);
      easing.damp3(
        group.scale,
        [targetScale, targetScale, targetScale],
        0.18,
        dt
      );
    }

    const idleY = Math.sin(t * 0.5) * 0.04;
    easing.dampE(
      group.rotation,
      [
        0.16 + sceneState.pointerY * 0.05 + sceneState.stackDragX,
        -0.28 + idleY + sceneState.pointerX * 0.1 + sceneState.stackDragY,
        0,
      ],
      0.22,
      dt
    );

    const activeIdx = Math.max(
      0,
      stackLayers.findIndex((l) => l.id === activeLayerId)
    );
    const centerOffset = ((stackLayers.length - 1) * STACK_SPACING) / 2;

    stackLayers.forEach((layer, idx) => {
      const ref = plateRefs.current[idx];
      if (!ref) return;
      const isSelected = layer.id === activeLayerId;
      const isHovered = layer.id === hoveredId;

      const baseY = centerOffset - idx * STACK_SPACING;
      const partShift = idx < activeIdx ? 0.2 : idx > activeIdx ? -0.2 : 0;
      const popZ = isSelected ? 0.48 : isHovered ? 0.22 : 0;
      const scaleTarget = isSelected ? 1.06 : isHovered ? 1.02 : 0.94;

      easing.damp3(ref.position, [0, baseY + partShift, popZ], 0.2, dt);
      easing.damp3(
        ref.scale,
        [scaleTarget, scaleTarget, scaleTarget],
        0.2,
        dt
      );
      easing.dampE(
        ref.rotation,
        [isSelected ? -0.22 : -0.78, 0, 0],
        0.22,
        dt
      );
    });
  });

  return (
    <group ref={rootRef} position={[-1.4, 0, 0]}>
      {stackLayers.map((layer, idx) => {
        const isActive = layer.id === activeLayerId;
        const isHovered = layer.id === hoveredId;
        const y0 =
          ((stackLayers.length - 1) * STACK_SPACING) / 2 - idx * STACK_SPACING;

        return (
          <group
            key={layer.id}
            ref={(el) => {
              plateRefs.current[idx] = el;
            }}
            position={[0, y0, 0]}
            rotation={[-0.78, 0, 0]}
          >
            <mesh
              geometry={plateGeo}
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
              <meshPhysicalMaterial
                color={isActive ? layer.accent : "#18224A"}
                metalness={0.35}
                roughness={0.2}
                transparent
                opacity={isActive ? 0.9 : isHovered ? 0.8 : 0.66}
                clearcoat={0.9}
                clearcoatRoughness={0.1}
                emissive={layer.accent}
                emissiveIntensity={isActive ? 0.3 : isHovered ? 0.16 : 0.04}
              />
            </mesh>

            <mesh geometry={ringGeo} position={[0, 0, PLATE_D / 2 + 0.008]}>
              <meshBasicMaterial
                color={isActive ? "#FFFFFF" : layer.accent}
                transparent
                opacity={isActive ? 0.95 : isHovered ? 0.78 : 0.48}
                toneMapped={false}
              />
            </mesh>

            <mesh geometry={faceGeo} position={[0, 0, PLATE_D / 2 + 0.015]}>
              <meshBasicMaterial map={bundles[idx].texture} toneMapped={false} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
