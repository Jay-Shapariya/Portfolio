import { useMemo } from "react";

function detectWebGL() {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

export function useDeviceTier() {
  return useMemo(() => {
    const webglSupported = detectWebGL();
    if (typeof window === "undefined" || !webglSupported) {
      return {
        webglSupported: false,
        tier: "none",
        slabCount: 0,
        dpr: [1, 1],
        allowShadows: false,
      };
    }

    const mem = navigator.deviceMemory || 4;
    const cores = navigator.hardwareConcurrency || 4;
    const isMobile = window.matchMedia("(max-width: 767px)").matches;

    if (mem <= 2 || cores <= 2) {
      return {
        webglSupported: true,
        tier: "low",
        slabCount: 2,
        dpr: [1, 1.25],
        allowShadows: false,
      };
    }

    if (isMobile || mem <= 4 || cores <= 4) {
      return {
        webglSupported: true,
        tier: "mid",
        slabCount: 3,
        dpr: [1, 1.5],
        allowShadows: true,
      };
    }

    return {
      webglSupported: true,
      tier: "high",
      slabCount: 5,
      dpr: [1, 1.75],
      allowShadows: true,
    };
  }, []);
}

export default useDeviceTier;
