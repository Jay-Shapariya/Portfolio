import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { easing } from "maath";
import Device from "./Device";
import {
  createExtrudedRoundedPlate,
  createPlanarRectGeometry,
} from "./geometry";
import { createHeroLayerTextures } from "./textures";
import { heroLayers, profile } from "../data/profile";
import { appsById, showcaseSlots } from "../data/projects";
import { sceneState } from "../store/scene";

function paintProfileComposite(canvas, texBundle, avatarImg) {
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  texBundle.redraw(avatarImg);
  heroLayers.forEach((l) => {
    const src = texBundle.textures[l.id].image;
    if (src) ctx.drawImage(src, 0, 0);
  });
}

function createTicketTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 140;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#3DDC84";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = "#0C1030";
  ctx.font = "700 44px system-ui, sans-serif";
  ctx.fillText("#KOT", 26, 62);
  ctx.font = "600 24px system-ui, sans-serif";
  ctx.fillText("Table 12 · 3 items", 26, 102);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function createNfcCardTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 320;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#0C1030";
  ctx.fillRect(0, 0, 512, 320);
  ctx.strokeStyle = "#4A5BFF";
  ctx.lineWidth = 8;
  ctx.strokeRect(18, 18, 476, 284);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "700 40px system-ui, sans-serif";
  ctx.fillText("360 Smart Card", 46, 150);
  ctx.fillStyle = "#3DDC84";
  ctx.font = "600 24px system-ui, sans-serif";
  ctx.fillText("NFC · Tap to share", 46, 200);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export default function AppsStage3D({
  activeSlotIndex = 0,
  activeAppId,
  activeScreenIndex = 0,
  momentType = null,
  momentTrigger = 0,
}) {
  const groupRef = useRef(null);
  const spinGroupRef = useRef(null);
  const ticketRef = useRef(null);
  const cardRef = useRef(null);
  const ringRefs = useRef([]);
  const trioRef = useRef(null);
  const trioTimerRef = useRef(0);
  const nfcTimerRef = useRef(0);
  const callTimerRef = useRef(0);
  const sosTimerRef = useRef(0);
  const spinTargetRef = useRef(0);
  const lastAppKeyRef = useRef("");
  const lastMomentRef = useRef(0);
  const swappingRef = useRef(false);
  const placedRef = useRef(false);
  const screenPulseRef = useRef(0);
  const screenDirRef = useRef(1);
  const startsInHandoff =
    activeSlotIndex === 0 &&
    activeAppId === "eatbinary-go" &&
    (sceneState.aboutToAppsT ?? 1) < 0.48;
  const handoffProfileRef = useRef(startsInHandoff);

  const { viewport, size, gl } = useThree();
  const [texMap, setTexMap] = useState({});
  const [handoffProfile, setHandoffProfile] = useState(startsInHandoff);
  const [shownAppId, setShownAppId] = useState(
    activeAppId || showcaseSlots[activeSlotIndex].appIds[0]
  );
  const [shownScreenIdx, setShownScreenIdx] = useState(activeScreenIndex);

  const loader = useMemo(() => new THREE.TextureLoader(), []);
  const ticketTex = useMemo(() => createTicketTexture(), []);
  const nfcCardTex = useMemo(() => createNfcCardTexture(), []);
  const nfcCardGeo = useMemo(
    () => createExtrudedRoundedPlate(0.95, 0.6, 0.06, 0.025, 0.008),
    []
  );
  const nfcFaceGeo = useMemo(
    () => createPlanarRectGeometry(0.92, 0.57, 0.05),
    []
  );

  const {
    profileBundle,
    profileCanvas,
    profileTex,
  } = useMemo(() => {
    const bundle = createHeroLayerTextures(null);
    const canvas = document.createElement("canvas");
    canvas.width = 640;
    canvas.height = 1344;
    paintProfileComposite(canvas, bundle, null);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return { profileBundle: bundle, profileCanvas: canvas, profileTex: tex };
  }, []);

  // Load avatar for About -> Apps seamless profile-screen handoff & clean GPU resources on unmount
  useEffect(() => {
    let active = true;
    const img = new Image();
    img.onload = () => {
      if (!active) return;
      paintProfileComposite(profileCanvas, profileBundle, img);
      profileTex.needsUpdate = true;
    };
    img.src = profile.avatar || profile.portrait;
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!active) return;
        paintProfileComposite(
          profileCanvas,
          profileBundle,
          img.complete ? img : null
        );
        profileTex.needsUpdate = true;
      });
    }
    return () => {
      active = false;
      ticketTex.dispose();
      nfcCardTex.dispose();
      nfcCardGeo.dispose();
      nfcFaceGeo.dispose();
      profileBundle.dispose();
      profileTex.dispose();
    };
  }, [ticketTex, nfcCardTex, nfcCardGeo, nfcFaceGeo, profileBundle, profileCanvas, profileTex]);

  // Preload active slot AND next slot screens so spins feel instant
  useEffect(() => {
    let active = true;
    const indices = [
      activeSlotIndex,
      (activeSlotIndex + 1) % showcaseSlots.length,
    ];
    const urls = new Set();
    indices.forEach((si) => {
      const slot = showcaseSlots[si];
      slot.appIds.forEach((id) => {
        (appsById[id]?.screens || []).forEach((u) => urls.add(u));
      });
    });

    const maxAniso = gl?.capabilities?.getMaxAnisotropy?.() || 8;
    urls.forEach((url) => {
      if (texMap[url]) return;
      loader.load(url, (tex) => {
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
        setTexMap((prev) => (prev[url] ? prev : { ...prev, [url]: tex }));
      });
    });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSlotIndex, loader]);

  // Spin 360° whenever active app changes, swapping texture right while facing away!
  useEffect(() => {
    const key = `${activeSlotIndex}:${activeAppId}:${activeScreenIndex}`;
    if (!lastAppKeyRef.current) {
      lastAppKeyRef.current = key;
      setShownAppId(activeAppId);
      setShownScreenIdx(activeScreenIndex);
      return;
    }
    if (key === lastAppKeyRef.current) return;

    const prevParts = lastAppKeyRef.current.split(":");
    const prevAppId = prevParts[1];
    const prevScreenIdx = Number(prevParts[2] || 0);
    const appChanged = prevAppId !== activeAppId;
    lastAppKeyRef.current = key;

    if (appChanged) {
      const targetApp = appsById[activeAppId];
      const targetIsWide =
        targetApp?.deviceType === "tv" || appsById[prevAppId]?.deviceType === "tv";
      const targetHasScreen = (targetApp?.screens?.length || 0) > 0;
      if (!targetHasScreen) {
        setShownAppId(activeAppId);
        setShownScreenIdx(activeScreenIndex);
        swappingRef.current = false;
        return undefined;
      }
      if (!targetIsWide) {
        const base =
          Math.round((spinGroupRef.current?.rotation.y || 0) / (Math.PI * 2)) *
          (Math.PI * 2);
        spinTargetRef.current = base + Math.PI * 2;
      }
      swappingRef.current = true;
      const timer = setTimeout(
        () => {
          setShownAppId(activeAppId);
          setShownScreenIdx(activeScreenIndex);
          swappingRef.current = false;
        },
        targetIsWide ? 60 : 180
      );
      return () => clearTimeout(timer);
    }

    // Tactile micro-tilt pulse when switching screens inside the same app
    screenDirRef.current = activeScreenIndex >= prevScreenIdx ? 1 : -1;
    screenPulseRef.current = 1;
    setShownScreenIdx(activeScreenIndex);
    return undefined;
  }, [activeSlotIndex, activeAppId, activeScreenIndex]);

  // Trigger 3D special moments on button click
  useEffect(() => {
    if (!momentTrigger || momentTrigger === lastMomentRef.current) return;
    lastMomentRef.current = momentTrigger;
    if (momentType === "three-devices") trioTimerRef.current = 1.8;
    else if (momentType === "sos-rings") sosTimerRef.current = 2.6;
    else if (momentType === "nfc-tap") nfcTimerRef.current = 2.4;
    else if (momentType === "incoming-call") callTimerRef.current = 2.8;
  }, [momentTrigger, momentType]);

  const slot = showcaseSlots[activeSlotIndex] || showcaseSlots[0];
  const shownApp = appsById[shownAppId] || appsById[slot.appIds[0]];
  const targetHasRealScreen = (appsById[activeAppId]?.screens?.length || 0) > 0;
  const hasRealScreen = targetHasRealScreen && (shownApp?.screens?.length || 0) > 0;
  const deviceVariant = shownApp?.deviceType || "phone";
  const activeScreenUrl = hasRealScreen
    ? shownApp.screens[shownScreenIdx] || shownApp.screens[0]
    : null;
  const activeTex = activeScreenUrl ? texMap[activeScreenUrl] : null;

  const showTrio = slot.id === "eatbinary";

  const goTex = texMap[appsById["eatbinary-go"]?.screens?.[0]];
  const hubTex = texMap[appsById["eatbinary-hub"]?.screens?.[0]];
  const sigTex = texMap[appsById["eatbinary-signage"]?.screens?.[0]];

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const isMobile = size.width < 768;

    if (trioTimerRef.current > 0) trioTimerRef.current = Math.max(0, trioTimerRef.current - dt);
    if (sosTimerRef.current > 0) sosTimerRef.current = Math.max(0, sosTimerRef.current - dt);
    if (nfcTimerRef.current > 0) nfcTimerRef.current = Math.max(0, nfcTimerRef.current - dt);
    if (callTimerRef.current > 0) callTimerRef.current = Math.max(0, callTimerRef.current - dt);

    // Decay screen-change tactile tilt pulse
    if (screenPulseRef.current > 0) {
      screenPulseRef.current = Math.max(0, screenPulseRef.current - dt * 3.8);
    }

    // About -> Apps continuous travel handoff: phone glides left -> right and flips 360°
    const handoffEligible =
      activeSlotIndex === 0 &&
      activeAppId === "eatbinary-go" &&
      !(showTrio && trioTimerRef.current > 0.01);
    const rawHandoffT = handoffEligible ? sceneState.aboutToAppsT : 1;
    const clampedT = Math.max(0, Math.min(1, rawHandoffT ?? 1));
    const handoffEase = clampedT * clampedT * (3 - 2 * clampedT);
    const inHandoff = handoffEligible && clampedT < 0.995;

    // Position the main 3D stage neatly inside slotRef (or interpolate from About slot during handoff)
    if (groupRef.current) {
      const slotRect = sceneState.appsSlotRect;
      let tx = isMobile ? 0 : viewport.width * 0.16;
      let ty = isMobile ? viewport.height * 0.18 : 0.02;
      let slotWorldH = isMobile ? viewport.height * 0.44 : viewport.height * 0.7;
      let slotWorldW = isMobile ? viewport.width * 0.88 : viewport.width * 0.44;
      if (slotRect && slotRect.width > 0 && slotRect.height > 0) {
        const cx = slotRect.left + slotRect.width / 2;
        const cy = slotRect.top + slotRect.height / 2;
        tx = (cx / size.width - 0.5) * viewport.width;
        ty = -(cy / size.height - 0.5) * viewport.height;
        slotWorldW = (slotRect.width / size.width) * viewport.width;
        slotWorldH = (slotRect.height / size.height) * viewport.height;
      }

      const targetH = isMobile
        ? Math.min(viewport.height * 0.42, slotWorldH * 0.92)
        : Math.min(viewport.height * 0.7, slotWorldH * 0.96);
      const baseH =
        deviceVariant === "tv"
          ? 1.68
          : deviceVariant === "tablet"
            ? 1.32
            : deviceVariant === "tabletPortrait"
              ? 2.05
              : 2.1;
      let sc = targetH / baseH;
      if (deviceVariant === "tv") sc = Math.min(sc, (slotWorldW * (isMobile ? 0.92 : 0.86)) / 2.95);
      if (deviceVariant === "tablet") sc = Math.min(sc, (slotWorldW * (isMobile ? 0.92 : 0.88)) / 2.05);
      if (deviceVariant === "tabletPortrait") sc = Math.min(sc, (slotWorldW * (isMobile ? 0.76 : 0.72)) / 1.32);

      // Blend smoothly from About phone position/scale when traveling from About into Apps
      if (inHandoff) {
        const aRect = sceneState.assembleSlotRect;
        if (aRect && aRect.width > 0 && aRect.height > 0) {
          const acx = aRect.left + aRect.width / 2;
          const acy = aRect.top + aRect.height / 2;
          const aW = (aRect.width / size.width) * viewport.width;
          const aH = (aRect.height / size.height) * viewport.height;
          const ax = (acx / size.width - 0.5) * viewport.width;
          const ay = -(acy / size.height - 0.5) * viewport.height;
          const aScale = Math.min(
            (viewport.height * 0.66) / 2.1,
            Math.min(aW / 1.15, aH / 2.2)
          );
          tx = THREE.MathUtils.lerp(ax, tx, handoffEase);
          ty = THREE.MathUtils.lerp(ay, ty, handoffEase);
          sc = THREE.MathUtils.lerp(aScale, sc, handoffEase);
        }
      }

      const pulseScale = 1 - Math.sin(screenPulseRef.current * Math.PI) * 0.032;
      sc *= pulseScale;

      if (!placedRef.current) {
        groupRef.current.position.set(tx, ty, 0);
        groupRef.current.scale.set(sc, sc, sc);
        if (spinGroupRef.current && inHandoff) {
          spinGroupRef.current.rotation.y = THREE.MathUtils.lerp(
            0.08,
            Math.PI * 2 - 0.08,
            handoffEase
          );
          spinGroupRef.current.rotation.x = THREE.MathUtils.lerp(
            0.025,
            0.02,
            handoffEase
          );
        }
        placedRef.current = true;
      } else {
        easing.damp3(groupRef.current.position, [tx, ty, 0], inHandoff ? 0.09 : 0.16, dt);
        easing.damp3(groupRef.current.scale, [sc, sc, sc], inHandoff ? 0.09 : 0.16, dt);
      }
    }

    // Flip displayed texture once when crossing midpoint (e = 0.48) during About -> Apps 360° handoff
    const wantProfile = inHandoff && handoffEase < 0.48;
    if (handoffProfileRef.current !== wantProfile) {
      handoffProfileRef.current = wantProfile;
      setHandoffProfile(wantProfile);
    }

    // Spin, shake (UnApp legacy), rear turn (NFC tap), or About -> Apps travel flip
    if (spinGroupRef.current) {
      spinGroupRef.current.visible =
        hasRealScreen && !(showTrio && trioTimerRef.current > 0.01);
      let shakeX = 0;
      let extraRotY = 0;
      if (callTimerRef.current > 1.0) {
        shakeX = Math.sin(t * 52) * 0.045;
      }
      if (nfcTimerRef.current > 0) {
        const p = 1 - nfcTimerRef.current / 2.4;
        if (p < 0.25) extraRotY = (p / 0.25) * Math.PI;
        else if (p < 0.72) extraRotY = Math.PI;
        else extraRotY = Math.PI * (1 - (p - 0.72) / 0.28);
      }

      const pulseRotY =
        Math.sin(screenPulseRef.current * Math.PI) * 0.14 * screenDirRef.current;

      // Keep resting device facing viewer within 7° (rotY <= 0.12, rotX <= 0.05).
      const idleY = inHandoff ? 0 : Math.sin(t * 0.6) * 0.015;
      const targetRotY = inHandoff
        ? THREE.MathUtils.lerp(0.08, Math.PI * 2 - 0.08, handoffEase)
        : spinTargetRef.current -
          0.08 +
          extraRotY +
          pulseRotY +
          idleY +
          sceneState.pointerX * 0.025;
      const targetRotX = inHandoff
        ? THREE.MathUtils.lerp(0.025, 0.02, handoffEase)
        : 0.02 + sceneState.pointerY * 0.02;

      easing.damp(
        spinGroupRef.current.rotation,
        "y",
        targetRotY,
        inHandoff ? 0.09 : 0.11,
        dt
      );
      easing.damp(spinGroupRef.current.rotation, "x", targetRotX, 0.18, dt);
      spinGroupRef.current.position.x = shakeX;
    }

    // EatBinary trio floor animation: ticket arcs from phone -> tablet!
    if (trioRef.current) {
      const showing = showTrio && trioTimerRef.current > 0.01;
      trioRef.current.visible = showing;
      if (ticketRef.current) {
        const p = Math.max(0, Math.min(1, 1 - trioTimerRef.current / 1.8));
        const arcP = Math.min(1, p / 0.65);
        ticketRef.current.visible = showing && p > 0.05 && p < 0.85;
        ticketRef.current.position.set(
          THREE.MathUtils.lerp(-1.45, 0.05, arcP),
          0.25 + Math.sin(arcP * Math.PI) * 0.9,
          0.42 + Math.sin(arcP * Math.PI) * 0.4
        );
        ticketRef.current.rotation.z = Math.sin(arcP * Math.PI) * -0.25;
      }
    }

    // Smart Card NFC 3D card swinging in to tap back of phone
    if (cardRef.current) {
      const activeNfc = slot.id === "smart-card" && nfcTimerRef.current > 0;
      cardRef.current.visible = activeNfc;
      if (activeNfc) {
        const p = 1 - nfcTimerRef.current / 2.4;
        const tapP =
          p < 0.45 ? p / 0.45 : p < 0.65 ? 1 : Math.max(0, 1 - (p - 0.65) / 0.35);
        cardRef.current.position.set(
          THREE.MathUtils.lerp(1.3, 0.0, tapP),
          0.1,
          THREE.MathUtils.lerp(0.6, 0.19, tapP)
        );
        cardRef.current.rotation.y = THREE.MathUtils.lerp(-0.9, 0, tapP);
      }
    }

    // Floor rings for Suraksha Setu SOS / NFC tap / UnApp ringing
    ringRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const sos = slot.id === "suraksha-setu" && sosTimerRef.current > 0;
      const nfc =
        slot.id === "smart-card" &&
        nfcTimerRef.current > 0.5 &&
        nfcTimerRef.current < 1.5;
      const call = slot.id === "unapp" && callTimerRef.current > 0;
      const showRing = sos || nfc || call;
      mesh.visible = showRing;
      if (!showRing) return;

      const speed = call ? 1.5 : 0.8;
      const cycle = (t * speed + i * 0.33) % 1;
      const rScale = 0.7 + cycle * (sos ? 2.4 : 1.5);
      mesh.scale.set(rScale, rScale, 1);
      mesh.material.opacity = (1 - cycle) * 0.85;
      mesh.material.color.set(
        sos
          ? "#FF3D7F"
          : nfc
            ? "#2436E8"
            : callTimerRef.current <= 1.0
              ? "#3DDC84"
              : "#FF3D7F"
      );
      if (sos) {
        mesh.rotation.x = -Math.PI / 2;
        mesh.position.set(0, -1.18, 0);
      } else {
        mesh.rotation.x = 0;
        mesh.position.set(0, 0, -0.05);
      }
    });
  });

  const showProfileFace =
    handoffProfile &&
    activeSlotIndex === 0 &&
    activeAppId === "eatbinary-go";
  const shownDeviceTex = showProfileFace ? profileTex : activeTex || undefined;

  return (
    <group ref={groupRef}>
      {/* Main Hero Device (Phone / Tablet / Portrait Tablet / TV) */}
      <group ref={spinGroupRef} visible={hasRealScreen}>
        <Device
          variant={showProfileFace ? "phone" : deviceVariant}
          screenTexture={shownDeviceTex}
          screenColor={shownApp?.accent || "#0C1030"}
          bodyColor="#1A224A"
          frameTint="#5C6AA8"
          showScreen={hasRealScreen}
        />
      </group>

      {/* Thin 3D NFC business card entering cleanly from the right to tap back of phone */}
      <group ref={cardRef} visible={false} position={[1.2, 0.1, 0.5]}>
        <mesh geometry={nfcCardGeo}>
          <meshStandardMaterial color="#0C1030" metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh geometry={nfcFaceGeo} position={[0, 0, 0.022]}>
          <meshBasicMaterial map={nfcCardTex} toneMapped={false} />
        </mesh>
      </group>

      {/* EatBinary 3-device floor scene (Phone + Portrait Tablet + TV) */}
      <group ref={trioRef} visible={false} scale={[0.45, 0.45, 0.45]} position={[-0.22, 0, 0]}>
        <group position={[-1.78, -0.05, 0.25]} rotation={[0, 0.24, 0]}>
          <Device
            variant="phone"
            screenTexture={goTex}
            screenColor="#7A1712"
            bodyColor="#1A224A"
            frameTint="#5C6AA8"
          />
        </group>
        <group position={[-0.18, -0.04, 0.05]} rotation={[0, 0.04, 0]}>
          <Device
            variant="tabletPortrait"
            screenTexture={hubTex}
            screenColor="#7A1712"
            bodyColor="#1A224A"
            frameTint="#5C6AA8"
          />
        </group>
        <group position={[2.22, 0.06, -0.42]} rotation={[0, -0.24, 0]}>
          <Device
            variant="tv"
            screenTexture={sigTex}
            screenColor="#7A1712"
            bodyColor="#0C1030"
            frameTint="#48548C"
          />
        </group>

        {/* Flying #KOT Order Ticket */}
        <mesh ref={ticketRef} visible={false}>
          <planeGeometry args={[0.72, 0.4]} />
          <meshBasicMaterial
            map={ticketTex}
            toneMapped={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* Expanding 3D rings for SOS floor / NFC ripple / UnApp call status */}
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          ref={(el) => {
            ringRefs.current[i] = el;
          }}
          visible={false}
        >
          <ringGeometry args={[0.62, 0.72, 48]} />
          <meshBasicMaterial
            color="#FF3D7F"
            transparent
            opacity={0.7}
            toneMapped={false}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}
