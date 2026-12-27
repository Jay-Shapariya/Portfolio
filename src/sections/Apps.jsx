import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { LuBookOpen, LuChevronLeft, LuChevronRight } from "react-icons/lu";
import { appsById, showcaseSlots } from "../data/projects";
import StoreLinks from "../components/StoreLinks";
import TiltPanel from "../components/TiltPanel";
import AppDetailSheet from "../components/AppDetailSheet";
import SpecialMoments from "../components/SpecialMoments";
import { scrollToPosition } from "../hooks/useSmoothScroll";
import { sceneState } from "../store/scene";

gsap.registerPlugin(ScrollTrigger);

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

/* ---------- Static stacked fallback (prefers-reduced-motion) ---------- */
function StaticShowcaseBand({ slot, index, onOpenDetail }) {
  const slotApps = slot.appIds.map((id) => appsById[id]);
  const [subIndex, setSubIndex] = useState(0);
  const currentApp = slotApps[subIndex] || slotApps[0];
  const isLightText = slot.textTone === "light";
  const mutedText = isLightText ? "text-white/85" : "text-[#0C1030]/80";

  return (
    <article
      id={`app-${slot.id}`}
      data-nav-tone={slot.textTone}
      className="relative flex min-h-[76svh] items-center py-20"
      style={{
        backgroundColor: slot.backdrop,
        color: slot.textColor,
      }}
    >
      <div className="studio-container grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="mb-4 flex items-center gap-3">
            <span
              className={`inline-flex h-10 w-10 items-center justify-center rounded-[12px] font-display text-sm font-bold ${
                isLightText
                  ? "bg-white text-[#0C1030]"
                  : "bg-[#0C1030] text-white"
              }`}
              aria-hidden="true"
            >
              {slot.iconLabel}
            </span>
            <span className={`font-mono text-xs ${mutedText}`}>
              {String(index + 1).padStart(2, "0")} /{" "}
              {String(showcaseSlots.length).padStart(2, "0")}
            </span>
          </div>

          <h2 className="display-section" style={{ color: slot.textColor }}>
            {slot.title}
          </h2>
          {slot.subtitle && (
            <p className={`mt-1.5 text-lg font-medium ${mutedText}`}>
              {slot.subtitle}
            </p>
          )}
          <p className={`mt-4 text-[1.0625rem] leading-[1.6] ${mutedText}`}>
            {slot.oneLine}
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            {slot.techStack.map((tech) => (
              <span
                key={`${slot.id}-${tech}`}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                  isLightText
                    ? "border-white/25 bg-white/15 text-white"
                    : "border-[#0C1030]/20 bg-[#0C1030]/10 text-[#0C1030]"
                }`}
              >
                {tech}
              </span>
            ))}
          </div>

          <div className="mt-6 space-y-3">
            {slotApps.map((sub) => (
              <div key={sub.id}>
                {slotApps.length > 1 && (
                  <div className={`mb-1 text-xs font-semibold ${mutedText}`}>
                    {sub.title}
                    {sub.deviceType !== "phone" && ` (${sub.deviceType})`}
                  </div>
                )}
                <StoreLinks
                  projectTitle={sub.title}
                  links={sub.links}
                  tone={slot.textTone}
                />
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onOpenDetail(slot)}
            className={`pressable mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-[14px] border bg-transparent px-4 text-sm font-semibold ${
              isLightText
                ? "border-white/40 text-white hover:bg-white/15"
                : "border-[#0C1030]/35 text-[#0C1030] hover:bg-[#0C1030]/10"
            }`}
          >
            <LuBookOpen className="h-4 w-4" aria-hidden="true" />
            <span>Read more</span>
          </button>
        </div>

        <div className="lg:col-span-7">
          {slotApps.length > 1 && (
            <div className="mb-4 flex flex-wrap gap-2" role="tablist">
              {slotApps.map((sub, i) => (
                <button
                  key={sub.id}
                  type="button"
                  role="tab"
                  aria-selected={i === subIndex}
                  onClick={() => setSubIndex(i)}
                  className={`pressable min-h-[44px] rounded-[14px] border px-4 text-sm font-semibold ${
                    i === subIndex
                      ? isLightText
                        ? "border-white bg-white text-[#0C1030]"
                        : "border-[#0C1030] bg-[#0C1030] text-white"
                      : isLightText
                        ? "border-white/30 bg-white/10 text-white"
                        : "border-[#0C1030]/25 bg-[#0C1030]/10 text-[#0C1030]"
                  }`}
                >
                  {sub.shortTitle || sub.title}
                </button>
              ))}
            </div>
          )}

          <div className="overflow-hidden rounded-[24px] border border-black/15">
            <img
              src={currentApp.banner}
              alt={`${currentApp.title} showcase banner`}
              width={currentApp.bannerWidth}
              height={currentApp.bannerHeight}
              loading="lazy"
              className="block h-auto w-full object-cover"
            />
          </div>

          {slot.specialMoment && (
            <div className="mt-4">
              <SpecialMoments
                moment={slot.specialMoment}
                textTone={slot.textTone}
              />
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

/* ---------- Pinned interactive showcase ---------- */
export default function Apps({ reducedMotion = false }) {
  const outerRef = useRef(null);
  const stageRef = useRef(null);
  const flipTimerRef = useRef(null);
  const swipeStartRef = useRef(null);
  const slideSwipeRef = useRef(null);
  const skipSnapUntilRef = useRef(0);

  const [activeIndex, setActiveIndex] = useState(0);
  const [displayedIndex, setDisplayedIndex] = useState(0);
  const [subIndex, setSubIndex] = useState(0);
  const [flipAngle, setFlipAngle] = useState(0);
  const [slideDir, setSlideDir] = useState(1);
  const [detailSlot, setDetailSlot] = useState(null);

  const count = showcaseSlots.length;
  const activeSlot = showcaseSlots[activeIndex];
  const shownSlot = showcaseSlots[displayedIndex];
  const shownApps = shownSlot.appIds.map((id) => appsById[id]);
  const safeSubIndex = subIndex < shownApps.length ? subIndex : 0;
  const currentApp = shownApps[safeSubIndex] || shownApps[0];
  const isLightText = activeSlot.textTone === "light";

  // Trigger a 360° Y-flip on the showcase panel and swap its texture at 180° (back facing camera).
  useEffect(() => {
    if (activeIndex === displayedIndex) return undefined;
    setFlipAngle((prev) => prev + 360);
    setSubIndex(0);
    clearTimeout(flipTimerRef.current);
    flipTimerRef.current = setTimeout(() => {
      setDisplayedIndex(activeIndex);
    }, 290);
    return () => clearTimeout(flipTimerRef.current);
  }, [activeIndex, displayedIndex]);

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
        delay: 0.18,
        inertia: false,
        duration: { min: 0.22, max: 0.42 },
        ease: "power2.out",
      },
      onUpdate: (self) => {
        const p = self.progress * (count - 1);
        const low = Math.floor(p);
        const high = Math.min(count - 1, low + 1);
        const localT = p - low;

        // Blend studio backdrop smoothly directly on the DOM (zero React state per scroll frame).
        if (stageRef.current) {
          stageRef.current.style.backgroundColor = mixColor(
            BACKDROP_RGB[low],
            BACKDROP_RGB[high],
            localT
          );
        }

        const nearest = Math.round(p);
        sceneState.activeAppIndex = nearest;
        sceneState.backdropHex = showcaseSlots[nearest].backdrop;
        sceneState.textTone = showcaseSlots[nearest].textTone;

        setActiveIndex((prev) => (prev === nearest ? prev : nearest));
      },
    });

    return () => trigger.kill();
  }, [count, reducedMotion]);

  const jumpToApp = useCallback(
    (index) => {
      const clamped = Math.max(0, Math.min(count - 1, index));
      if (!outerRef.current) return;
      const top =
        outerRef.current.getBoundingClientRect().top + window.scrollY;
      const maxScroll = Math.max(
        0,
        outerRef.current.offsetHeight - window.innerHeight
      );
      let targetY = top + (maxScroll * clamped) / Math.max(1, count - 1);
      // Keep the very first and last stops strictly inside #apps so we never overshoot into Assemble or All Apps.
      if (clamped === 0) targetY = top + 4;
      else if (clamped === count - 1) targetY = top + Math.max(4, maxScroll - 4);

      skipSnapUntilRef.current = performance.now() + 950;
      setActiveIndex(clamped);
      scrollToPosition(targetY, { duration: 0.55 });
    },
    [count]
  );

  const cycleSub = (delta) => {
    if (shownApps.length <= 1) return;
    setSlideDir(delta >= 0 ? 1 : -1);
    setSubIndex((prev) => (prev + delta + shownApps.length) % shownApps.length);
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowRight") {
      if (shownApps.length > 1) {
        e.preventDefault();
        cycleSub(1);
      } else if (activeIndex < count - 1) {
        e.preventDefault();
        jumpToApp(activeIndex + 1);
      }
    } else if (e.key === "ArrowLeft") {
      if (shownApps.length > 1) {
        e.preventDefault();
        cycleSub(-1);
      } else if (activeIndex > 0) {
        e.preventDefault();
        jumpToApp(activeIndex - 1);
      }
    }
  };

  const handleSheetTouchStart = (e) => {
    swipeStartRef.current = e.touches[0].clientX;
  };
  const handleSheetTouchEnd = (e) => {
    if (swipeStartRef.current === null) return;
    const dx = e.changedTouches[0].clientX - swipeStartRef.current;
    swipeStartRef.current = null;
    if (Math.abs(dx) > 48) {
      jumpToApp(activeIndex + (dx < 0 ? 1 : -1));
    }
  };

  const handleSlidePointerDown = (e) => {
    slideSwipeRef.current = e.clientX;
  };
  const handleSlidePointerUp = (e) => {
    if (slideSwipeRef.current === null) return;
    const dx = e.clientX - slideSwipeRef.current;
    slideSwipeRef.current = null;
    if (Math.abs(dx) > 44 && shownApps.length > 1) {
      cycleSub(dx < 0 ? 1 : -1);
    }
  };

  const detailApps = detailSlot
    ? detailSlot.appIds.map((id) => appsById[id])
    : [];

  if (reducedMotion) {
    return (
      <section id="apps" aria-label="Featured apps">
        {showcaseSlots.map((slot, index) => (
          <StaticShowcaseBand
            key={slot.id}
            slot={slot}
            index={index}
            onOpenDetail={setDetailSlot}
          />
        ))}
        <AppDetailSheet
          app={detailSlot ? detailApps[0] : null}
          subtitle={detailSlot?.subtitle}
          extraApps={detailApps.length > 1 ? detailApps : undefined}
          onClose={() => setDetailSlot(null)}
        />
      </section>
    );
  }

  const mutedText = isLightText ? "text-white/85" : "text-[#0C1030]/80";
  const tagClass = isLightText
    ? "border-white/25 bg-white/15 text-white"
    : "border-[#0C1030]/20 bg-[#0C1030]/10 text-[#0C1030]";
  const readMoreClass = isLightText
    ? "border-white/40 text-white hover:bg-white/15"
    : "border-[#0C1030]/35 text-[#0C1030] hover:bg-[#0C1030]/10";

  return (
    <section
      id="apps"
      ref={outerRef}
      aria-label="Featured apps"
      onKeyDown={handleKeyDown}
      tabIndex={-1}
      className="relative focus:outline-none"
      style={{ height: `${count * 76}svh` }}
    >
      <div
        ref={stageRef}
        data-nav-tone={activeSlot.textTone}
        className="sticky top-0 flex h-[100svh] flex-col overflow-hidden transition-colors duration-300"
        style={{
          backgroundColor: activeSlot.backdrop,
          color: activeSlot.textColor,
          backgroundImage: isLightText
            ? "radial-gradient(52% 54% at 72% 48%, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0) 70%)"
            : "radial-gradient(52% 54% at 72% 48%, rgba(255,255,255,0.44) 0%, rgba(255,255,255,0) 70%)",
        }}
      >
        <div className="studio-container flex flex-1 min-h-0 flex-col justify-between gap-3 pb-[calc(78px+env(safe-area-inset-bottom))] pt-[74px] lg:justify-center lg:gap-0 lg:pb-6 lg:pt-[72px]">
          <div className="grid min-h-0 flex-1 grid-cols-1 items-center gap-4 lg:grid-cols-12 lg:gap-10">
            {/* Desktop left text column (hidden on <lg where bottom sheet takes over) */}
            <div className="hidden lg:col-span-5 lg:block">
              <div className="mb-4 flex items-center gap-2" role="tablist" aria-label="Featured apps">
                {showcaseSlots.map((slot, i) => {
                  const isActive = i === activeIndex;
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={slot.title}
                      onClick={() => jumpToApp(i)}
                      className={`pressable inline-flex h-11 min-w-[44px] items-center justify-center rounded-[12px] border px-2 font-display text-xs font-bold ${
                        isActive
                          ? isLightText
                            ? "border-white bg-white text-[#0C1030]"
                            : "border-[#0C1030] bg-[#0C1030] text-white"
                          : isLightText
                            ? "border-white/25 bg-white/10 text-white hover:bg-white/20"
                            : "border-[#0C1030]/20 bg-[#0C1030]/5 text-[#0C1030] hover:bg-[#0C1030]/10"
                      }`}
                    >
                      {slot.iconLabel}
                    </button>
                  );
                })}
              </div>

              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeSlot.id}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -24 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                >
                  <h2
                    className="font-display text-[clamp(2rem,3.8vw,3.5rem)] font-bold leading-[1.04] tracking-[-0.02em]"
                    style={{ color: activeSlot.textColor }}
                  >
                    {activeSlot.title}
                  </h2>
                  {activeSlot.subtitle && (
                    <p className={`mt-1 text-base font-medium ${mutedText}`}>
                      {activeSlot.subtitle}
                    </p>
                  )}

                  <p className={`mt-3 text-[1rem] leading-[1.55] ${mutedText}`}>
                    {activeSlot.oneLine}
                  </p>

                  <div className="mt-3.5 flex flex-wrap gap-1.5">
                    {activeSlot.techStack.map((tech) => (
                      <span
                        key={`${activeSlot.id}-${tech}`}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${tagClass}`}
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  {/* Store buttons */}
                  <div className="mt-4">
                    {activeSlot.appIds.length > 1 ? (
                      <div className="flex flex-wrap items-center gap-2.5">
                        {activeSlot.appIds.map((id) => {
                          const sub = appsById[id];
                          return (
                            <StoreLinks
                              key={sub.id}
                              projectTitle={sub.title}
                              links={sub.links}
                              tone={activeSlot.textTone}
                              prefix={sub.shortTitle || sub.title}
                            />
                          );
                        })}
                      </div>
                    ) : (
                      <StoreLinks
                        projectTitle={appsById[activeSlot.appIds[0]].title}
                        links={appsById[activeSlot.appIds[0]].links}
                        tone={activeSlot.textTone}
                      />
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setDetailSlot(activeSlot)}
                      className={`pressable inline-flex min-h-[44px] items-center gap-2 rounded-[14px] border bg-transparent px-4 text-sm font-semibold ${readMoreClass}`}
                    >
                      <LuBookOpen className="h-4 w-4" aria-hidden="true" />
                      <span>Read more</span>
                    </button>
                    <a
                      href="#all-apps"
                      className={`pressable inline-flex min-h-[44px] items-center gap-1.5 rounded-[14px] px-3 text-sm font-medium underline underline-offset-4 ${mutedText}`}
                    >
                      <span>View all apps</span>
                    </a>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Showcase visual stage (top ~50svh on mobile, right 7 cols on desktop) */}
            <div
              className="flex flex-col items-center justify-center lg:col-span-7"
              style={{ touchAction: "pan-y" }}
              onPointerDown={handleSlidePointerDown}
              onPointerUp={handleSlidePointerUp}
            >
              {/* Multi-app slide selector */}
              {shownApps.length > 1 && (
                <div className="mb-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => cycleSub(-1)}
                    aria-label="Previous app in suite"
                    className={`pressable inline-flex h-11 w-11 items-center justify-center rounded-[12px] border ${readMoreClass}`}
                  >
                    <LuChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <div className="flex flex-wrap justify-center gap-1.5" role="tablist">
                    {shownApps.map((sub, i) => {
                      const sel = i === safeSubIndex;
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          role="tab"
                          aria-selected={sel}
                          onClick={() => {
                            setSlideDir(i > safeSubIndex ? 1 : -1);
                            setSubIndex(i);
                          }}
                          className={`pressable min-h-[44px] rounded-[12px] border px-3 text-xs font-semibold ${
                            sel
                              ? isLightText
                                ? "border-white bg-white text-[#0C1030]"
                                : "border-[#0C1030] bg-[#0C1030] text-white"
                              : isLightText
                                ? "border-white/30 bg-white/10 text-white"
                                : "border-[#0C1030]/25 bg-[#0C1030]/5 text-[#0C1030]"
                          }`}
                        >
                          {sub.shortTitle || sub.title}
                        </button>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    onClick={() => cycleSub(1)}
                    aria-label="Next app in suite"
                    className={`pressable inline-flex h-11 w-11 items-center justify-center rounded-[12px] border ${readMoreClass}`}
                  >
                    <LuChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              )}

              {/* Tilted 16:9 banner panel sized cleanly to viewport height so nothing clips on shorter laptops */}
              <div
                className="w-full max-w-[min(660px,100%)]"
                style={{ perspective: "1400px" }}
              >
                <div
                  className="mx-auto w-full lg:max-w-[calc(44svh*1.79)]"
                  style={{
                    transform: `rotateY(${flipAngle}deg)`,
                    transition: "transform 600ms cubic-bezier(0.22, 1, 0.36, 1)",
                    transformStyle: "preserve-3d",
                  }}
                >
                  <TiltPanel maxTilt={5}>
                    <div
                      className={`overflow-hidden rounded-[24px] border ${
                        isLightText
                          ? "border-white/25 bg-black/15"
                          : "border-[#0C1030]/15 bg-white/40"
                      }`}
                    >
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.img
                          key={currentApp.id}
                          src={currentApp.banner}
                          alt={`${currentApp.title} showcase banner`}
                          width={currentApp.bannerWidth}
                          height={currentApp.bannerHeight}
                          loading="lazy"
                          initial={{ opacity: 0, x: slideDir * 24 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: slideDir * -24 }}
                          transition={{
                            duration: 0.24,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="block h-auto max-h-[36svh] w-full object-contain sm:max-h-[42svh] lg:max-h-none lg:object-cover"
                        />
                      </AnimatePresence>
                    </div>
                  </TiltPanel>
                </div>

                {activeSlot.specialMoment && (
                  <div className="mt-4 hidden lg:block">
                    <SpecialMoments
                      moment={activeSlot.specialMoment}
                      textTone={activeSlot.textTone}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Mobile bottom sheet (swipe sideways to change app) */}
          <div
            onTouchStart={handleSheetTouchStart}
            onTouchEnd={handleSheetTouchEnd}
            style={{ touchAction: "pan-y" }}
            className="shrink-0 rounded-[24px] border border-[#0C1030]/10 bg-[#EEF1F8] p-4 text-[#0C1030] sm:rounded-[28px] sm:p-5 lg:hidden"
          >
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-0.5">
                {showcaseSlots.map((slot, i) => (
                  <button
                    key={slot.id}
                    type="button"
                    aria-label={slot.title}
                    onClick={() => jumpToApp(i)}
                    className="inline-flex h-11 min-w-[28px] items-center justify-center rounded-full"
                  >
                    <span
                      className={`block h-2 rounded-full transition-all ${
                        i === activeIndex
                          ? "w-6 bg-[#2436E8]"
                          : "w-2 bg-[#0C1030]/35"
                      }`}
                    />
                  </button>
                ))}
              </div>
              <span className="font-mono text-xs text-[#0C1030]/65">
                Swipe to switch
              </span>
            </div>

            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="font-display text-2xl font-bold leading-tight">
                  {activeSlot.title}
                </h2>
                <p className="mt-1 text-sm text-[#0C1030]/80">
                  {activeSlot.oneLine}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailSlot(activeSlot)}
                aria-label="Read more"
                className="pressable inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] border border-[#0C1030]/20 bg-white text-[#0C1030]"
              >
                <LuBookOpen className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div
              data-lenis-prevent
              className="mt-3 max-h-[24svh] overflow-y-auto overscroll-contain"
            >
              <StoreLinks
                projectTitle={currentApp.title}
                links={currentApp.links}
                tone="dark"
                prefix={
                  shownApps.length > 1
                    ? currentApp.shortTitle || currentApp.title
                    : undefined
                }
              />
            </div>
          </div>
        </div>
      </div>

      <AppDetailSheet
        app={detailSlot ? detailApps[0] : null}
        subtitle={detailSlot?.subtitle}
        extraApps={detailApps.length > 1 ? detailApps : undefined}
        specialMoment={detailSlot?.specialMoment}
        onClose={() => setDetailSlot(null)}
      />
    </section>
  );
}
