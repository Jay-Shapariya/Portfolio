import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { easing } from "maath";
import Device from "./Device";
import {
  DEVICE_SPECS,
  createExtrudedRoundedPlate,
  createPlanarRectGeometry,
  createRoundedRingGeometry,
  createScreenGeometry,
  getScreenFrontZ,
} from "./geometry";
import { createHeroLayerTextures } from "./textures";
import { heroLayers, profile } from "../data/profile";
import { sceneState } from "../store/scene";

const TEARDOWN_GAP = 0.58;
const SLAB_SCREENS = [
  {
    id: "eatbinary-go",
    src: "/screens/eatbinary-go/01.webp",
    deskPos: [-2.08, 0.54, -0.45],
    deskRot: [0.06, 0.28, -0.07],
    mobPos: [-0.56, 0.72, -0.35],
    mobRot: [0.04, 0.24, -0.08],
    depth: 0.45,
    scale: 0.44,
    mobScale: 0.26,
    delay: 0.35,
  },
  {
    id: "suraksha-setu",
    src: "/screens/suraksha-setu/01.webp",
    deskPos: [-1.42, -0.44, 0.56],
    deskRot: [-0.05, 0.32, 0.05],
    mobPos: [0.58, 0.74, -0.22],
    mobRot: [0.04, -0.26, 0.08],
    depth: 1.0,
    scale: 0.46,
    mobScale: 0.27,
    delay: 0.5,
  },
  {
    id: "smart-card",
    src: "/screens/smart-card/01.webp",
    deskPos: [1.76, 0.74, 0.38],
    deskRot: [0.05, -0.3, 0.06],
    mobPos: [0.52, -0.02, 0.22],
    mobRot: [-0.04, -0.2, 0.05],
    depth: 0.9,
    scale: 0.44,
    mobScale: 0.25,
    delay: 0.64,
  },
  {
    id: "opsbinary",
    src: "/screens/opsbinary/01.webp",
    deskPos: [2.62, -0.22, -0.78],
    deskRot: [-0.03, -0.24, -0.05],
    mobPos: [-0.55, -0.06, -0.25],
    mobRot: [-0.03, 0.22, 0.04],
    depth: 0.38,
    scale: 0.42,
    mobScale: 0.24,
    delay: 0.78,
  },
  {
    id: "eat-at-home",
    src: "/screens/eat-at-home/01.webp",
    deskPos: [1.38, -0.52, 0.16],
    deskRot: [-0.06, -0.28, 0.04],
    mobPos: [0, 0, -1],
    mobRot: [0, 0, 0],
    depth: 0.72,
    scale: 0.4,
    mobScale: 0.24,
    delay: 0.92,
  },
];

const SLAB_W = 0.92;
const SLAB_H = 1.98;
const SLAB_FACE_W = 0.87;
const SLAB_FACE_H = SLAB_FACE_W * (2360 / 1080); // Exact 1080×2360 ratio (zero stretch)
const SLAB_R = 0.11;
const SLAB_D = 0.026;

function paintComposite(canvas, texBundle, avatarImg) {
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  texBundle.redraw(avatarImg);
  heroLayers.forEach((l) => {
    const src = texBundle.textures[l.id].image;
    if (src) ctx.drawImage(src, 0, 0);
  });
}

