import { Suspense, lazy, useCallback, useEffect, useState } from "react";
import { MotionConfig } from "framer-motion";
import useAnalytics from "./hooks/useAnalytics";
import useReducedMotion from "./hooks/useReducedMotion";
import useDeviceTier from "./hooks/useDeviceTier";
import useSmoothScroll from "./hooks/useSmoothScroll";
import ErrorBoundary from "./components/ErrorBoundary";
import Nav from "./components/Nav";
import Hero from "./sections/Hero";
import Assemble from "./sections/Assemble";
import Apps from "./sections/Apps";
import AllApps from "./sections/AllApps";
import Stack from "./sections/Stack";
import Releases from "./sections/Releases";
import Education from "./sections/Education";
import Contact from "./sections/Contact";
import Footer from "./sections/Footer";
import { stackLayers } from "./data/skills";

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

  const enable3D = webglSupported && !reducedMotion && !webglFailed;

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
        <Education />
        <Contact use3D={enable3D} />
      </main>
      <Footer />
    </MotionConfig>
  );
}
