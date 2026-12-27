import { useEffect, useState } from "react";
import { sceneState } from "../store/scene";

export default function DevModeHud({ devMode, toast, onTurnOff }) {
  const [fps, setFps] = useState(60);

  useEffect(() => {
    if (!devMode) return undefined;
    const id = setInterval(() => {
      setFps(Math.round(sceneState.fps));
    }, 250);
    return () => clearInterval(id);
  }, [devMode]);

  if (!devMode && !toast) return null;

  return (
    <div
      className="fixed bottom-24 right-4 z-[60] flex max-w-[calc(100vw-32px)] flex-col items-end gap-2 md:bottom-4"
      role="status"
      aria-live="polite"
    >
      {toast && (
        <div className="rounded-[14px] border border-[#FF3D7F] bg-[#0C1030] px-4 py-2.5 text-sm font-semibold text-white">
          {toast}
        </div>
      )}

      {devMode && (
        <div className="flex items-center gap-3 rounded-[14px] border border-[#FF3D7F] bg-[#0C1030]/95 px-4 py-2 text-white backdrop-blur-sm">
          <div className="font-mono text-xs leading-tight">
            <div className="font-semibold text-[#FF3D7F]">Developer mode</div>
            <div className="text-white/85">
              {fps} fps · {sceneState.section}
            </div>
          </div>
          <button
            type="button"
            onClick={onTurnOff}
            className="pressable min-h-[44px] rounded-[12px] bg-[#FF3D7F] px-3.5 text-xs font-semibold text-white hover:bg-[#e12f6e]"
          >
            Turn off
          </button>
        </div>
      )}
    </div>
  );
}
