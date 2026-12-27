import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { easing } from "maath";
import Device from "./Device";
import {
  DEVICE_SPECS,
  createRoundedRingGeometry,
  createScreenGeometry,
  getScreenFrontZ,
} from "./geometry";
import { createHeroLayerTextures } from "./textures";
import { heroLayers, profile } from "../data/profile";
import { sceneState } from "../store/scene";

const BASE_ROT_X = 0.14;
const BASE_ROT_Y = -0.46;
const LAYER_GAP = 0.34;
const IDLE_AMP = (2.4 * Math.PI) / 180;
const CURSOR_AMP = (9 * Math.PI) / 180;

export default function ExplodedLayers({
  selectedLayerId,
  onSelectLayer,
  onLayerTap,
  onProgress,
}) {
  const rootRef = useRef(null);
  const layerRefs = useRef([]);
  const flashRef = useRef(null);
  const railGeoRef = useRef(null);
  const enterStartRef = useRef(null);
  const [hoveredId, setHoveredId] = useState(null);
  const { viewport, size } = useThree();

  const { layerGeo, highlightRingGeo, frontZ, texBundle, railGeo, cornerOffsets } =
    useMemo(() => {
      const spec = DEVICE_SPECS.phone;
      const w = spec.width - spec.inset * 2;
      const h = spec.height - spec.inset * 2;
      const r = Math.max(0.02, spec.corner - spec.inset);
      const cw = w * 0.44;
      const ch = h * 0.46;
      const offsets = [
        [-cw, ch],
        [cw, ch],
        [-cw, -ch],
        [cw, -ch],
      ];

      // 4 thin dashed-style laser guide rails connecting chassis corners to top layer
      const pts = [];
      for (const [cx, cy] of offsets) {
        pts.push(new THREE.Vector3(cx, cy, 0));
        pts.push(new THREE.Vector3(cx, cy, 1));
      }
      const lineG = new THREE.BufferGeometry().setFromPoints(pts);

      return {
        layerGeo: createScreenGeometry("phone"),
        highlightRingGeo: createRoundedRingGeometry(w, h, r, 0.014, 0.01),
        frontZ: getScreenFrontZ("phone"),
        texBundle: createHeroLayerTextures(null),
        railGeo: lineG,
        cornerOffsets: offsets,
      };
    }, []);

  railGeoRef.current = railGeo;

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
    img.src = profile.avatar || profile.portrait;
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
      highlightRingGeo.dispose();
      railGeo.dispose();
      texBundle.dispose();
    };
  }, [layerGeo, highlightRingGeo, railGeo, texBundle, onProgress]);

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

      const boundW = inAssemble ? 1.5 : 2.3;
      const boundH = inAssemble ? 2.45 : 2.85;
      const targetScale = Math.min(
        0.98,
        Math.max(0.45, Math.min(slotWorldW / boundW, slotWorldH / boundH))
      );

      const centerZ = -sceneState.explode * 0.58 * targetScale;
      const centerX = sceneState.explode * 0.3 * targetScale;

      easing.damp3(group.position, [nx + centerX, ny, centerZ], 0.16, dt);
      easing.damp3(
        group.scale,
        [targetScale, targetScale, targetScale],
        0.16,
        dt
      );
    }

    const tiltFactor = inAssemble ? Math.max(0, 1 - assembleT * 1.45) : 1;
    const idleY =
      Math.sin(state.clock.elapsedTime * 0.85) * IDLE_AMP * tiltFactor;
    const idleX =
      Math.cos(state.clock.elapsedTime * 0.65) * IDLE_AMP * 0.6 * tiltFactor;

    const baseRx = BASE_ROT_X * (1 - assembleT);
    const baseRy = BASE_ROT_Y * (1 - assembleT);

    // Subtle elastic pull back only when the phone enters Assemble (users can spin 360° in Hero!)
    if (inAssemble && !sceneState.draggingHero) {
      sceneState.dragRotationY *= 0.92;
      sceneState.dragRotationX *= 0.92;
    }

    const targetRotX =
      baseRx +
      idleX +
      sceneState.pointerY * CURSOR_AMP * tiltFactor +
      sceneState.dragRotationX * tiltFactor;
    const targetRotY =
      baseRy +
      idleY +
      sceneState.pointerX * CURSOR_AMP * tiltFactor +
      sceneState.dragRotationY;

    easing.dampE(group.rotation, [targetRotX, targetRotY, 0], 0.22, dt);

    const explode = sceneState.explode;
    const allowHighlight = !inAssemble || assembleT < 0.25;

    let maxZ = frontZ;
    heroLayers.forEach((layer, idx) => {
      const mesh = layerRefs.current[idx];
      if (!mesh) return;
      const start = idx * 0.08;
      const t = Math.max(0, Math.min(1, (elapsed - start) / 0.82));
      const eased = 1 - Math.pow(1 - t, 3);
      const entranceExtra = (1 - eased) * 1.5;
      const activeLift =
        allowHighlight && (hoveredId === layer.id || selectedLayerId === layer.id)
          ? 0.16 * explode
          : 0;

      const assembledZ = idx * 0.004;
      const targetZ =
        frontZ +
        assembledZ +
        idx * LAYER_GAP * explode +
        entranceExtra +
        activeLift;
      easing.damp3(mesh.position, [0, 0, targetZ], 0.18, dt);
      if (targetZ > maxZ) maxZ = targetZ;
    });

    // Update laser guide rails span from chassis to outermost layer
    if (railGeoRef.current) {
      const posAttr = railGeoRef.current.attributes.position;
      for (let i = 0; i < cornerOffsets.length; i += 1) {
        posAttr.setZ(i * 2, frontZ + 0.006);
        posAttr.setZ(i * 2 + 1, maxZ);
      }
      posAttr.needsUpdate = true;
    }

    // Hot-reload diagonal energy wave sweeping cleanly across the assembled phone screen
    if (flashRef.current) {
      const flash = sceneState.hotReloadFlash;
      if (flash > 0.01) {
        flashRef.current.visible = true;
        flashRef.current.position.y = -1.25 + flash * 2.5;
        flashRef.current.material.opacity = Math.sin(flash * Math.PI) * 0.8;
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
        screenColor="#0D1445"
        bodyColor="#1A224A"
        frameTint="#5C6AA8"
        showScreen={false}
      />

      {/* Architectural corner alignment guide rails when layers are exploded */}
      <lineSegments geometry={railGeo}>
        <lineBasicMaterial
          color="#00E5FF"
          transparent
          opacity={0.28 * Math.max(0, sceneState.explode)}
          toneMapped={false}
        />
      </lineSegments>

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
              />
            </mesh>

            {/* Crisp luminous rounded highlight bezel around active layer */}
            {isHighlighted && (
              <mesh geometry={highlightRingGeo} position={[0, 0, 0.004]}>
                <meshBasicMaterial
                  color={layer.id === "button" ? "#00E5FF" : "#FF3D7F"}
                  transparent
                  opacity={0.95}
                  toneMapped={false}
                />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Hot-reload luminous sweep band */}
      <mesh ref={flashRef} visible={false} position={[0, 0, frontZ + 0.045]}>
        <planeGeometry args={[0.98, 0.36]} />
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
