import { useMemo, useRef, useState } from "react";
import {
  LuArrowUpRight,
  LuChevronLeft,
  LuChevronRight,
  LuLayoutGrid,
  LuOrbit,
} from "react-icons/lu";
import { filterOptions, getStoreCounts, otherApps } from "../data/projects";
import AppDetailSheet from "../components/AppDetailSheet";

export default function AllApps() {
  const [filter, setFilter] = useState("All");
  const [viewMode, setViewMode] = useState("ring"); // ring | grid
  const [ringIndex, setRingIndex] = useState(0);
  const [selectedApp, setSelectedApp] = useState(null);
  const dragStartRef = useRef(null);

  const counts = useMemo(() => getStoreCounts(), []);

  const visibleApps = useMemo(() => {
    if (filter === "All") return otherApps;
    return otherApps.filter((app) => app.techStack.includes(filter));
  }, [filter]);

  const safeIdx =
    visibleApps.length > 0
      ? ((ringIndex % visibleApps.length) + visibleApps.length) %
        visibleApps.length
      : 0;

  const spin = (delta) => {
    if (visibleApps.length <= 1) return;
    setRingIndex((prev) => prev + delta);
  };

  const handleFilterChange = (next) => {
    setFilter(next);
    setRingIndex(0);
  };

  const handleKeyDown = (e) => {
    if (viewMode !== "ring") return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      spin(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      spin(-1);
    }
  };

  const handlePointerDown = (e) => {
    if (e.target.closest("button, a")) return;
    dragStartRef.current = e.clientX;
  };
  const handlePointerUp = (e) => {
    if (dragStartRef.current === null) return;
    const dx = e.clientX - dragStartRef.current;
    dragStartRef.current = null;
    if (Math.abs(dx) > 42) {
      spin(dx < 0 ? 1 : -1);
    }
  };

  const cardCount = visibleApps.length;
  const angleStep = cardCount <= 6 ? 360 / Math.max(1, cardCount) : 58;
  const radiusDesktop = cardCount >= 5 ? 360 : 280;

  return (
    <section
      id="all-apps"
      data-nav-tone="dark"
      onKeyDown={handleKeyDown}
      tabIndex={-1}
      className="relative scroll-mt-16 overflow-hidden bg-transparent pb-14 pt-20 text-[#0C1030] focus:outline-none md:py-20"
    >
      <div className="studio-container relative z-10">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="display-section text-[#0C1030]">All apps</h2>
            <p className="mt-2 text-[#0C1030]/75">
              {counts.playStore} Google Play and {counts.appStore} App Store
              listings across {counts.totalApps} apps.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              className="flex flex-wrap gap-1.5"
              role="group"
              aria-label="Filter apps by technology"
            >
              {filterOptions.map((option) => {
                const active = option === filter;
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleFilterChange(option)}
                    className={`pressable min-h-[40px] rounded-[12px] border px-3.5 text-sm font-semibold ${
                      active
                        ? "border-[#0C1030] bg-[#0C1030] text-white"
                        : "border-[#0C1030]/15 bg-white text-[#0C1030] hover:border-[#2436E8]"
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() =>
                setViewMode((prev) => (prev === "ring" ? "grid" : "ring"))
              }
              className="pressable inline-flex min-h-[40px] items-center gap-1.5 rounded-[12px] border border-[#0C1030]/20 bg-white px-3.5 text-sm font-semibold text-[#0C1030] hover:border-[#2436E8]"
            >
              {viewMode === "ring" ? (
                <>
                  <LuLayoutGrid className="h-4 w-4" aria-hidden="true" />
                  <span>Grid view</span>
                </>
              ) : (
                <>
                  <LuOrbit className="h-4 w-4" aria-hidden="true" />
                  <span>Ring view</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* CSS 3D Spinning Card Ring */}
        {viewMode === "ring" && cardCount > 0 && (
          <div className="mt-10">
            <div
              onPointerDown={handlePointerDown}
              onPointerUp={handlePointerUp}
              style={{ perspective: "1300px", touchAction: "pan-y" }}
              className="relative mx-auto flex h-[380px] w-full max-w-[980px] cursor-grab items-center justify-center overflow-hidden active:cursor-grabbing sm:h-[410px]"
            >
              {visibleApps.map((app, idx) => {
                // Signed circular offset relative to active front card
                let rel = idx - safeIdx;
                if (rel > cardCount / 2) rel -= cardCount;
                if (rel < -cardCount / 2) rel += cardCount;
                const isVisible = Math.abs(rel) <= 2;
                if (!isVisible) return null;
                const isFront = rel === 0;
                const angleDeg = rel * angleStep;
                const rad = (angleDeg * Math.PI) / 180;
                const tx = Math.sin(rad) * radiusDesktop;
                const tz = Math.cos(rad) * radiusDesktop - radiusDesktop;
                const scale = isFront ? 1 : Math.max(0.7, 0.88 - Math.abs(rel) * 0.1);
                const opacity = isFront
                  ? 1
                  : Math.abs(rel) === 1
                    ? 0.56
                    : 0;

                return (
                  <article
                    key={app.id}
                    onClick={() => {
                      if (isFront) setSelectedApp(app);
                      else setRingIndex(idx);
                    }}
                    className={`absolute flex w-[280px] cursor-pointer flex-col overflow-hidden rounded-[22px] border bg-white text-left shadow-xl sm:w-[330px] ${
                      isFront
                        ? "border-[#2436E8]/60 shadow-[0_24px_60px_-20px_rgba(12,16,48,0.42)]"
                        : "border-[#0C1030]/10"
                    }`}
                    style={{
                      transform: `translate3d(${tx}px, 0, ${tz}px) rotateY(${-angleDeg * 0.48}deg) scale(${scale})`,
                      opacity,
                      zIndex: 20 - Math.abs(rel),
                      transition:
                        "transform 520ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease",
                    }}
                  >
                    <img
                      src={app.banner}
                      alt={`${app.title} preview`}
                      width={app.bannerWidth}
                      height={app.bannerHeight}
                      loading="lazy"
                      className="block aspect-[1280/714] h-auto w-full object-cover"
                    />
                    <div className="flex flex-1 flex-col p-4">
                      <h3 className="font-display text-lg font-bold text-[#0C1030]">
                        {app.title}
                      </h3>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {app.techStack.slice(0, 3).map((tech) => (
                          <span
                            key={`${app.id}-${tech}`}
                            className="rounded-md bg-[#EEF1F8] px-2 py-0.5 text-xs font-medium text-[#0C1030]/85"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedApp(app);
                        }}
                        className="pressable mt-3 inline-flex min-h-[38px] items-center gap-1 self-start text-sm font-semibold text-[#2436E8] hover:underline"
                      >
                        <span>Details</span>
                        <LuArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {cardCount > 1 && (
              <div className="mt-2 flex items-center justify-center gap-3">
                <button
                  type="button"
                  aria-label="Previous app"
                  onClick={() => spin(-1)}
                  className="pressable inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#0C1030]/15 bg-white text-[#0C1030] hover:border-[#2436E8]"
                >
                  <LuChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                {cardCount <= 8 ? (
                  <div className="flex items-center gap-1.5">
                    {visibleApps.map((app, i) => (
                      <button
                        key={app.id}
                        type="button"
                        aria-label={`Show ${app.title}`}
                        onClick={() => setRingIndex(i)}
                        className={`h-2 rounded-full transition-all ${
                          i === safeIdx
                            ? "w-6 bg-[#2436E8]"
                            : "w-2 bg-[#0C1030]/25"
                        }`}
                      />
                    ))}
                  </div>
                ) : (
                  <span className="min-w-[64px] text-center text-sm font-semibold text-[#0C1030]/75">
                    {safeIdx + 1} / {cardCount}
                  </span>
                )}
                <button
                  type="button"
                  aria-label="Next app"
                  onClick={() => spin(1)}
                  className="pressable inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#0C1030]/15 bg-white text-[#0C1030] hover:border-[#2436E8]"
                >
                  <LuChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Quick-scan Grid View */}
        {viewMode === "grid" && (
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleApps.map((app) => (
              <article
                key={app.id}
                className="flex flex-col overflow-hidden rounded-[22px] border border-[#0C1030]/10 bg-white shadow-sm transition-colors hover:border-[#2436E8]"
              >
                <img
                  src={app.banner}
                  alt={`${app.title} preview`}
                  width={app.bannerWidth}
                  height={app.bannerHeight}
                  loading="lazy"
                  className="block aspect-[1280/714] h-auto w-full object-cover"
                />
                <div className="flex flex-1 flex-col p-4">
                  <h3 className="font-display text-lg font-bold text-[#0C1030]">
                    {app.title}
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {app.techStack.slice(0, 3).map((tech) => (
                      <span
                        key={`${app.id}-${tech}`}
                        className="rounded-md bg-[#EEF1F8] px-2 py-0.5 text-xs font-medium text-[#0C1030]/85"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedApp(app)}
                    className="pressable mt-auto inline-flex min-h-[38px] items-center gap-1 self-start pt-3 text-sm font-semibold text-[#2436E8] hover:underline"
                  >
                    <span>Details</span>
                    <LuArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <AppDetailSheet
        app={selectedApp}
        onClose={() => setSelectedApp(null)}
      />
    </section>
  );
}
