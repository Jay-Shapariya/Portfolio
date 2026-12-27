import { useEffect, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { PerformanceMonitor, useProgress } from "@react-three/drei";
import Lights from "./Lights";
import ExplodedLayers from "./ExplodedLayers";
import StackPhone from "./StackPhone";
import ContactPhone from "./ContactPhone";
import { sceneState } from "../store/scene";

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
  return Boolean(rect && rect.bottom > 40 && rect.top < window.innerHeight - 40);
}

export default function Stage({
  dprRange = [1, 1.75],
  allowShadows = true,
  selectedLayerId,
  onSelectLayer,
  onLayerTap,
  activeStackLayerId,
  onSelectStackLayer,
  onReady,
  onProgress,
  onContextLost,
  wireframe = false,
}) {
  const [dpr, setDpr] = useState(dprRange[1]);
  const [shadowsEnabled, setShadowsEnabled] = useState(allowShadows);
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
      const assembleR = document.getElementById("assemble")?.getBoundingClientRect();
      const stackR = document.getElementById("stack")?.getBoundingClientRect();
      const contactR = document.getElementById("contact")?.getBoundingClientRect();

      let next = "none";
      if (isRectVisible(contactR)) {
        next = "contact";
      } else if (isRectVisible(stackR)) {
        next = "stack";
      } else if (
        assembleR &&
        assembleR.top <= window.innerHeight * 0.45 &&
        isRectVisible(assembleR)
      ) {
        next = "assemble";
      } else if (isRectVisible(heroR)) {
        next = "hero";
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
  const rimColor =
    activeScene === "stack" ? "#2436E8" : activeScene === "contact" ? "#3DDC84" : "#4A5BFF";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[5] transition-opacity duration-300 ease-studio"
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
            setDpr((prev) => (prev > 1.25 ? 1.25 : 1));
            setShadowsEnabled(false);
          }}
        />
        <ProgressReporter onProgress={onProgress} />
        <FpsSampler />
        <Lights
          rimColor={rimColor}
          showShadows={shadowsEnabled && (activeScene === "hero" || activeScene === "assemble")}
          shadowY={-1.55}
        />

        {(activeScene === "hero" || activeScene === "assemble") && (
          <ExplodedLayers
            selectedLayerId={selectedLayerId}
            onSelectLayer={onSelectLayer}
            onLayerTap={onLayerTap}
            onProgress={onProgress}
            wireframe={wireframe}
          />
        )}

        {activeScene === "stack" && (
          <StackPhone
            activeLayerId={activeStackLayerId}
            onSelectLayer={onSelectStackLayer}
            wireframe={wireframe}
          />
        )}

        {activeScene === "contact" && (
          <ContactPhone wireframe={wireframe} />
        )}
      </Canvas>
    </div>
  );
}