export default function ExplodedLayers({
  maxSlabs = 5,
  selectedLayerId,
  onSelectLayer,
  teardown = false,
  onToggleTeardown,
  onProgress,
}) {
  const rootRef = useRef(null);
  const layerRefs = useRef([]);
  const slabRefs = useRef([]);
  const screenMeshRef = useRef(null);
  const screenMatRef = useRef(null);
  const flashRef = useRef(null);
  const enterStartRef = useRef(null);
  const pointerDownRef = useRef({ x: 0, y: 0 });
  const tempVec = useMemo(() => new THREE.Vector3(), []);

  const [hoveredId, setHoveredId] = useState(null);
  const [slabTextures, setSlabTextures] = useState([]);
  const { viewport, size, camera, gl } = useThree();

  const isTouch = useMemo(
    () =>
      typeof window !== "undefined" &&
      (window.matchMedia("(pointer: coarse)").matches ||
        window.innerWidth < 768),
    []
  );
  const activeSlabs = useMemo(
    () => SLAB_SCREENS.slice(0, Math.max(0, Math.min(maxSlabs, isTouch ? 3 : 5))),
    [isTouch, maxSlabs]
  );

  // Create BOTH layer textures AND the single assembled composite CanvasTexture synchronously so `map` is ALWAYS non-null on frame 0!
  const {
    layerGeo,
    highlightRingGeo,
    slabGeo,
    slabFaceGeo,
    frontZ,
    texBundle,
    compositeCanvas,
    compositeTex,
  } = useMemo(() => {
    const spec = DEVICE_SPECS.phone;
    const w = spec.width - spec.inset * 2;
    const h = spec.height - spec.inset * 2;
    const r = Math.max(0.02, spec.corner - spec.inset);
    const bundle = createHeroLayerTextures(null);
    const compC = document.createElement("canvas");
    compC.width = 640;
    compC.height = 1344;
    paintComposite(compC, bundle, null);
    const compT = new THREE.CanvasTexture(compC);
    compT.colorSpace = THREE.SRGBColorSpace;
    compT.anisotropy = 8;
    compT.needsUpdate = true;
    return {
      layerGeo: createScreenGeometry("phone"),
      highlightRingGeo: createRoundedRingGeometry(w, h, r, 0.015, 0.012),
      slabGeo: createExtrudedRoundedPlate(SLAB_W, SLAB_H, SLAB_R, SLAB_D, 0.008),
      slabFaceGeo: createPlanarRectGeometry(
        SLAB_FACE_W,
        SLAB_FACE_H,
        SLAB_R - 0.02
      ),
      frontZ: getScreenFrontZ("phone"),
      texBundle: bundle,
      compositeCanvas: compC,
      compositeTex: compT,
    };
  }, []);

  useEffect(() => {
    let active = true;
    const loader = new THREE.TextureLoader();
    const loaded = [];
    let count = 0;

    const maxAniso = gl?.capabilities?.getMaxAnisotropy?.() || 8;
    SLAB_SCREENS.forEach((s, idx) => {
      loader.load(
        s.src,
        (tex) => {
          if (!active) {
            tex.dispose();
            return;
          }
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.generateMipmaps = true;
          tex.minFilter = THREE.LinearMipmapLinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.anisotropy = maxAniso;
          tex.repeat.set(1, 1);
          tex.offset.set(0, 0);
          tex.needsUpdate = true;
          loaded[idx] = tex;
          count += 1;
          onProgress?.(40 + Math.round((count / SLAB_SCREENS.length) * 40));
          if (count === SLAB_SCREENS.length) {
            setSlabTextures([...loaded]);
          }
        },
        undefined,
        () => {
          count += 1;
        }
      );
    });

    const img = new Image();
    img.onload = () => {
      if (!active) return;
      paintComposite(compositeCanvas, texBundle, img);
      compositeTex.needsUpdate = true;
      onProgress?.(95);
    };
    img.src = profile.avatar || profile.portrait;

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!active) return;
        paintComposite(compositeCanvas, texBundle, img.complete ? img : null);
        compositeTex.needsUpdate = true;
        onProgress?.(100);
      });
    }

    return () => {
      active = false;
      layerGeo.dispose();
      highlightRingGeo.dispose();
      slabGeo.dispose();
      slabFaceGeo.dispose();
      texBundle.dispose();
      compositeTex.dispose();
      loaded.forEach((t) => t?.dispose());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    document.body.style.cursor =
      hoveredId && teardown ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hoveredId, teardown]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const tClock = state.clock.elapsedTime;
    const group = rootRef.current;
    if (!group) return;

    if (enterStartRef.current === null) {
      enterStartRef.current = tClock;
    }
    const elapsed = tClock - enterStartRef.current;
    const entranceT = sceneState.heroEntered
      ? 1
      : Math.min(1, elapsed / 1.6);
    if (entranceT >= 1 && !sceneState.heroEntered) {
      sceneState.heroEntered = true;
    }
    const easeOut = 1 - Math.pow(1 - entranceT, 3);

    const isMobile = size.width < 768;
    const inAssemble = sceneState.section === "assemble";
    const teardownOn = sceneState.teardown && !inAssemble;
    const heroScrollT = Math.max(0, Math.min(1, sceneState.heroScrollT));

    // Phone scale: >= 75% of viewport height on desktop!
    const phoneHeightWorld = 2.1;
    const heroScaleDesktop = (viewport.height * 0.75) / phoneHeightWorld;
    const heroScaleMobile = (viewport.height * 0.44) / phoneHeightWorld;

    let targetX = 0;
    let targetY = isMobile ? viewport.height * 0.16 : 0.07;
    let targetZ = 0;
    let targetScale = isMobile ? heroScaleMobile : heroScaleDesktop;

    if (teardownOn) {
      targetScale = isMobile
        ? (viewport.height * 0.34) / phoneHeightWorld
        : (viewport.height * 0.54) / phoneHeightWorld;
      targetX = isMobile ? -0.32 : -1.05;
      targetY = isMobile ? viewport.height * 0.18 : 0.08;
      targetZ = -1.05;
    } else if (inAssemble || heroScrollT > 0.02) {
      const slot = sceneState.assembleSlotRect;
      const moveT = inAssemble
        ? Math.min(1, 0.35 + sceneState.assembleProgress * 0.65)
        : Math.max(0, (heroScrollT - 0.5) / 0.5);
      if (slot && slot.width > 0 && slot.height > 0 && moveT > 0) {
        const cxPx = slot.left + slot.width / 2;
        const cyPx = slot.top + slot.height / 2;
        const slotW = (slot.width / size.width) * viewport.width;
        const slotH = (slot.height / size.height) * viewport.height;
        const ax = (cxPx / size.width - 0.5) * viewport.width;
        const ay = -(cyPx / size.height - 0.5) * viewport.height;
        const aScale = Math.min(
          (viewport.height * 0.66) / phoneHeightWorld,
          Math.min(slotW / 1.15, slotH / 2.2)
        );
        targetX = THREE.MathUtils.lerp(targetX, ax, moveT);
        targetY = THREE.MathUtils.lerp(targetY, ay, moveT);
        targetScale = THREE.MathUtils.lerp(targetScale, aScale, moveT);
      }
    }

    // Entrance rise and turn from 180° (PI) -> -5° (-0.09 rad)
    const riseY = inAssemble ? 0 : (1 - easeOut) * -1.85;
    const enterRotY = inAssemble ? 0 : (1 - easeOut) * (Math.PI + 0.09);

    easing.damp3(
      group.position,
      [targetX, targetY + riseY, targetZ],
      teardownOn ? 0.15 : 0.16,
      dt
    );
    easing.damp3(
      group.scale,
      [targetScale, targetScale, targetScale],
      0.16,
      dt
    );

    // When resting, keep phone facing viewer within 7° (rotY <= 0.12, rotX <= 0.05).
    const baseRx = teardownOn ? 0.1 : inAssemble ? 0.025 : 0.03;
    const baseRy = teardownOn
      ? 0.61 // ~35° camera swing showing real layer depth during interactive teardown
      : inAssemble
        ? 0.08
        : -0.09 + enterRotY;

    const pointerScale = teardownOn ? 0.04 : 0.025;
    const idleY =
      teardownOn || entranceT < 1 ? 0 : Math.sin(tClock * 0.65) * 0.015;

    easing.dampE(
      group.rotation,
      [
        baseRx +
          sceneState.pointerY * pointerScale * 0.5 +
          sceneState.dragRotationX * (teardownOn ? 0.25 : 1),
        baseRy +
          idleY +
          sceneState.pointerX * pointerScale +
          sceneState.dragRotationY * (teardownOn ? 0.25 : 1),
        0,
      ],
      0.2,
      dt
    );

    const targetExplode = teardownOn ? 1 : 0;
    sceneState.explode = THREE.MathUtils.damp(
      sceneState.explode,
      targetExplode,
      8,
      dt
    );
    const explode = sceneState.explode;

    if (screenMeshRef.current) {
      screenMeshRef.current.visible = !teardownOn && explode < 0.04;
    }

    // All 5 layers expand cleanly IN FRONT of the chassis (Scaffold starts at frontZ + 0.28!)
    heroLayers.forEach((layer, idx) => {
      const ref = layerRefs.current[idx];
      if (!ref) return;
      ref.visible = teardownOn || explode > 0.02;
      const isActive =
        teardownOn &&
        (layer.id === selectedLayerId || layer.id === hoveredId);
      const lift = isActive ? 0.18 * explode : 0;
      const z =
        frontZ +
        idx * 0.004 +
        (0.28 + idx * TEARDOWN_GAP) * explode +
        lift;
      easing.damp3(ref.position, [0, 0, z], 0.15, dt);
    });

    // Floating app screen slabs: enter from behind camera -> drift & parallax -> fly into phone on scroll
    let landedCount = 0;
    activeSlabs.forEach((slab, idx) => {
      const mesh = slabRefs.current[idx];
      if (!mesh) return;

      const slabEnter = sceneState.heroEntered
        ? 1
        : Math.max(0, Math.min(1, (elapsed - slab.delay) / 0.72));
      const slabEase = 1 - Math.pow(1 - slabEnter, 3);

      const absorbStart = idx * (0.5 / Math.max(1, activeSlabs.length));
      const absorbEnd = absorbStart + 0.24;
      const absorbT = Math.max(
        0,
        Math.min(1, (heroScrollT - absorbStart) / (absorbEnd - absorbStart))
      );
      if (absorbT >= 0.88) landedCount += 1;

      const pos = isMobile ? slab.mobPos : slab.deskPos;
      const rot = isMobile ? slab.mobRot : slab.deskRot;
      const baseScale = isMobile ? slab.mobScale : slab.scale;

      const driftY = Math.sin(tClock * 0.55 + idx * 1.4) * 0.06;
      const driftX = Math.cos(tClock * 0.42 + idx * 1.1) * 0.035;
      const px = sceneState.pointerX * 0.22 * slab.depth;
      const py = -sceneState.pointerY * 0.14 * slab.depth;

      const startZ = 5.6;
      const rx = THREE.MathUtils.lerp(pos[0] + driftX + px, targetX, absorbT);
      const ry = THREE.MathUtils.lerp(pos[1] + driftY + py, targetY, absorbT);
      const rz = THREE.MathUtils.lerp(
        THREE.MathUtils.lerp(startZ, pos[2], slabEase),
        targetZ,
        absorbT
      );
      const sc =
        baseScale *
        (1 - absorbT * 0.72) *
        (teardownOn ? 0.01 : 1) *
        (0.25 + slabEase * 0.75);

      easing.damp3(
        mesh.position,
        [teardownOn ? pos[0] * 1.8 : rx, teardownOn ? pos[1] * 1.3 : ry, teardownOn ? -2.8 : rz],
        0.14,
        dt
      );
      easing.dampE(mesh.rotation, rot, 0.18, dt);
      easing.damp3(
        mesh.scale,
        [Math.max(0.001, sc), Math.max(0.001, sc), Math.max(0.001, sc)],
        0.14,
        dt
      );
      mesh.visible = absorbT < 0.98 && !teardownOn && !inAssemble;
    });

    // Phone screen swaps cleanly to each slab's app screen as it lands, settling on profile in About
    if (screenMatRef.current) {
      let desiredTex = compositeTex;
      if (!inAssemble && !teardownOn && heroScrollT < 0.72 && landedCount > 0) {
        const landedIdx = Math.min(activeSlabs.length - 1, landedCount - 1);
        desiredTex = slabTextures[landedIdx] || compositeTex;
      }
      if (desiredTex && screenMatRef.current.map !== desiredTex) {
        screenMatRef.current.map = desiredTex;
        screenMatRef.current.needsUpdate = true;
      }
    }

    // Update HTML/SVG teardown leader lines directly via DOM refs — cleanly staggered column on the right!
    const labelMap = sceneState.teardownLabelRefs;
    if (labelMap && !isMobile) {
      const visible = teardownOn && explode > 0.25;
      const columnX = Math.min(size.width - 430, size.width * 0.62);
      const slotYs = [0.22, 0.34, 0.46, 0.58, 0.7];

      const anchorYs = [0.82, 0.65, 0.26, -0.26, -0.76];
      heroLayers.forEach((layer, idx) => {
        const entry = labelMap[layer.id];
        const mesh = layerRefs.current[idx];
        if (!entry || !mesh || !entry.group) return;
        if (!visible) {
          entry.group.style.opacity = "0";
          return;
        }
        tempVec.set(idx === 4 ? 0.38 : 0.44, anchorYs[idx] ?? 0, 0.02);
        mesh.localToWorld(tempVec);
        tempVec.project(camera);
        const sx = (tempVec.x * 0.5 + 0.5) * size.width;
        const sy = (-tempVec.y * 0.5 + 0.5) * size.height;

        const lx = columnX;
        const ly = size.height * slotYs[idx];

        entry.group.style.opacity = String(Math.min(1, (explode - 0.25) / 0.5));
        if (entry.line) {
          entry.line.setAttribute("x1", String(sx));
          entry.line.setAttribute("y1", String(sy));
          entry.line.setAttribute("x2", String(lx));
          entry.line.setAttribute("y2", String(ly));
        }
        if (entry.dot) {
          entry.dot.setAttribute("cx", String(sx));
          entry.dot.setAttribute("cy", String(sy));
        }
        if (entry.label) {
          entry.label.style.transform = `translate3d(${lx}px, ${ly}px, 0) translateY(-50%)`;
        }
      });
    }

    if (flashRef.current) {
      const flash = sceneState.hotReloadFlash;
      if (flash > 0.01) {
        flashRef.current.visible = true;
        flashRef.current.position.y = -1.25 + flash * 2.5;
        flashRef.current.material.opacity = Math.sin(flash * Math.PI) * 0.65;
      } else {
        flashRef.current.visible = false;
      }
    }
  });

  const handlePhonePointerDown = (e) => {
    if (sceneState.section !== "hero") return;
    pointerDownRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePhoneClick = (e) => {
    if (sceneState.section !== "hero") return;
    const dx = Math.abs(e.clientX - pointerDownRef.current.x);
    const dy = Math.abs(e.clientY - pointerDownRef.current.y);
    if (dx < 8 && dy < 8) {
      e.stopPropagation();
      onToggleTeardown?.();
    }
  };

  return (
    <group>
      {/* Floating real app screen slabs */}
      {activeSlabs.map((slab, idx) => {
        const tex = slabTextures[idx];
        if (!tex) return null;
        return (
          <group
            key={slab.id}
            ref={(el) => {
              slabRefs.current[idx] = el;
            }}
            position={[slab.deskPos[0], slab.deskPos[1], 5.6]}
          >
            <mesh geometry={slabGeo} castShadow>
              <meshStandardMaterial
                color="#0C1030"
                metalness={0.55}
                roughness={0.28}
              />
            </mesh>
            <mesh geometry={slabFaceGeo} position={[0, 0, SLAB_D / 2 + 0.009]}>
              <meshBasicMaterial map={tex} toneMapped={false} />
            </mesh>
          </group>
        );
      })}

      {/* Hero / About primary 3D Phone */}
      <group
        ref={rootRef}
        position={[0, -1.85, 0]}
        rotation={[0.05, Math.PI, 0]}
        onPointerDown={handlePhonePointerDown}
        onClick={handlePhoneClick}
      >
        <Device
          variant="phone"
          screenTexture={compositeTex}
          bodyColor="#1A224A"
          frameTint="#5C6AA8"
          showScreen={false}
        />

        {/* Single assembled screen — ALWAYS mounted with a non-null CanvasTexture */}
        <mesh ref={screenMeshRef} geometry={layerGeo} position={[0, 0, frontZ]}>
          <meshBasicMaterial
            ref={screenMatRef}
            map={compositeTex}
            toneMapped={false}
          />
        </mesh>

        {/* 5 exploded layers shown in "Take it apart" mode */}
        {heroLayers.map((layer, idx) => {
          const isHighlighted =
            teardown &&
            (hoveredId === layer.id || selectedLayerId === layer.id);
          return (
            <group
              key={layer.id}
              ref={(el) => {
                layerRefs.current[idx] = el;
              }}
              position={[0, 0, frontZ + idx * 0.004]}
            >
              <mesh
                geometry={layerGeo}
                onPointerOver={(e) => {
                  if (!teardown) return;
                  e.stopPropagation();
                  setHoveredId(layer.id);
                  onSelectLayer?.(layer.id);
                }}
                onPointerOut={(e) => {
                  e.stopPropagation();
                  setHoveredId((prev) => (prev === layer.id ? null : prev));
                }}
                onClick={(e) => {
                  if (!teardown) return;
                  e.stopPropagation();
                  onSelectLayer?.(layer.id);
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

              {isHighlighted && (
                <mesh geometry={highlightRingGeo} position={[0, 0, 0.005]}>
                  <meshBasicMaterial
                    color={layer.id === "button" ? "#3DDC84" : "#FF3D7F"}
                    transparent
                    opacity={0.95}
                    toneMapped={false}
                  />
                </mesh>
              )}
            </group>
          );
        })}

        <mesh ref={flashRef} visible={false} position={[0, 0, frontZ + 0.04]}>
          <planeGeometry args={[0.98, 0.34]} />
          <meshBasicMaterial
            color="#3DDC84"
            transparent
            opacity={0}
            toneMapped={false}
            depthWrite={false}
          />
        </mesh>
      </group>
    </group>
  );
}
