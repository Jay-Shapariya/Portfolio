import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { getAppMonogram } from "../data/projects";
import { profile } from "../data/profile";
import { getAppsForTech, stackLayers } from "../data/skills";
import TechIcon from "../components/TechIcon";
import AppDetailSheet from "../components/AppDetailSheet";
import { sceneState } from "../store/scene";

export default function Stack({
  use3D = false,
  activeLayerId: controlledLayerId,
  onSelectLayer: controlledSelectLayer,
}) {
  const slotRef = useRef(null);
  const dragRef = useRef({ active: false, x: 0, y: 0, ry: 0, rx: 0 });
  const [internalLayerId, setInternalLayerId] = useState(stackLayers[0].id);
  const activeLayerId = controlledLayerId ?? internalLayerId;
  const setActiveLayerId = controlledSelectLayer ?? setInternalLayerId;

  const activeLayer =
    stackLayers.find((layer) => layer.id === activeLayerId) || stackLayers[0];

  const [selectedTechName, setSelectedTechName] = useState(
    activeLayer.items[0].name
  );
  const [inspectedApp, setInspectedApp] = useState(null);

  const selectedTechObj =
    activeLayer.items.find((item) => item.name === selectedTechName) ||
    activeLayer.items.find(
      (item) => getAppsForTech(item.name, item.aliasOf).length > 0
    ) ||
    activeLayer.items[0];

  useEffect(() => {
    const exists = activeLayer.items.some(
      (item) => item.name === selectedTechName
    );
    if (!exists) {
      const firstWithApps = activeLayer.items.find(
        (item) => getAppsForTech(item.name, item.aliasOf).length > 0
      );
      setSelectedTechName((firstWithApps || activeLayer.items[0]).name);
    }
  }, [activeLayer, selectedTechName]);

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
    const firstWithApps = layer.items.find(
      (item) => getAppsForTech(item.name, item.aliasOf).length > 0
    );
    setSelectedTechName((firstWithApps || layer.items[0]).name);
  };

  const handleDragStart = (e) => {
    if (!use3D) return;
    dragRef.current = {
      active: true,
      x: e.clientX,
      y: e.clientY,
      ry: sceneState.stackDragY,
      rx: sceneState.stackDragX,
    };
  };

  const handleDragMove = (e) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    sceneState.stackDragY = Math.max(
      -0.8,
      Math.min(0.8, dragRef.current.ry + dx * 0.006)
    );
    sceneState.stackDragX = Math.max(
      -0.35,
      Math.min(0.35, dragRef.current.rx + dy * 0.004)
    );
  };

  const handleDragEnd = () => {
    dragRef.current.active = false;
  };

  const taggedApps = useMemo(
    () =>
      selectedTechObj
        ? getAppsForTech(selectedTechObj.name, selectedTechObj.aliasOf)
        : [],
    [selectedTechObj]
  );

  return (
    <section
      id="stack"
      data-nav-tone="light"
      onPointerMove={handleDragMove}
      onPointerUp={handleDragEnd}
      onPointerCancel={handleDragEnd}
      className="relative flex min-h-[100svh] items-center overflow-hidden bg-transparent py-16 text-white lg:h-[100svh] lg:py-0"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-all duration-700"
        style={{
          background: `radial-gradient(46% 52% at 24% 52%, ${activeLayer.accentSoft} 0%, rgba(12, 16, 48, 0) 72%)`,
        }}
      />

      <div className="studio-container relative z-[2] w-full pt-12 lg:pt-14">
        <div className="relative z-[3] flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <h2 className="display-section text-white">Tech stack</h2>

          <div
            role="tablist"
            aria-label="Architecture layers"
            className="flex flex-wrap gap-1 rounded-[16px] border border-white/15 bg-white/[0.04] p-1 max-sm:flex-nowrap max-sm:justify-between max-sm:gap-0.5"
          >
            {stackLayers.map((layer) => {
              const isActive = layer.id === activeLayerId;
              return (
                <button
                  key={layer.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSelectLayer(layer)}
                  className={`relative min-h-[38px] rounded-[12px] px-2.5 text-[11px] font-semibold transition-colors sm:px-3 sm:text-sm ${
                    isActive ? "text-white" : "text-white/70 hover:text-white"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="stack-active-pill"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 32,
                      }}
                      className="absolute inset-0 rounded-[12px]"
                      style={{ backgroundColor: layer.accent }}
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10 whitespace-nowrap">
                    {layer.shortName}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 1-screen desktop split: large 3D exploded slabs left, compact icon chips right */}
        <div className="mt-6 grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-6">
            <div
              ref={slotRef}
              data-stack-stage
              onPointerDown={handleDragStart}
              style={{ touchAction: "pan-y" }}
              className={`relative h-[310px] w-full select-none sm:h-[380px] lg:h-[460px] ${
                use3D ? "cursor-grab active:cursor-grabbing" : ""
              }`}
            >
              {!use3D && (
                <div className="flex h-full flex-col justify-center gap-2">
                  {stackLayers.map((layer) => {
                    const active = layer.id === activeLayerId;
                    return (
                      <button
                        key={layer.id}
                        type="button"
                        onClick={() => handleSelectLayer(layer)}
                        className="flex items-center justify-between rounded-[14px] border px-4 py-2.5 text-left text-sm font-semibold"
                        style={{
                          borderColor: active
                            ? layer.accent
                            : "rgba(255,255,255,0.15)",
                          background: active
                            ? layer.accentSoft
                            : "rgba(255,255,255,0.04)",
                        }}
                      >
                        <span>
                          {layer.layerTag} · {layer.shortName}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="relative z-[2] lg:col-span-6">
            <h3 className="font-display text-2xl font-bold text-white">
              {activeLayer.name}
            </h3>

            {/* Small icon chips with names ONLY (no descriptions) */}
            <div className="mt-5 flex flex-wrap gap-2.5">
              {activeLayer.items.map((tech) => {
                const isSelected = tech.name === selectedTechObj?.name;
                return (
                  <button
                    key={tech.name}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedTechName(tech.name)}
                    className="pressable inline-flex min-h-[42px] items-center gap-2 rounded-[12px] border px-3.5 text-sm font-medium transition-colors"
                    style={{
                      backgroundColor: isSelected
                        ? activeLayer.accent
                        : "rgba(255,255,255,0.06)",
                      borderColor: isSelected
                        ? activeLayer.accent
                        : "rgba(255,255,255,0.15)",
                      color: "#FFFFFF",
                    }}
                  >
                    <TechIcon name={tech.name} className="h-4 w-4 shrink-0" />
                    <span>{tech.name}</span>
                  </button>
                );
              })}
            </div>

            {/* Row of app icons using selected technology */}
            <div className="mt-7 border-t border-white/[0.12] pt-5">
              <div className="text-xs font-medium text-white/65">
                {taggedApps.length > 0
                  ? `Used in ${taggedApps.length} ${taggedApps.length === 1 ? "app" : "apps"}`
                  : "Part of daily toolkit"}
              </div>
              {taggedApps.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {taggedApps.map((app) => (
                    <button
                      key={`${selectedTechObj.name}-${app.id}`}
                      type="button"
                      title={app.title}
                      aria-label={`Inspect ${app.title}`}
                      onClick={() => setInspectedApp(app)}
                      className="pressable inline-flex h-12 w-12 items-center justify-center rounded-[13px] border border-white/20 font-display text-xs font-bold shadow-md transition-transform hover:scale-105"
                      style={{
                        backgroundColor: app.accent,
                        color:
                          app.accent === "#F7941D" ? "#0C1030" : "#FFFFFF",
                      }}
                    >
                      {getAppMonogram(app.title)}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quiet one-line AI tools note */}
        <p className="relative z-[2] mt-4 max-w-none text-xs text-white/60">
          AI tools: {profile.aiTools.join(", ")}.
        </p>
      </div>

      <AppDetailSheet
        app={inspectedApp}
        onClose={() => setInspectedApp(null)}
      />
    </section>
  );
}
