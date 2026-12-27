import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { easing } from "maath";
import Device from "./Device";
import {
  DEVICE_SPECS,
  createRoundedOutlineGeometry,
  createScreenGeometry,
  getScreenFrontZ,
} from "./geometry";
import { createHeroLayerTextures } from "./textures";
import { heroLayers, profile } from "../data/profile";
import { sceneState } from "../store/scene";

const BASE_ROT_X = 0.15;
const BASE_ROT_Y = -0.5;
const LAYER_GAP = 0.35;
const IDLE_AMP = (2 * Math.PI) / 180; // ±2°
const CURSOR_AMP = (8 * Math.PI) / 180; // ±8°

export default function ExplodedLayers({
  selectedLayerId,
  onSelectLayer,
  onLayerTap,
  onProgress,
  wireframe = false,
}) {
  const rootRef = useRef(null);
  const layerRefs = useRef([]);
  const flashRef = useRef(null);
  const enterStartRef = useRef(null);
  const [hoveredId, setHoveredId] = useState(null);
  const { viewport, size } = useThree();

  const { layerGeo, outlineGeo, frontZ, texBundle } = useMemo(() => {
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
      texBundle: createHeroLayerTextures(null),
    };
  }, []);

  useEffect(() => {
    let active = true;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (active) {
        texBundle.redraw(img);
        onProgress?.(90);
      }
    };
    img.src = profile.portrait;
    onProgress?.(55);

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (active) {
          texBundle.redraw(img.complete ? img : null);
          onProgress?.(100);
        }
      });
    } else {
      onProgress?.(100);
    }

    return () => {
      active = false;
      layerGeo.dispose();
      outlineGeo.dispose();
      texBundle.dispose();
    };
  }, [layerGeo, outlineGeo, texBundle, onProgress]);

  useEffect(() => {
    document.body.style.cursor =
      hoveredId && sceneState.section === "hero" ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hoveredId]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const group = rootRef.current;
    if (!group) return;

    if (enterStartRef.current === null) {
      enterStartRef.current = state.clock.elapsedTime;
    }
    const elapsed = state.clock.elapsedTime - enterStartRef.current;
    const inAssemble = sceneState.section === "assemble";
    const assembleT = inAssemble ? sceneState.assembleProgress : 0;

    // Select active DOM anchor slot (Hero right column vs Assemble left column).
    const slot = inAssemble
      ? sceneState.assembleSlotRect
      : sceneState.heroSlotRect;

    if (slot && slot.width > 0 && slot.height > 0) {
      const cxPx = slot.left + slot.width / 2;
      const cyPx = slot.top + slot.height / 2;
      const slotWorldW = (slot.width / size.width) * viewport.width;
      const slotWorldH = (slot.height / size.height) * viewport.height;
      const nx = (cxPx / size.width - 0.5) * viewport.width;
      const ny = -(cyPx / size.height - 0.5) * viewport.height;

      const boundW = inAssemble ? 1.55 : 2.35;
      const boundH = inAssemble ? 2.55 : 2.95;
      const targetScale = Math.min(
        0.92,
        Math.max(0.42, Math.min(slotWorldW / boundW, slotWorldH / boundH))
      );

      // Compensate for exploded forward Z (+1.4 * explode) and y-rotation (-0.5 rad) so fan stays centered.
      const centerZ = -sceneState.explode * 0.65 * targetScale;
      const centerX = sceneState.explode * 0.34 * targetScale;

      easing.damp3(group.position, [nx + centerX, ny, centerZ], 0.18, dt);
      easing.damp3(
        group.scale,
        [targetScale, targetScale, targetScale],
        0.18,
        dt
      );
    }

    // Idle ±2° tilt + cursor follow ±8° (dialed back as phone clicks straight in Assemble).
    const tiltFactor = inAssemble ? Math.max(0, 1 - assembleT * 1.4) : 1;
    const idleY = Math.sin(state.clock.elapsedTime * 0.85) * IDLE_AMP * tiltFactor;
    const idleX =
      Math.cos(state.clock.elapsedTime * 0.65) * IDLE_AMP * 0.6 * tiltFactor;

    const baseRx = BASE_ROT_X * (1 - assembleT);
    const baseRy = BASE_ROT_Y * (1 - assembleT);

    const targetRotX =
      baseRx +
      idleX +
      sceneState.pointerY * CURSOR_AMP * tiltFactor +
      sceneState.dragRotationX * tiltFactor;
    const targetRotY =
      baseRy +
      idleY +
      sceneState.pointerX * CURSOR_AMP * tiltFactor +
      sceneState.dragRotationY * tiltFactor;

    easing.dampE(group.rotation, [targetRotX, targetRotY, 0], 0.25, dt);

    // Explode collapses smoothly from 1 -> 0 during Assemble.
    const explode = sceneState.explode;
    const allowHighlight = !inAssemble || assembleT < 0.25;

    heroLayers.forEach((layer, idx) => {
      const mesh = layerRefs.current[idx];
      if (!mesh) return;
      const start = idx * 0.09;
      const t = Math.max(0, Math.min(1, (elapsed - start) / 0.85));
      const eased = 1 - Math.pow(1 - t, 3);
      const entranceExtra = (1 - eased) * 1.45;
      const activeLift =
        allowHighlight && (hoveredId === layer.id || selectedLayerId === layer.id)
          ? 0.14 * explode
          : 0;

      // Tiny z-separation (0.004) keeps assembled layers cleanly ordered without z-fighting.
      const assembledZ = idx * 0.004;
      const targetZ =
        frontZ +
        assembledZ +
        idx * LAYER_GAP * explode +
        entranceExtra +
        activeLift;
      easing.damp3(mesh.position, [0, 0, targetZ], 0.2, dt);
    });

    // Hot-reload sweep flash across the assembled screen.
    if (flashRef.current) {
      const flash = sceneState.hotReloadFlash;
      if (flash > 0.01) {
        flashRef.current.visible = true;
        flashRef.current.position.y = -1.1 + flash * 2.2;
        flashRef.current.material.opacity = Math.sin(flash * Math.PI) * 0.72;
      } else {
        flashRef.current.visible = false;
      }
    }
  });

  return (
    <group
      ref={rootRef}
      position={[1.2, 0, 0]}
      rotation={[BASE_ROT_X, BASE_ROT_Y, 0]}
    >
      <Device
        variant="phone"
        screenTexture={null}
        screenColor="#1623B8"
        wireframe={wireframe}
        showScreen={false}
      />

      {heroLayers.map((layer, idx) => {
        const isHighlighted =
          sceneState.section === "hero" &&
          (hoveredId === layer.id || selectedLayerId === layer.id);
        return (
          <group
            key={layer.id}
            ref={(el) => {
              layerRefs.current[idx] = el;
            }}
            position={[0, 0, frontZ + idx * LAYER_GAP]}
          >
            <mesh
              geometry={layerGeo}
              onPointerOver={(e) => {
                if (sceneState.section !== "hero") return;
                e.stopPropagation();
                setHoveredId(layer.id);
                onSelectLayer?.(layer.id);
              }}
              onPointerOut={(e) => {
                e.stopPropagation();
                setHoveredId((prev) => (prev === layer.id ? null : prev));
              }}
              onClick={(e) => {
                if (sceneState.section !== "hero") return;
                e.stopPropagation();
                onLayerTap?.(layer.id);
              }}
            >
              <meshBasicMaterial
                map={texBundle.textures[layer.id]}
                transparent={layer.id !== "background"}
                alphaTest={layer.id === "background" ? 0 : 0.01}
                toneMapped={false}
                depthWrite={layer.id === "background"}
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

      {/* Hot-reload flash sweep bar */}
      <mesh
        ref={flashRef}
        visible={false}
        position={[0, 0, frontZ + 0.04]}
      >
        <planeGeometry args={[0.96, 0.32]} />
        <meshBasicMaterial
          color="#3DDC84"
          transparent
          opacity={0}
          toneMapped={false}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
