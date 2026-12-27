import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  LuBookOpen,
  LuBriefcase,
  LuChevronLeft,
  LuChevronRight,
  LuCreditCard,
  LuDumbbell,
  LuPause,
  LuPlay,
  LuShieldAlert,
  LuUtensils,
  LuUtensilsCrossed,
} from "react-icons/lu";
import { appsById, showcaseSlots } from "../data/projects";
import StoreLinks from "../components/StoreLinks";
import AppDetailSheet from "../components/AppDetailSheet";
import { scrollToPosition } from "../hooks/useSmoothScroll";
import { sceneState } from "../store/scene";

gsap.registerPlugin(ScrollTrigger);

const SLOT_ICONS = {
  eatbinary: LuUtensilsCrossed,
  "suraksha-setu": LuShieldAlert,
  "smart-card": LuCreditCard,
  "wetrain-ae": LuDumbbell,
  opsbinary: LuBriefcase,
  "eat-at-home": LuUtensils,
};

const AUTO_CYCLE_MS = 3500;

const MOMENT_LABELS = {
  "three-devices": "Send test order",
  "sos-rings": "Trigger SOS demo",
  "nfc-tap": "Tap NFC card",
  "incoming-call": "Simulate call",
};

function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mixColor(a, b, t) {
  const r = Math.round(a[0] + (b[0] - a[0]) * t);
  const g = Math.round(a[1] + (b[1] - a[1]) * t);
  const bl = Math.round(a[2] + (b[2] - a[2]) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

const BACKDROP_RGB = showcaseSlots.map((slot) => hexToRgb(slot.backdrop));

export default function Apps({ reducedMotion = false, onAppsStateChange }) {
  const outerRef = useRef(null);
  const stageRef = useRef(null);
  const slotRef = useRef(null);
  const skipSnapUntilRef = useRef(0);
  const swipeStartRef = useRef(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [subIndex, setSubIndex] = useState(0);
  const [screenIndex, setScreenIndex] = useState(0);
  const [autoPaused, setAutoPaused] = useState(false);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const [momentTrigger, setMomentTrigger] = useState(0);
  const [detailSlot, setDetailSlot] = useState(null);

  const count = showcaseSlots.length;
  const activeSlot = showcaseSlots[activeIndex];
  const slotApps = activeSlot.appIds.map((id) => appsById[id]);
  const safeSubIndex = subIndex < slotApps.length ? subIndex : 0;
  const currentApp = slotApps[safeSubIndex] || slotApps[0];
  const screens = (currentApp.screens || []).slice(0, 3);
  const hasRealScreen = screens.length > 0;
  const safeScreenIndex = screenIndex < screens.length ? screenIndex : 0;
  const isLightText = activeSlot.textTone === "light";

  // Track visibility of #apps so auto-cycling runs only while #apps is on screen
  useEffect(() => {
    const check = () => {
      if (!outerRef.current) return;
      const r = outerRef.current.getBoundingClientRect();
      setInView(r.top < window.innerHeight * 0.7 && r.bottom > window.innerHeight * 0.3);
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, []);

  // Automatic screen rotation (max 3 screens per app) — resets whenever screen/app changes manually
  useEffect(() => {
    if (
      reducedMotion ||
      autoPaused ||
      hoverPaused ||
      !inView ||
      screens.length <= 1
    ) {
      return undefined;
    }
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setScreenIndex((prev) => (prev + 1) % screens.length);
    }, AUTO_CYCLE_MS);
    return () => window.clearInterval(timer);
  }, [
    reducedMotion,
    autoPaused,
    hoverPaused,
    inView,
    screens.length,
    activeIndex,
    safeSubIndex,
    safeScreenIndex,
  ]);

  // Push live state up to Stage -> AppsStage3D
  useEffect(() => {
    onAppsStateChange?.({
      slotIndex: activeIndex,
      appId: currentApp.id,
      screenIndex: safeScreenIndex,
      momentType: activeSlot.specialMoment,
      momentTrigger,
    });
  }, [
    activeIndex,
    currentApp.id,
    safeScreenIndex,
    activeSlot.specialMoment,
    momentTrigger,
    onAppsStateChange,
  ]);

  // Keep DOM rect updated for 3D device placement
  useEffect(() => {
    const updateSlot = () => {
      if (!slotRef.current) return;
      const r = slotRef.current.getBoundingClientRect();
      sceneState.appsSlotRect = {
        left: r.left,
        top: r.top,
        width: r.width,
        height: r.height,
      };
    };

    updateSlot();
    const ro =
      typeof ResizeObserver !== "undefined" && slotRef.current
        ? new ResizeObserver(updateSlot)
        : null;
    if (ro && slotRef.current) ro.observe(slotRef.current);
    window.addEventListener("scroll", updateSlot, { passive: true });
    window.addEventListener("resize", updateSlot);
    return () => {
      ro?.disconnect();
      window.removeEventListener("scroll", updateSlot);
      window.removeEventListener("resize", updateSlot);
    };
  }, [activeIndex, currentApp.id]);

  useEffect(() => {
    if (reducedMotion || !outerRef.current) return undefined;

    const trigger = ScrollTrigger.create({
      trigger: outerRef.current,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      snap: {
        snapTo: (progress) => {
          if (performance.now() < skipSnapUntilRef.current) return progress;
          const step = 1 / (count - 1);
          return Math.round(progress / step) * step;
        },
        delay: 0.16,
        inertia: false,
        duration: { min: 0.2, max: 0.38 },
        ease: "power2.out",
      },
      onUpdate: (self) => {
        const p = self.progress * (count - 1);
        const low = Math.floor(p);
        const high = Math.min(count - 1, low + 1);
        const localT = p - low;
        const blended = mixColor(BACKDROP_RGB[low], BACKDROP_RGB[high], localT);

        if (stageRef.current) {
          stageRef.current.style.backgroundColor = blended;
        }
        // Keep the continuous body CSS variable seamlessly matched inside #apps!
        document.documentElement.style.setProperty("--bg-color", blended);

        const nearest = Math.round(p);
        sceneState.activeAppIndex = nearest;
        sceneState.backdropHex = showcaseSlots[nearest].backdrop;
        sceneState.textTone = showcaseSlots[nearest].textTone;

        setActiveIndex((prev) => {
          if (prev !== nearest) {
            setSubIndex(0);
            setScreenIndex(0);
          }
          return prev === nearest ? prev : nearest;
        });
      },
    });

    return () => trigger.kill();
  }, [count, reducedMotion]);

  const jumpToApp = useCallback(
    (index) => {
      const clamped = Math.max(0, Math.min(count - 1, index));
      setActiveIndex(clamped);
      setSubIndex(0);
      setScreenIndex(0);
      if (!outerRef.current || reducedMotion) return;
      const top =
        outerRef.current.getBoundingClientRect().top + window.scrollY;
      const maxScroll = Math.max(
        0,
        outerRef.current.offsetHeight - window.innerHeight
      );
      let targetY = top + (maxScroll * clamped) / Math.max(1, count - 1);
      if (clamped === 0) targetY = top + 4;
      else if (clamped === count - 1) targetY = top + Math.max(4, maxScroll - 4);
      skipSnapUntilRef.current = performance.now() + 900;
      scrollToPosition(targetY, { duration: 0.5 });
    },
    [count, reducedMotion]
  );

  const cycleScreen = (delta) => {
    if (screens.length > 1) {
      setScreenIndex((prev) => (prev + delta + screens.length) % screens.length);
    } else if (slotApps.length > 1) {
      setSubIndex((prev) => (prev + delta + slotApps.length) % slotApps.length);
      setScreenIndex(0);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      if (screens.length > 1 || slotApps.length > 1) cycleScreen(1);
      else if (activeIndex < count - 1) jumpToApp(activeIndex + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      if (screens.length > 1 || slotApps.length > 1) cycleScreen(-1);
      else if (activeIndex > 0) jumpToApp(activeIndex - 1);
    }
  };

  const handleSwipeStart = (e) => {
    if (screens.length <= 1) return;
    swipeStartRef.current = e.clientX;
  };
  const handleSwipeEnd = (e) => {
    if (screens.length <= 1 || swipeStartRef.current === null) return;
    const dx = e.clientX - swipeStartRef.current;
    swipeStartRef.current = null;
    if (Math.abs(dx) > 40) {
      cycleScreen(dx < 0 ? 1 : -1);
    }
  };

  const detailApps = detailSlot
    ? detailSlot.appIds.map((id) => appsById[id])
    : [];

  const mutedText = isLightText ? "text-white/85" : "text-[#0C1030]/80";
  const tagClass = isLightText
    ? "border-white/25 bg-white/15 text-white"
    : "border-[#0C1030]/20 bg-[#0C1030]/10 text-[#0C1030]";
  const outlineBtnClass = isLightText
    ? "border-white/35 bg-white/10 text-white hover:bg-white/20"
    : "border-[#0C1030]/30 bg-white/40 text-[#0C1030] hover:bg-white/70";
  const momentLabel =
    hasRealScreen && activeSlot.specialMoment
      ? MOMENT_LABELS[activeSlot.specialMoment]
      : null;

  return (
    <section
      id="apps"
      ref={outerRef}
      aria-label="Featured apps"
      onKeyDown={handleKeyDown}
      tabIndex={-1}
      className="relative focus:outline-none"
      style={{ height: reducedMotion ? "auto" : `${count * 72}svh` }}
    >
      <div
        ref={stageRef}
        data-nav-tone={activeSlot.textTone}
        className="sticky top-0 flex h-[100svh] flex-col overflow-hidden transition-colors duration-300"
        style={{
          backgroundColor: activeSlot.backdrop,
          color: activeSlot.textColor,
        }}
      >
        {/* Big soft blurred banner plane far behind the 3D device */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        >
          <img
            src={currentApp.banner}
            alt=""
            className="h-full w-full scale-[1.22] object-cover opacity-[0.22] transition-all duration-700"
            style={{ filter: "blur(42px)" }}
          />
          <div
            className="absolute inset-0"
            style={{
              background: isLightText
                ? "radial-gradient(56% 56% at 68% 48%, rgba(255,255,255,0.12) 0%, rgba(0,0,0,0.18) 100%)"
                : "radial-gradient(56% 56% at 68% 48%, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0.08) 100%)",
            }}
          />
        </div>

        {/* Desktop & Mobile layout */}
        <div className="studio-container relative z-[2] flex h-full min-h-0 flex-1 flex-col justify-between pb-[calc(78px+env(safe-area-inset-bottom))] pt-[72px] lg:justify-center lg:pb-8 lg:pt-[76px]">
          <div className="grid min-h-0 flex-1 grid-cols-1 items-center gap-4 lg:grid-cols-12 lg:gap-8">
            {/* Desktop left info column */}
            <div className="hidden lg:col-span-5 lg:block">
              {/* App icon tabs showing full names (replaces EB, SS, 360, UA) */}
              <div
                className="mb-6 flex flex-wrap gap-2"
                role="tablist"
                aria-label="Featured apps"
              >
                {showcaseSlots.map((slot, i) => {
                  const Icon = SLOT_ICONS[slot.id] || LuPlay;
                  const isActive = i === activeIndex;
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => jumpToApp(i)}
                      className={`pressable inline-flex min-h-[38px] items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all ${
                        isActive
                          ? isLightText
                            ? "border-white bg-white text-[#0C1030]"
                            : "border-[#0C1030] bg-[#0C1030] text-white"
                          : isLightText
                            ? "border-white/25 bg-white/10 text-white hover:bg-white/20"
                            : "border-[#0C1030]/20 bg-white/30 text-[#0C1030] hover:bg-white/55"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span className="whitespace-nowrap">{slot.title}</span>
                    </button>
                  );
                })}
              </div>

              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeSlot.id}
                  initial={{ opacity: 0, x: 28 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -28 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                >
                  <h2
                    className="font-display text-[clamp(2.4rem,4.4vw,4rem)] font-bold leading-[1.02] tracking-[-0.025em]"
                    style={{ color: activeSlot.textColor }}
                  >
                    {activeSlot.title}
                  </h2>

                  <p className={`mt-3 text-lg leading-snug ${mutedText}`}>
                    {activeSlot.oneLine}
                  </p>

                  {/* Suite sub-app toggle (e.g. Go / Hub / Signage, Customer / Host) */}
                  {slotApps.length > 1 && (
                    <div className="mt-4 flex flex-wrap gap-1.5" role="tablist">
                      {slotApps.map((sub, i) => (
                        <button
                          key={sub.id}
                          type="button"
                          role="tab"
                          aria-selected={i === safeSubIndex}
                          onClick={() => {
                            setSubIndex(i);
                            setScreenIndex(0);
                          }}
                          className={`pressable min-h-[38px] rounded-[11px] border px-3 text-xs font-semibold ${
                            i === safeSubIndex
                              ? isLightText
                                ? "border-white bg-white text-[#0C1030]"
                                : "border-[#0C1030] bg-[#0C1030] text-white"
                              : outlineBtnClass
                          }`}
                        >
                          {sub.shortTitle || sub.title}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* At most 4 tags */}
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {activeSlot.techStack.slice(0, 4).map((tech) => (
                      <span
                        key={`${activeSlot.id}-${tech}`}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${tagClass}`}
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  {/* Store buttons with text labels ("Google Play", "App Store") */}
                  <div className="mt-5">
                    <StoreLinks
                      projectTitle={currentApp.title}
                      links={currentApp.links}
                      tone={activeSlot.textTone}
                      showLabels
                    />
                  </div>

                  {/* Action row: 3D special moment trigger + Details */}
                  <div className="mt-5 flex flex-wrap items-center gap-2.5">
                    {momentLabel && (
                      <button
                        type="button"
                        onClick={() => setMomentTrigger((n) => n + 1)}
                        className={`pressable inline-flex min-h-[44px] items-center gap-2 rounded-[14px] px-4 text-sm font-semibold ${
                          isLightText
                            ? "bg-[#3DDC84] text-[#0C1030] hover:brightness-105"
                            : "bg-[#0C1030] text-white hover:bg-[#1a2252]"
                        }`}
                      >
                        <LuPlay className="h-4 w-4" aria-hidden="true" />
                        <span>{momentLabel}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setDetailSlot(activeSlot)}
                      className={`pressable inline-flex min-h-[44px] items-center gap-2 rounded-[14px] border px-4 text-sm font-semibold ${outlineBtnClass}`}
                    >
                      <LuBookOpen className="h-4 w-4" aria-hidden="true" />
                      <span>Read more</span>
                    </button>
                  </div>

                  {activeSlot.id === "suraksha-setu" && (
                    <p className={`mt-2.5 text-xs ${mutedText}`}>
                      Demo only, no alert is sent.
                    </p>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Right 7 cols (desktop) / Top 55svh (mobile): 3D device stage slot */}
            <div
              className="flex min-h-0 w-full flex-col items-center justify-center lg:col-span-7"
              onMouseEnter={() => setHoverPaused(true)}
              onMouseLeave={() => setHoverPaused(false)}
            >
              <div
                ref={slotRef}
                data-apps-stage
                onPointerDown={handleSwipeStart}
                onPointerUp={handleSwipeEnd}
                style={{ touchAction: "pan-y" }}
                className={`relative flex h-[40svh] max-h-full w-full items-center justify-center lg:h-[70svh] ${
                  screens.length > 1 ? "cursor-grab active:cursor-grabbing" : ""
                }`}
              >
                {!hasRealScreen ? (
                  <div className="flex max-h-full w-full max-w-[560px] flex-col items-center gap-3 px-2">
                    <img
                      src={currentApp.banner}
                      alt={`${currentApp.title} preview banner`}
                      width={currentApp.bannerWidth}
                      height={currentApp.bannerHeight}
                      className="block aspect-[1280/714] h-auto max-h-[38svh] w-full rounded-[22px] border border-[#0C1030]/15 object-cover shadow-2xl lg:max-h-[54svh]"
                    />
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        isLightText
                          ? "bg-white/15 text-white/90"
                          : "bg-[#0C1030]/10 text-[#0C1030]/80"
                      }`}
                    >
                      Needs raw screenshot
                    </span>
                  </div>
                ) : (
                  reducedMotion && (
                    <img
                      src={screens[safeScreenIndex]}
                      alt={`${currentApp.title} screen ${safeScreenIndex + 1}`}
                      className="max-h-full w-auto rounded-[28px] shadow-2xl"
                    />
                  )
                )}
              </div>

              {/* Screen controls: auto-cycle dots + Prev / Next + Pause/Play (desktop & mobile) */}
              {screens.length > 1 && (
                <div className="mt-2 flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Previous screen"
                    onClick={() => cycleScreen(-1)}
                    className={`pressable inline-flex h-8 w-8 items-center justify-center rounded-full border lg:h-9 lg:w-9 ${outlineBtnClass}`}
                  >
                    <LuChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <div className="flex items-center gap-1.5" role="group" aria-label="App screenshots">
                    {screens.map((s, idx) => {
                      const active = idx === safeScreenIndex;
                      return (
                        <button
                          key={s}
                          type="button"
                          aria-label={`Screen ${idx + 1} of ${screens.length}`}
                          aria-pressed={active}
                          onClick={() => setScreenIndex(idx)}
                          className={`relative h-2 overflow-hidden rounded-full transition-all ${
                            active
                              ? isLightText
                                ? "w-8 bg-white/35"
                                : "w-8 bg-[#0C1030]/25"
                              : isLightText
                                ? "w-2 bg-white/40 hover:bg-white/65"
                                : "w-2 bg-[#0C1030]/35 hover:bg-[#0C1030]/55"
                          }`}
                        >
                          {active && (
                            <motion.span
                              key={`${currentApp.id}-${safeScreenIndex}-${autoPaused || hoverPaused}`}
                              initial={{
                                scaleX:
                                  autoPaused || hoverPaused || reducedMotion
                                    ? 1
                                    : 0,
                              }}
                              animate={{ scaleX: 1 }}
                              transition={{
                                duration:
                                  autoPaused || hoverPaused || reducedMotion
                                    ? 0.2
                                    : AUTO_CYCLE_MS / 1000,
                                ease: "linear",
                              }}
                              style={{ transformOrigin: "left center" }}
                              className={`block h-full w-full ${
                                isLightText ? "bg-white" : "bg-[#0C1030]"
                              }`}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    aria-label="Next screen"
                    onClick={() => cycleScreen(1)}
                    className={`pressable inline-flex h-8 w-8 items-center justify-center rounded-full border lg:h-9 lg:w-9 ${outlineBtnClass}`}
                  >
                    <LuChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={autoPaused ? "Resume auto slideshow" : "Pause auto slideshow"}
                    aria-pressed={autoPaused}
                    onClick={() => setAutoPaused((p) => !p)}
                    className={`pressable inline-flex h-8 w-8 items-center justify-center rounded-full border lg:h-9 lg:w-9 ${outlineBtnClass}`}
                  >
                    {autoPaused ? (
                      <LuPlay className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <LuPause className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Mobile compact bottom sheet */}
          <div className="shrink-0 rounded-[24px] bg-[#EEF1F8] p-4 text-[#0C1030] shadow-xl lg:hidden">
            <div className="mb-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                {showcaseSlots.map((slot, i) => (
                  <button
                    key={slot.id}
                    type="button"
                    aria-label={slot.title}
                    onClick={() => jumpToApp(i)}
                    className="inline-flex h-7 items-center px-0.5"
                  >
                    <span
                      className={`block h-1.5 rounded-full transition-all ${
                        i === activeIndex
                          ? "w-5 bg-[#2436E8]"
                          : "w-1.5 bg-[#0C1030]/30"
                      }`}
                    />
                  </button>
                ))}
              </div>
              {momentLabel && (
                <button
                  type="button"
                  onClick={() => setMomentTrigger((n) => n + 1)}
                  className="pressable inline-flex items-center gap-1 rounded-full bg-[#2436E8] px-3 py-1 text-[11px] font-semibold text-white"
                >
                  <LuPlay className="h-3 w-3" aria-hidden="true" />
                  <span>{momentLabel}</span>
                </button>
              )}
            </div>

            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h2 className="truncate font-display text-xl font-bold leading-tight">
                  {activeSlot.title}
                </h2>
                <p className="mt-0.5 truncate text-xs text-[#0C1030]/75">
                  {activeSlot.oneLine}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailSlot(activeSlot)}
                aria-label="Read more"
                className="pressable inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[#0C1030]/15 bg-white text-[#0C1030]"
              >
                <LuBookOpen className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <StoreLinks
                projectTitle={currentApp.title}
                links={currentApp.links}
                tone="dark"
                showLabels
                compact
              />
            </div>
            {activeSlot.id === "suraksha-setu" && (
              <p className="mt-1.5 text-[11px] text-[#0C1030]/65">
                Demo only, no alert is sent.
              </p>
            )}
          </div>
        </div>
      </div>

      <AppDetailSheet
        app={detailSlot ? detailApps[0] : null}
        subtitle={detailSlot?.subtitle}
        extraApps={detailApps.length > 1 ? detailApps : undefined}
        onClose={() => setDetailSlot(null)}
      />
    </section>
  );
}
