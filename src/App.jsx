import { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import { MotionConfig } from "framer-motion";
import useAnalytics from "./hooks/useAnalytics";
import useReducedMotion from "./hooks/useReducedMotion";
import useDeviceTier from "./hooks/useDeviceTier";
import useSmoothScroll from "./hooks/useSmoothScroll";
import ErrorBoundary from "./components/ErrorBoundary";
import DevModeHud from "./components/DevModeHud";
import Nav from "./components/Nav";
import Hero from "./sections/Hero";
import Assemble from "./sections/Assemble";
import Apps from "./sections/Apps";
import AllApps from "./sections/AllApps";
import Stack from "./sections/Stack";
import Releases from "./sections/Releases";
import Contact from "./sections/Contact";
import Footer from "./sections/Footer";
import { stackLayers } from "./data/skills";
import { sceneState } from "./store/scene";

const LazyStage = lazy(() => import("./three/Stage"));

export default function App() {
  useAnalytics();
  const reducedMotion = useReducedMotion();
  useSmoothScroll(reducedMotion);
  const { webglSupported, dpr, allowShadows } = useDeviceTier();

  const [mount3D, setMount3D] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [stageReady, setStageReady] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const [selectedLayerId, setSelectedLayerId] = useState("profile");
  const [activeStackLayerId, setActiveStackLayerId] = useState(
    stackLayers[0].id
  );
  const [devMode, setDevMode] = useState(false);
  const [devToast, setDevToast] = useState("");
  const tapCountRef = useRef(0);
  const tapResetRef = useRef(null);
  const toastTimerRef = useRef(null);

  const enable3D = webglSupported && !reducedMotion && !webglFailed;

  useEffect(() => {
    document.documentElement.classList.toggle("dev-mode", devMode);
    sceneState.devMode = devMode;
    return () => {
      document.documentElement.classList.remove("dev-mode");
    };
  }, [devMode]);

  useEffect(() => {
    return () => {
      clearTimeout(tapResetRef.current);
      clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!enable3D) {
      setMount3D(false);
      return undefined;
    }
    const id = window.requestAnimationFrame(() => {
      setMount3D(true);
    });
    return () => window.cancelAnimationFrame(id);
  }, [enable3D]);

  const showToast = useCallback((message, duration = 2600) => {
    setDevToast(message);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setDevToast(""), duration);
  }, []);

  const handleVersionTap = useCallback(() => {
    if (devMode) {
      showToast("Developer mode is already on.");
      return;
    }
    tapCountRef.current += 1;
    clearTimeout(tapResetRef.current);
    tapResetRef.current = setTimeout(() => {
      tapCountRef.current = 0;
    }, 3500);

    const remaining = 7 - tapCountRef.current;
    if (remaining <= 0) {
      tapCountRef.current = 0;
      setDevMode(true);
      showToast("You are now a developer!", 3500);
    } else if (tapCountRef.current >= 3) {
      showToast(
        `${remaining} more ${remaining === 1 ? "tap" : "taps"} to enable developer mode.`,
        1800
      );
    }
  }, [devMode, showToast]);

  const handleTurnOffDevMode = useCallback(() => {
    setDevMode(false);
    setDevToast("");
  }, []);

  const handleLayerTap = useCallback((layerId) => {
    setSelectedLayerId((prev) => {
      if (layerId === "button" && prev === "button") {
        document
          .getElementById("contact")
          ?.scrollIntoView({ behavior: "smooth" });
      }
      return layerId;
    });
  }, []);

  const handleContextLost = useCallback(() => {
    setWebglFailed(true);
    setStageReady(false);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      {enable3D && mount3D && (
        <ErrorBoundary onError={handleContextLost} fallback={null}>
          <Suspense fallback={null}>
            <LazyStage
              dprRange={dpr}
              allowShadows={allowShadows}
              selectedLayerId={selectedLayerId}
              onSelectLayer={setSelectedLayerId}
              onLayerTap={handleLayerTap}
              activeStackLayerId={activeStackLayerId}
              onSelectStackLayer={setActiveStackLayerId}
              onReady={() => setStageReady(true)}
              onProgress={setLoadProgress}
              onContextLost={handleContextLost}
              wireframe={devMode}
            />
          </Suspense>
        </ErrorBoundary>
      )}

      <Nav />
      <main id="main">
        <Hero
          use3D={enable3D}
          stageReady={stageReady}
          loadProgress={loadProgress}
          selectedLayerId={selectedLayerId}
          onSelectLayer={setSelectedLayerId}
          onLayerTap={handleLayerTap}
        />
        <Assemble use3D={enable3D} reducedMotion={reducedMotion} />
        <Apps reducedMotion={reducedMotion} />
        <AllApps />
        <Stack
          use3D={enable3D}
          activeLayerId={activeStackLayerId}
          onSelectLayer={setActiveStackLayerId}
        />
        <Releases />
        <Contact use3D={enable3D} />
      </main>
      <Footer onVersionTap={handleVersionTap} devMode={devMode} />
      <DevModeHud
        devMode={devMode}
        toast={devToast}
        onTurnOff={handleTurnOffDevMode}
      />
    </MotionConfig>
  );
}
