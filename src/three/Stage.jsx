import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { PerformanceMonitor, useProgress } from "@react-three/drei";
import { easing } from "maath";
import Lights from "./Lights";
import ExplodedLayers from "./ExplodedLayers";
import AppsStage3D from "./AppsStage3D";
import StackPhone from "./StackPhone";
import ContactPhone from "./ContactPhone";
import { stackLayers } from "../data/skills";
import { sceneState } from "../store/scene";

const CAMERA_KEYFRAMES = {
  hero: [0, 0, 5.2],
  assemble: [-0.08, 0.02, 5.1],
  apps: [0.06, 0, 5.25],
  stack: [-0.05, 0.04, 5.18],
  contact: [0.05, 0, 5.12],
  none: [0, 0, 5.2],
};

function CameraRig({ activeScene }) {
  const targetRef = useRef(CAMERA_KEYFRAMES.hero);
  targetRef.current = CAMERA_KEYFRAMES[activeScene] || CAMERA_KEYFRAMES.hero;

  useFrame(({ camera }, delta) => {
    const dt = Math.min(delta, 0.05);
    easing.damp3(camera.position, targetRef.current, 0.38, dt);
  });
  return null;
}

function ProgressReporter({ onProgress }) {
  const { progress } = useProgress();
  useEffect(() => {
    if (progress > 0) onProgress?.(progress);
  }, [progress, onProgress]);
  return null;
}

function FpsSampler() {
  useFrame((_, delta) => {
    if (delta > 0) {
      const current = 1 / delta;
      sceneState.fps = sceneState.fps * 0.9 + current * 0.1;
    }
  });
  return null;
}

function isRectVisible(rect) {
  return Boolean(
    rect &&
      rect.bottom > window.innerHeight * 0.28 &&
      rect.top < window.innerHeight * 0.62
  );
}

