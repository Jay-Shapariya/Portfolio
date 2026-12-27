import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { LuArrowUpRight, LuOrbit, LuSparkles } from "react-icons/lu";
import { profile } from "../data/profile";
import { getAppsForTech, stackLayers } from "../data/skills";
import TechIcon from "../components/TechIcon";
import AppDetailSheet from "../components/AppDetailSheet";
import { sceneState } from "../store/scene";

function StaticGlassStack({ activeLayerId, onSelectLayer }) {
  return (
    <div
      className="relative mx-auto flex h-[380px] w-full max-w-[380px] flex-col items-center justify-center gap-3"
      style={{ perspective: "1100px" }}
    >
      {stackLayers.map((layer, index) => {
        const active = layer.id === activeLayerId;
        return (
          <button
            key={layer.id}
            type="button"
            onClick={() => onSelectLayer(layer)}
            className="pressable flex w-full items-center justify-between rounded-[18px] border px-5 py-3 text-left transition-all duration-300"
            style={{
              background: active
                ? `linear-gradient(120deg, ${layer.accentSoft}, rgba(14,21,52,0.92))`
                : "rgba(14, 21, 52, 0.72)",
              borderColor: active ? layer.accent : "rgba(255,255,255,0.14)",
              transform: active
                ? "rotateX(14deg) translateZ(26px) scale(1.04)"
                : `rotateX(18deg) translateX(${(index - 2.5) * 4}px)`,
              boxShadow: active
                ? `0 18px 40px -12px ${layer.accentSoft}`
                : "none",
            }}
          >
            <div className="flex items-center gap-3">
              <span
                className="rounded-md px-2 py-0.5 font-mono text-[11px] font-bold"
                style={{
                  backgroundColor: active
                    ? layer.accent
                    : "rgba(255,255,255,0.1)",
                  color: "#FFFFFF",
                }}
              >
                {layer.layerTag}
              </span>
              <span className="font-display text-sm font-bold text-white">
                {layer.shortName}
              </span>
            </div>
            <span className="font-mono text-xs text-white/65">
              {layer.items.length} tech
            </span>
          </button>
        );
      })}
    </div>
  );
}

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
  const [showAllProofApps, setShowAllProofApps] = useState(false);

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
      setShowAllProofApps(false);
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
    setShowAllProofApps(false);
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
      -0.95,
      Math.min(0.95, dragRef.current.ry + dx * 0.006)
    );
    sceneState.stackDragX = Math.max(
      -0.4,
      Math.min(0.4, dragRef.current.rx + dy * 0.004)
    );
  };

  const handleDragEnd = () => {
    dragRef.current.active = false;
  };

  const totalSkills = useMemo(
    () => stackLayers.reduce((sum, l) => sum + l.items.length, 0),
    []
  );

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
      className="relative overflow-hidden bg-[#060A1D] py-24 text-white md:py-32"
    >
      {/* Dynamic atmospheric spotlight shifting to active layer accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 studio-grid-dark opacity-70"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-all duration-700"
        style={{
          background: `radial-gradient(48% 48% at 24% 48%, ${activeLayer.accentSoft} 0%, rgba(6, 10, 29, 0) 70%), radial-gradient(42% 40% at 84% 72%, rgba(56, 189, 248, 0.14) 0%, rgba(6, 10, 29, 0) 70%)`,
        }}
      />

      <div className="studio-container relative z-10">
        {/* Header row */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-[56ch]">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 font-mono text-xs font-medium text-[#00E5FF]">
              <LuOrbit className="h-3.5 w-3.5" aria-hidden="true" />
              <span>ARCHITECTURE & TOOLING · {totalSkills} TECHNOLOGIES</span>
            </span>
            <h2 className="display-section mt-4 text-white">
              Tech Stack, Layered in 3D
            </h2>
            <p className="mt-4 text-white/75">
              Every app I ship is composed across six engineering layers. Click
              any glowing 3D slab or tab below to inspect the tools powering my
              production builds — then open the real apps that use them.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Architecture layers"
            className="flex flex-wrap gap-1.5 rounded-[18px] border border-white/15 bg-white/[0.04] p-1.5 backdrop-blur-md"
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
                  className={`relative min-h-[42px] rounded-[13px] px-3.5 text-sm font-semibold transition-colors ${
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
                      className="absolute inset-0 rounded-[13px]"
                      style={{
                        backgroundColor: layer.accent,
                        boxShadow: `0 6px 20px -4px ${layer.accent}`,
                      }}
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5 whitespace-nowrap">
                    <span className="font-mono text-[10px] opacity-80">
                      {layer.layerTag}
                    </span>
                    <span>{layer.shortName}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main 2-column 3D lab + bento inspector */}
        <div className="mt-12 grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Left: Dedicated tall 3D isometric glass stack viewport */}
          <div className="lg:col-span-5">
            <div
              ref={slotRef}
              data-stack-stage
              onPointerDown={handleDragStart}
              className={`relative flex h-[430px] w-full select-none items-center justify-center rounded-[28px] border border-white/10 bg-white/[0.02] sm:h-[490px] lg:h-[540px] ${
                use3D ? "cursor-grab active:cursor-grabbing" : ""
              }`}
              style={{ touchAction: "pan-y" }}
            >
              {!use3D && (
                <StaticGlassStack
                  activeLayerId={activeLayerId}
                  onSelectLayer={handleSelectLayer}
                />
              )}

              {/* Corner telemetry markers */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-4 top-4 flex items-center gap-2 font-mono text-[11px] text-white/60"
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: activeLayer.accent }}
                />
                <span>
                  {activeLayer.layerTag} · {activeLayer.shortName.toUpperCase()}
                </span>
              </div>
              {use3D && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-4 inset-x-4 flex justify-center"
                >
                  <span className="rounded-full border border-white/15 bg-[#060A1D]/70 px-3 py-1 font-mono text-[11px] text-white/70 backdrop-blur-sm">
                    Drag to orbit · Click any slab
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Right: Glassmorphic bento inspector */}
          <div className="lg:col-span-7">
            <div className="rounded-[28px] border border-white/15 bg-white/[0.04] p-5 backdrop-blur-xl sm:p-8">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeLayer.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span
                          className="rounded-lg px-2.5 py-1 font-mono text-xs font-bold text-white"
                          style={{ backgroundColor: activeLayer.accent }}
                        >
                          {activeLayer.layerTag}
                        </span>
                        <h3 className="font-display text-2xl font-bold text-white sm:text-3xl">
                          {activeLayer.name}
                        </h3>
                      </div>
                      <p className="mt-2.5 text-sm leading-relaxed text-white/75 sm:text-base">
                        {activeLayer.description}
                      </p>
                    </div>
                  </div>

                  {/* Bento grid of tech items */}
                  <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {activeLayer.items.map((tech) => {
                      const isSelected = tech.name === selectedTechObj?.name;
                      const count = getAppsForTech(
                        tech.name,
                        tech.aliasOf
                      ).length;
                      return (
                        <button
                          key={tech.name}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => {
                            setSelectedTechName(tech.name);
                            setShowAllProofApps(false);
                          }}
                          className="pressable group flex flex-col justify-between rounded-[18px] border p-4 text-left transition-all duration-200"
                          style={{
                            backgroundColor: isSelected
                              ? activeLayer.accentSoft
                              : "rgba(255, 255, 255, 0.035)",
                            borderColor: isSelected
                              ? activeLayer.accent
                              : "rgba(255, 255, 255, 0.12)",
                            boxShadow: isSelected
                              ? `0 12px 30px -14px ${activeLayer.accent}`
                              : "none",
                          }}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className="inline-flex h-10 w-10 items-center justify-center rounded-[12px] border border-white/15 bg-[#060A1D]/70 text-white"
                              style={{
                                color: isSelected
                                  ? "#FFFFFF"
                                  : activeLayer.accent,
                              }}
                            >
                              <TechIcon name={tech.name} className="h-5 w-5" />
                            </span>
                            {count > 0 && (
                              <span
                                className="rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold"
                                style={{
                                  backgroundColor: isSelected
                                    ? "#FFFFFF"
                                    : "rgba(255,255,255,0.1)",
                                  color: isSelected ? "#060A1D" : "#FFFFFF",
                                }}
                              >
                                {count} {count === 1 ? "app" : "apps"}
                              </span>
                            )}
                          </div>

                          <div className="mt-3.5">
                            <div className="font-display text-base font-bold text-white">
                              {tech.name}
                            </div>
                            <p className="mt-0.5 text-xs leading-snug text-white/65">
                              {tech.role}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Interactive proof-of-work showcase shelf */}
                  <div className="mt-7 border-t border-white/10 pt-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm text-white/80">
                        {taggedApps.length > 0 ? (
                          <>
                            Shipped apps built with{" "}
                            <span
                              className="font-semibold"
                              style={{ color: activeLayer.accent }}
                            >
                              {selectedTechObj?.name}
                            </span>
                            {selectedTechObj?.aliasOf && (
                              <span className="text-white/55">
                                {" "}
                                (via {selectedTechObj.aliasOf})
                              </span>
                            )}
                          </>
                        ) : (
                          <>
                            <span
                              className="font-semibold"
                              style={{ color: activeLayer.accent }}
                            >
                              {selectedTechObj?.name}
                            </span>{" "}
                            is part of my daily engineering toolkit.
                          </>
                        )}
                      </span>
                      {taggedApps.length > 0 && (
                        <span className="font-mono text-xs text-white/55">
                          Click an app to inspect
                        </span>
                      )}
                    </div>

                    {taggedApps.length > 0 && (
                      <>
                        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                          {(showAllProofApps
                            ? taggedApps
                            : taggedApps.slice(0, 6)
                          ).map((app) => (
                            <button
                              key={`${selectedTechObj.name}-${app.id}`}
                              type="button"
                              onClick={() => setInspectedApp(app)}
                              className="pressable group flex items-center gap-3 rounded-[16px] border border-white/12 bg-[#060A1D]/75 p-2.5 text-left transition-colors hover:border-white/35"
                            >
                              <img
                                src={app.banner}
                                alt=""
                                width={80}
                                height={45}
                                loading="lazy"
                                className="h-11 w-16 shrink-0 rounded-[10px] object-cover"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="truncate font-display text-sm font-bold text-white">
                                  {app.title}
                                </div>
                                <div className="mt-0.5 flex items-center gap-1 text-[11px] text-white/60 group-hover:text-white/90">
                                  <span>Open details</span>
                                  <LuArrowUpRight
                                    className="h-3 w-3"
                                    aria-hidden="true"
                                  />
                                </div>
                              </div>
                            </button>
                          ))}
                        </div>
                        {taggedApps.length > 6 && (
                          <button
                            type="button"
                            onClick={() => setShowAllProofApps((prev) => !prev)}
                            className="pressable mt-4 inline-flex min-h-[40px] items-center rounded-[12px] border border-white/18 bg-white/5 px-4 text-xs font-semibold text-white/85 hover:bg-white/12"
                          >
                            {showAllProofApps
                              ? "Show fewer"
                              : `Show all ${taggedApps.length} apps`}
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Sleek AI & Modern Workflow Dock */}
        <div className="mt-10 flex flex-col gap-4 rounded-[24px] border border-white/12 bg-white/[0.03] px-5 py-5 backdrop-blur-md md:flex-row md:items-center md:justify-between md:px-7">
          <div className="flex items-center gap-2.5 shrink-0">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-[12px] bg-[#00E5FF]/15 text-[#00E5FF]">
              <LuSparkles className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <div className="font-display text-sm font-bold text-white">
                AI-Assisted Workflow
              </div>
              <div className="text-xs text-white/60">
                Daily copilots & creative tools
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {profile.aiTools.map((tool) => (
              <span
                key={tool}
                className="rounded-full border border-white/15 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-white/85 transition-colors hover:border-[#00E5FF]/50 hover:text-white"
              >
                {tool}
              </span>
            ))}
          </div>
        </div>
      </div>

      <AppDetailSheet
        app={inspectedApp}
        onClose={() => setInspectedApp(null)}
      />
    </section>
  );
}
