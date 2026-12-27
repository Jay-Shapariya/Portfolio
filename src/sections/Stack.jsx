import { useEffect, useMemo, useRef, useState } from "react";
import { getAppMonogram } from "../data/projects";
import { profile } from "../data/profile";
import { getAppsForTech, stackLayers } from "../data/skills";
import TechIcon from "../components/TechIcon";
import { sceneState } from "../store/scene";

export default function Stack({
  use3D = false,
  activeLayerId: controlledLayerId,
  onSelectLayer: controlledSelectLayer,
}) {
  const slotRef = useRef(null);
  const [internalLayerId, setInternalLayerId] = useState(stackLayers[0].id);
  const activeLayerId = controlledLayerId ?? internalLayerId;
  const setActiveLayerId = controlledSelectLayer ?? setInternalLayerId;

  const activeLayer =
    stackLayers.find((layer) => layer.id === activeLayerId) || stackLayers[0];

  const [selectedTech, setSelectedTech] = useState(activeLayer.items[0]);

  // Keep selected technology valid when switching layers via 3D click.
  useEffect(() => {
    if (!activeLayer.items.includes(selectedTech)) {
      const withApps = activeLayer.items.find(
        (item) => getAppsForTech(item).length > 0
      );
      setSelectedTech(withApps || activeLayer.items[0]);
    }
  }, [activeLayer, selectedTech]);

  useEffect(() => {
    const updateSlot = () => {
      if (!slotRef.current) return;
      const r = slotRef.current.getBoundingClientRect();
      sceneState.stackSlotRect = {
        left: r.left,
        top: r.top,
        width: r.width,
        height: r.height,
      };
    };

    updateSlot();
    window.addEventListener("scroll", updateSlot, { passive: true });
    window.addEventListener("resize", updateSlot);
    return () => {
      window.removeEventListener("scroll", updateSlot);
      window.removeEventListener("resize", updateSlot);
    };
  }, []);

  const handleSelectLayer = (layer) => {
    setActiveLayerId(layer.id);
    const withApps = layer.items.find((item) => getAppsForTech(item).length > 0);
    setSelectedTech(withApps || layer.items[0]);
  };

  const taggedApps = useMemo(
    () => (selectedTech ? getAppsForTech(selectedTech) : []),
    [selectedTech]
  );

  return (
    <section
      id="stack"
      data-nav-tone="light"
      className="bg-[#0C1030] py-20 text-white md:py-28"
      style={{
        backgroundImage:
          "radial-gradient(52% 52% at 24% 52%, rgba(36, 54, 232, 0.25) 0%, rgba(12, 16, 48, 0) 70%)",
      }}
    >
      <div className="studio-container relative z-10">
        <div className="max-w-[58ch]">
          <h2 className="display-section text-white">
            The phone, taken apart again
          </h2>
          <p className="mt-4 text-white/80">
            Select a layer to inspect its technologies, then pick a technology
            to see the apps that ship with it.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
          {/* Left: 3D exploded 6-layer phone slot + accessible layer selector buttons */}
          <div className="lg:col-span-5">
            {use3D && (
              <div
                ref={slotRef}
                data-stack-stage
                aria-hidden="true"
                className="mb-6 mt-2 h-[330px] w-full sm:h-[380px]"
              />
            )}

            <div
              role="tablist"
              aria-label="Architecture layers"
              aria-orientation="vertical"
              className="flex flex-col gap-2"
            >
              {stackLayers.map((layer, index) => {
                const isActive = layer.id === activeLayerId;
                return (
                  <button
                    key={layer.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleSelectLayer(layer)}
                    className={`pressable flex min-h-[52px] w-full items-center justify-between gap-4 rounded-[14px] border px-4 py-2.5 text-left transition-all duration-300 ease-studio ${
                      isActive
                        ? "border-[#FF3D7F] bg-[#2436E8] text-white"
                        : "border-white/15 bg-white/5 text-white/85 hover:border-white/35 hover:bg-white/10"
                    }`}
                    style={{
                      transform: isActive
                        ? "translateX(12px)"
                        : `translateX(${index * 2}px)`,
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs text-white/90">
                        L{stackLayers.length - index}
                      </span>
                      <span className="font-display text-base font-bold">
                        {layer.name}
                      </span>
                    </div>
                    <span className="text-xs text-white/75">
                      {layer.items.length} items
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: technologies in layer + proof apps */}
          <div className="rounded-[28px] border border-white/15 bg-white/[0.04] p-6 sm:p-8 lg:col-span-7">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-2xl font-bold text-white">
                {activeLayer.name}
              </h3>
              <p className="text-sm text-white/75">{activeLayer.description}</p>
            </div>

            <div className="mt-6 flex flex-wrap gap-2.5">
              {activeLayer.items.map((tech) => {
                const isSelected = tech === selectedTech;
                const count = getAppsForTech(tech).length;
                return (
                  <button
                    key={tech}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedTech(tech)}
                    className={`pressable inline-flex min-h-[44px] items-center gap-2 rounded-[14px] border px-3.5 text-sm font-medium ${
                      isSelected
                        ? "border-[#FF3D7F] bg-white text-[#0C1030]"
                        : "border-white/20 bg-white/10 text-white hover:border-white/45 hover:bg-white/15"
                    }`}
                  >
                    <TechIcon name={tech} />
                    <span>{tech}</span>
                    {count > 0 && (
                      <span
                        className={`rounded-md px-1.5 py-0.5 font-mono text-xs ${
                          isSelected
                            ? "bg-[#2436E8] text-white"
                            : "bg-white/15 text-white/85"
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-8 border-t border-white/15 pt-6">
              <div className="text-sm text-white/80">
                {taggedApps.length > 0 ? (
                  <>
                    Apps using{" "}
                    <span className="font-semibold text-white">
                      {selectedTech}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="font-semibold text-white">
                      {selectedTech}
                    </span>{" "}
                    is part of my toolkit.
                  </>
                )}
              </div>

              {taggedApps.length > 0 && (
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {taggedApps.map((app) => (
                    <div
                      key={`${selectedTech}-${app.id}`}
                      className="flex items-center gap-3 rounded-[14px] border border-white/15 bg-[#0C1030]/60 p-3"
                    >
                      <span
                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] font-display text-xs font-bold"
                        style={{
                          backgroundColor: app.accent,
                          color:
                            app.accent === "#F7941D" ? "#0C1030" : "#FFFFFF",
                        }}
                        aria-hidden="true"
                      >
                        {getAppMonogram(app.title)}
                      </span>
                      <span className="min-w-0 truncate text-sm font-medium text-white">
                        {app.title}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <p className="mt-10 text-sm text-white/75">{profile.aiToolsNote}</p>
      </div>
    </section>
  );
}