export default function Stage({
  slabCount = 5,
  dprRange = [1, 1.75],
  allowShadows = true,
  selectedLayerId,
  onSelectLayer,
  teardown = false,
  onToggleTeardown,
  appsState,
  activeStackLayerId,
  onSelectStackLayer,
  onReady,
  onProgress,
  onContextLost,
}) {
  const [maxSlabs, setMaxSlabs] = useState(slabCount);
  const [dpr, setDpr] = useState(dprRange[1]);
  const [shadowsEnabled, setShadowsEnabled] = useState(allowShadows);
  const declineStepRef = useRef(0);
  const [tabVisible, setTabVisible] = useState(() =>
    typeof document !== "undefined" ? !document.hidden : true
  );
  const [activeScene, setActiveScene] = useState("hero"); // hero | assemble | stack | contact | none

  useEffect(() => {
    const onVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);

    const onPointerMove = (e) => {
      sceneState.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      sceneState.pointerY = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const onScroll = () => {
      const heroR = document.getElementById("hero")?.getBoundingClientRect();
      const assembleR = document.getElementById("about")?.getBoundingClientRect();
      const appsR = document.getElementById("apps")?.getBoundingClientRect();
      const stackR = document.getElementById("stack")?.getBoundingClientRect();
      const contactR = document.getElementById("contact")?.getBoundingClientRect();

      const vh = window.innerHeight;
      let next = "none";
      if (isRectVisible(contactR)) {
        next = "contact";
      } else if (isRectVisible(stackR)) {
        next = "stack";
      } else if (appsR && appsR.top <= vh * 0.92 && appsR.bottom >= vh * 0.35) {
        next = "apps";
        // Continuous 0 -> 1 handoff as user scrolls from About into Apps (phone travels left -> right and flips!).
        const handoffStart = vh * 0.92;
        const handoffEnd = vh * 0.04;
        sceneState.aboutToAppsT = Math.max(
          0,
          Math.min(1, (handoffStart - appsR.top) / Math.max(1, handoffStart - handoffEnd))
        );
      } else if (
        assembleR &&
        assembleR.top <= vh * 0.5 &&
        isRectVisible(assembleR)
      ) {
        next = "assemble";
        sceneState.heroScrollT = 1;
        sceneState.aboutToAppsT = 0;
        sceneState.assembleProgress = Math.max(
          0,
          Math.min(1, (vh * 0.5 - assembleR.top) / (vh * 0.35))
        );
      } else if (isRectVisible(heroR)) {
        next = "hero";
        sceneState.aboutToAppsT = 0;
        const heroH = Math.max(1, heroR?.height || vh);
        sceneState.heroScrollT = Math.max(
          0,
          Math.min(1, -heroR.top / heroH)
        );
        sceneState.assembleProgress = 0;
      }

      sceneState.section = next === "none" ? "other" : next;
      sceneState.stageVisible = next !== "none";
      setActiveScene((prev) => (prev === next ? prev : next));
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const eventSource =
    typeof document !== "undefined"
      ? document.getElementById("root") || undefined
      : undefined;

  const isRendering = tabVisible && activeScene !== "none";
  const activeStackAccent =
    stackLayers.find((l) => l.id === activeStackLayerId)?.accent || "#3B82F6";

  const rimColor =
    activeScene === "stack"
      ? activeStackAccent
      : activeScene === "contact"
        ? "#3DDC84"
        : "#00E5FF";

  const accentColor =
    activeScene === "stack"
      ? "#A855F7"
      : activeScene === "contact"
        ? "#3B82F6"
        : "#4A5BFF";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] transition-opacity duration-300 ease-studio"
      style={{ opacity: activeScene !== "none" ? 1 : 0 }}
    >
      <Canvas
        dpr={dpr}
        frameloop={isRendering ? "always" : "demand"}
        camera={{ position: [0, 0, 5.2], fov: 36, near: 0.1, far: 40 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
        eventSource={eventSource}
        eventPrefix="client"
        style={{ width: "100%", height: "100%", pointerEvents: "none" }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener(
            "webglcontextlost",
            (event) => {
              event.preventDefault();
              onContextLost?.();
            },
            false
          );
          onReady?.();
        }}
      >
        <PerformanceMonitor
          onDecline={() => {
            // Degrade in order: fewer slabs first, then lower pixel ratio, then no shadows.
            const step = declineStepRef.current;
            declineStepRef.current = step + 1;
            if (step === 0) {
              setMaxSlabs((prev) => (prev > 3 ? 3 : 2));
            } else if (step === 1) {
              setMaxSlabs((prev) => Math.min(prev, 2));
            } else if (step === 2) {
              setDpr((prev) => (prev > 1.25 ? 1.25 : 1));
            } else {
              setDpr(1);
              setShadowsEnabled(false);
            }
          }}
        />
        <CameraRig activeScene={activeScene} />
        <ProgressReporter onProgress={onProgress} />
        <FpsSampler />
        <Lights
          rimColor={rimColor}
          accentColor={accentColor}
          showShadows={
            shadowsEnabled &&
            (activeScene === "hero" || activeScene === "assemble")
          }
          shadowY={-1.58}
        />

        {(activeScene === "hero" || activeScene === "assemble") && (
          <ExplodedLayers
            maxSlabs={maxSlabs}
            selectedLayerId={selectedLayerId}
            onSelectLayer={onSelectLayer}
            teardown={teardown}
            onToggleTeardown={onToggleTeardown}
            onProgress={onProgress}
          />
        )}

        {activeScene === "apps" && appsState && (
          <AppsStage3D
            activeSlotIndex={appsState.slotIndex}
            activeAppId={appsState.appId}
            activeScreenIndex={appsState.screenIndex}
            momentType={appsState.momentType}
            momentTrigger={appsState.momentTrigger}
          />
        )}

        {activeScene === "stack" && (
          <StackPhone
            activeLayerId={activeStackLayerId}
            onSelectLayer={onSelectStackLayer}
          />
        )}

        {activeScene === "contact" && <ContactPhone />}
      </Canvas>
    </div>
  );
}
