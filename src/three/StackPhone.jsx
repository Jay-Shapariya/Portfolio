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
const MONO_FONT =
  '"JetBrains Mono Variable", "JetBrains Mono", ui-monospace, monospace';

const PLATE_W = 2.15;
const PLATE_H = 0.94;
const PLATE_D = 0.056;
const PLATE_R = 0.14;
const STACK_SPACING = 0.46;

function createPlateLabelTexture(layer) {
  const w = 1024;
  const h = 580;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");

  const draw = (isActive = false) => {
    ctx.clearRect(0, 0, w, h);

    // Rich translucent dark glass base gradient tinted with layer accent
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, isActive ? layer.accent : "#0F1738");
    grad.addColorStop(0.55, isActive ? "#131F54" : "#0A102B");
    grad.addColorStop(1, "#070B1E");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle internal circuit grid lines
    ctx.strokeStyle = isActive
      ? "rgba(255,255,255,0.14)"
      : "rgba(255,255,255,0.055)";
    ctx.lineWidth = 2;
    for (let x = 96; x < w; x += 96) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 96; y < h; y += 96) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Accent top stripe
    ctx.fillStyle = layer.accent;
    ctx.fillRect(54, 48, 128, 12);

    // Layer title & tag placed prominently across middle-front band so all 6 slabs read clearly even stacked
    ctx.fillStyle = isActive ? "#FFFFFF" : layer.accent;
    ctx.font = `700 44px ${MONO_FONT}`;
    ctx.fillText(layer.layerTag, 58, 168);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = `700 84px ${DISPLAY_FONT}`;
    ctx.fillText(layer.shortName, 152, 178);

    // Item count badge right
    const badge = `${layer.items.length} TECH`;
    ctx.fillStyle = "rgba(255,255,255,0.14)";
    ctx.beginPath();
    ctx.roundRect(w - 246, 118, 188, 66, 33);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `700 26px ${MONO_FONT}`;
    ctx.textAlign = "center";
    ctx.fillText(badge, w - 152, 160);
    ctx.textAlign = "start";

    // Subtitle
    ctx.fillStyle = "rgba(255,255,255,0.82)";
    ctx.font = `500 34px ${BODY_FONT}`;
    ctx.fillText(layer.name, 58, 256);

    // First 4 tech pill previews on the bottom/front band
    let px = 58;
    const py = 330;
    const previewItems = layer.items.slice(0, 4);
    ctx.font = `600 29px ${BODY_FONT}`;
    for (const item of previewItems) {
      const label = item.name;
      const tw = ctx.measureText(label).width + 54;
      if (px + tw > w - 42) break;
      ctx.fillStyle = isActive
        ? "rgba(255,255,255,0.22)"
        : "rgba(255,255,255,0.1)";
      ctx.beginPath();
      ctx.roundRect(px, py, tw, 66, 18);
      ctx.fill();
      ctx.strokeStyle = isActive ? "rgba(255,255,255,0.55)" : layer.accent;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = "#FFFFFF";
      ctx.fillText(label, px + 27, py + 43);
      px += tw + 18;
    }
  };

  draw(false);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return {
    texture,
    draw,
    redraw(isActive) {
      draw(isActive);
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
}) {
  const rootRef = useRef(null);
  const plateRefs = useRef([]);
  const pulseARef = useRef(null);
  const pulseBRef = useRef(null);
  const orbitRef = useRef(null);
  const [hoveredId, setHoveredId] = useState(null);
  const { viewport, size } = useThree();

  const { plateGeo, faceGeo, ringGeo, bundles } = useMemo(() => {
    return {
      plateGeo: createExtrudedRoundedPlate(PLATE_W, PLATE_H, PLATE_R, PLATE_D, 0.012),
      faceGeo: createPlanarRectGeometry(PLATE_W - 0.08, PLATE_H - 0.08, PLATE_R - 0.03),
      ringGeo: createRoundedRingGeometry(PLATE_W - 0.01, PLATE_H - 0.01, PLATE_R, 0.018, 0.016),
      bundles: stackLayers.map((layer) => createPlateLabelTexture(layer)),
    };
  }, []);

  // Re-paint crisp active/inactive texture states when active or hovered changes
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
            bundles[i].redraw(layer.id === activeLayerId || layer.id === hoveredId);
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
        0.92,
        Math.max(0.4, Math.min(slotWorldW / 3.15, slotWorldH / 3.4))
      );
      easing.damp3(group.position, [nx, ny, 0], 0.18, dt);
      easing.damp3(
        group.scale,
        [targetScale, targetScale, targetScale],
        0.18,
        dt
      );
    }

    const idleY = Math.sin(t * 0.55) * 0.05;
    const idleX = Math.cos(t * 0.45) * 0.02;
    easing.dampE(
      group.rotation,
      [
        0.16 + idleX + sceneState.pointerY * 0.06 + sceneState.stackDragX,
        -0.32 + idleY + sceneState.pointerX * 0.12 + sceneState.stackDragY,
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

      // Top layer (idx=0) sits highest; neighbors gracefully part with clear breathing room around the active slab
      const baseY = centerOffset - idx * STACK_SPACING;
      const partShift =
        idx < activeIdx ? 0.24 : idx > activeIdx ? -0.24 : 0;
      const popZ = isSelected ? 0.62 : isHovered ? 0.28 : 0;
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
        [isSelected ? -0.28 : -0.78, 0, 0],
        0.22,
        dt
      );
    });

    // Traveling data packets along central vertical spine
    if (pulseARef.current) {
      const u = (t * 0.42) % 1;
      pulseARef.current.position.y = -centerOffset + u * centerOffset * 2;
    }
    if (pulseBRef.current) {
      const u = (t * 0.42 + 0.5) % 1;
      pulseBRef.current.position.y = centerOffset - u * centerOffset * 2;
    }

    if (orbitRef.current) {
      orbitRef.current.rotation.y = t * 0.32;
    }
  });

  const activeLayer =
    stackLayers.find((l) => l.id === activeLayerId) || stackLayers[0];
  const spineHeight = (stackLayers.length - 1) * STACK_SPACING + 0.5;

  return (
    <group ref={rootRef} position={[-1.4, 0, 0]}>
      {/* Central vertical glowing energy spine */}
      <mesh position={[0, 0, -0.25]}>
        <cylinderGeometry args={[0.014, 0.014, spineHeight, 12]} />
        <meshBasicMaterial
          color={activeLayer.accent}
          transparent
          opacity={0.55}
          toneMapped={false}
        />
      </mesh>
      <mesh ref={pulseARef} position={[0, 0, -0.25]}>
        <sphereGeometry args={[0.055, 16, 16]} />
        <meshBasicMaterial color="#00E5FF" toneMapped={false} />
      </mesh>
      <mesh ref={pulseBRef} position={[0, 0, -0.25]}>
        <sphereGeometry args={[0.048, 16, 16]} />
        <meshBasicMaterial color="#FF3D7F" toneMapped={false} />
      </mesh>

      {/* Orbiting ecosystem satellites */}
      <group ref={orbitRef} position={[0, 0, -0.05]}>
        {stackLayers.map((layer, i) => {
          const angle = (i / stackLayers.length) * Math.PI * 2;
          const rad = 1.62;
          const y = Math.sin(angle * 2) * 0.48;
          return (
            <mesh
              key={`sat-${layer.id}`}
              position={[Math.cos(angle) * rad, y, Math.sin(angle) * rad * 0.72]}
            >
              <sphereGeometry args={[0.052, 16, 16]} />
              <meshBasicMaterial color={layer.accent} toneMapped={false} />
            </mesh>
          );
        })}
      </group>

      {/* 6 thick isometric glass architecture plates */}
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
            {/* Beveled glass slab chassis */}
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
                opacity={isActive ? 0.88 : isHovered ? 0.78 : 0.62}
                clearcoat={0.9}
                clearcoatRoughness={0.1}
                emissive={layer.accent}
                emissiveIntensity={isActive ? 0.35 : isHovered ? 0.18 : 0.04}
              />
            </mesh>

            {/* Luminous outer edge rail */}
            <mesh geometry={ringGeo} position={[0, 0, PLATE_D / 2 + 0.008]}>
              <meshBasicMaterial
                color={isActive ? "#FFFFFF" : layer.accent}
                transparent
                opacity={isActive ? 0.95 : isHovered ? 0.75 : 0.42}
                toneMapped={false}
              />
            </mesh>

            {/* High-resolution legible face plate */}
            <mesh geometry={faceGeo} position={[0, 0, PLATE_D / 2 + 0.015]}>
              <meshBasicMaterial
                map={bundles[idx].texture}
                toneMapped={false}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
