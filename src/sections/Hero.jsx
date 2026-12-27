import { useEffect, useRef } from "react";
import { LuArrowDown, LuCalendar, LuFileText, LuSparkles } from "react-icons/lu";
import { FaGithub, FaLinkedin } from "react-icons/fa6";
import { heroLayers, profile } from "../data/profile";
import { trackEvent } from "../hooks/useAnalytics";
import { sceneState } from "../store/scene";

function LayerFace({ layerId }) {
  switch (layerId) {
    case "background":
      return (
        <div className="flex h-full w-full flex-col justify-end rounded-[24px] bg-[#1422B8] p-3 text-white/70">
          <div className="mx-auto h-1 w-16 rounded-full bg-white/40" />
        </div>
      );
    case "appbar":
      return (
        <div className="flex h-full w-full items-start rounded-[24px] border border-white/25 bg-white/10 p-3">
          <div className="flex w-full items-center justify-between rounded-[14px] bg-[#080D24]/90 px-3 py-2 text-xs font-semibold text-white">
            <span>{profile.name}</span>
            <span className="h-2 w-2 rounded-full bg-[#3DDC84]" />
          </div>
        </div>
      );
    case "profile":
      return (
        <div className="flex h-full w-full items-center rounded-[24px] border border-white/20 bg-white/10 p-2.5">
          <div className="mt-2 flex w-full items-center gap-2.5 rounded-[14px] bg-white p-2.5 text-[#080D24]">
            <img
              src={profile.avatar || profile.portrait}
              alt="Jay Shapariya"
              width={40}
              height={40}
              className="h-10 w-10 shrink-0 rounded-full object-cover"
            />
            <div className="min-w-0">
              <div className="font-display text-xs font-bold leading-tight">
                {profile.name}
              </div>
              <div className="text-[10px] leading-tight text-[#080D24]/75">
                {profile.role}
              </div>
            </div>
          </div>
        </div>
      );
    case "list":
      return (
        <div className="flex h-full w-full flex-col justify-center gap-2 rounded-[24px] border border-white/20 bg-white/10 p-3 pt-16">
          {["Flutter", "React Native", "Android"].map((skill) => (
            <div
              key={skill}
              className="flex items-center justify-between rounded-[12px] bg-[#F1F4FA] px-3 py-2 text-xs font-semibold text-[#080D24]"
            >
              <span>{skill}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#1C2DE0]" />
            </div>
          ))}
        </div>
      );
    case "button":
      return (
        <div className="flex h-full w-full items-end justify-end rounded-[24px] border border-white/20 bg-white/5 p-4">
          <span className="rounded-[14px] bg-gradient-to-r from-[#FF3D7F] to-[#7C3AED] px-3.5 py-2 text-xs font-semibold text-white">
            Hire me
          </span>
        </div>
      );
    default:
      return null;
  }
}

function PhoneLoadingOutline({ progress = 0 }) {
  const perimeter = 900;
  const pct = Math.max(8, Math.min(100, progress || 18));
  const offset = perimeter - (perimeter * pct) / 100;

  return (
    <div
      className="flex h-full w-full flex-col items-center justify-center gap-3"
      aria-label="Loading 3D phone"
    >
      <svg
        width="176"
        height="340"
        viewBox="0 0 176 340"
        fill="none"
        className="overflow-visible"
      >
        <rect
          x="12"
          y="12"
          width="152"
          height="316"
          rx="28"
          stroke="rgba(255,255,255,0.2)"
          strokeWidth="2"
        />
        <rect
          x="12"
          y="12"
          width="152"
          height="316"
          rx="28"
          stroke="#00E5FF"
          strokeWidth="2.5"
          strokeDasharray={perimeter}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 220ms ease-out" }}
        />
        <rect
          x="64"
          y="26"
          width="48"
          height="10"
          rx="5"
          fill="rgba(255,255,255,0.35)"
        />
      </svg>
      <span className="font-mono text-xs text-white/80">
        {Math.round(pct)}%
      </span>
    </div>
  );
}

export default function Hero({
  use3D = false,
  stageReady = false,
  loadProgress = 0,
  selectedLayerId = "profile",
  onSelectLayer,
  onLayerTap,
}) {
  const stageSlotRef = useRef(null);
  const dragRef = useRef({ active: false, x: 0, y: 0, ry: 0, rx: 0 });
  const activeLayer =
    heroLayers.find((layer) => layer.id === selectedLayerId) || heroLayers[0];

  useEffect(() => {
    const updateSlot = () => {
      if (!stageSlotRef.current) return;
      const r = stageSlotRef.current.getBoundingClientRect();
      sceneState.heroSlotRect = {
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

  const handlePointerMove = (e) => {
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = (e.clientY / window.innerHeight) * 2 - 1;
    sceneState.pointerX = nx;
    sceneState.pointerY = ny;

    if (dragRef.current.active) {
      const dx = e.clientX - dragRef.current.x;
      const dy = e.clientY - dragRef.current.y;
      // Full 360° free horizontal spin so users can inspect the machined rear camera module!
      sceneState.dragRotationY = dragRef.current.ry + dx * 0.009;
      sceneState.dragRotationX = Math.max(
        -0.55,
        Math.min(0.55, dragRef.current.rx + dy * 0.005)
      );
    }
  };

  const handleDragStart = (e) => {
    if (!use3D) return;
    sceneState.draggingHero = true;
    dragRef.current = {
      active: true,
      x: e.clientX,
      y: e.clientY,
      ry: sceneState.dragRotationY,
      rx: sceneState.dragRotationX,
    };
  };

  const handleDragEnd = () => {
    dragRef.current.active = false;
    sceneState.draggingHero = false;
  };

  return (
    <section
      id="hero"
      data-nav-tone="light"
      onPointerMove={handlePointerMove}
      onPointerUp={handleDragEnd}
      onPointerCancel={handleDragEnd}
      className="relative flex min-h-[100svh] items-center overflow-hidden pb-[calc(88px+env(safe-area-inset-bottom))] pt-24 text-white lg:pb-14"
      style={{
        backgroundColor: "#0D1768",
        backgroundImage:
          "radial-gradient(64% 62% at 74% 50%, rgba(59, 82, 255, 0.72) 0%, rgba(28, 45, 224, 0.45) 42%, rgba(6, 10, 29, 0.96) 100%), radial-gradient(40% 42% at 14% 18%, rgba(0, 229, 255, 0.2) 0%, rgba(6, 10, 29, 0) 70%)",
      }}
    >
      {/* Subtle architectural blueprint grid overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 studio-grid-dark opacity-70"
      />

      <div className="studio-container relative z-10 grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8">
        {/* Left column: bold typography & clear CTAs */}
        <div className="lg:col-span-7">
          <div className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-medium text-white/95 backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-[#3DDC84] shadow-[0_0_12px_#3DDC84]" />
            <span>{profile.availability}</span>
          </div>

          <h1 className="display-hero text-white">
            <span className="block">{profile.firstName}</span>
            <span className="block bg-gradient-to-r from-white via-[#DDE6FF] to-[#00E5FF] bg-clip-text text-transparent">
              {profile.lastName}
            </span>
          </h1>

          <p className="mt-4 font-mono text-xs tracking-wide text-[#00E5FF]/90 sm:text-sm">
            {profile.tagline}
          </p>

          <p className="mt-5 max-w-[50ch] text-[1.0625rem] leading-[1.65] text-white/85 sm:text-lg">
            {profile.heroLine}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#apps"
              onClick={() => trackEvent("hero_connect_click")}
              className="pressable inline-flex min-h-[50px] items-center gap-2 rounded-[14px] bg-white px-6 text-sm font-semibold text-[#0D1768] no-underline shadow-[0_14px_34px_-12px_rgba(0,229,255,0.6)] hover:bg-[#F1F4FA]"
            >
              <span>Explore the apps</span>
              <LuArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>

            <a
              href={profile.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent("hero_resume_view")}
              className="pressable inline-flex min-h-[50px] items-center gap-2 rounded-[14px] border border-white/30 bg-white/10 px-6 text-sm font-semibold text-white no-underline backdrop-blur-md hover:bg-white/20"
            >
              <LuFileText className="h-4 w-4" aria-hidden="true" />
              <span>View resume</span>
            </a>

            <a
              href="#about"
              className="pressable inline-flex min-h-[50px] items-center gap-2 rounded-[14px] px-4 text-sm font-medium text-white/85 underline underline-offset-4 hover:text-white"
            >
              <span>About me</span>
            </a>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <a
              href={profile.calendlyUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent("hero_meet_click")}
              className="pressable inline-flex min-h-[44px] items-center gap-2 rounded-[12px] border border-white/15 bg-white/5 px-3.5 text-sm font-medium text-white/90 no-underline hover:bg-white/15"
            >
              <LuCalendar className="h-4 w-4 text-[#00E5FF]" aria-hidden="true" />
              <span>Schedule a call</span>
            </a>

            <div className="flex items-center gap-2">
              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Jay Shapariya on LinkedIn"
                onClick={() =>
                  trackEvent("hero_social_click", { platform: "linkedin" })
                }
                className="pressable inline-flex h-11 w-11 items-center justify-center rounded-[12px] border border-white/20 bg-white/10 text-white no-underline hover:bg-white/20"
              >
                <FaLinkedin className="h-5 w-5" aria-hidden="true" />
              </a>
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Jay Shapariya on GitHub"
                onClick={() =>
                  trackEvent("hero_social_click", { platform: "github" })
                }
                className="pressable inline-flex h-11 w-11 items-center justify-center rounded-[12px] border border-white/20 bg-white/10 text-white no-underline hover:bg-white/20"
              >
                <FaGithub className="h-5 w-5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* Right column: 3D hardware teardown anchor + glass widget code inspector */}
        <div className="lg:col-span-5">
          <div className="mx-auto flex w-full max-w-[460px] flex-col items-center">
            <div
              ref={stageSlotRef}
              data-hero-stage
              onPointerDown={handleDragStart}
              className={`relative h-[350px] w-full select-none sm:h-[410px] lg:h-[440px] ${
                use3D ? "cursor-grab active:cursor-grabbing" : ""
              }`}
              style={{
                perspective: "1200px",
                touchAction: "pan-y",
              }}
              aria-hidden={use3D ? "true" : undefined}
            >
              {use3D ? (
                !stageReady && <PhoneLoadingOutline progress={loadProgress} />
              ) : (
                <>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-1 left-1/2 h-10 w-56 -translate-x-1/2 rounded-full bg-[#060A1D]/60 blur-xl"
                  />
                  {heroLayers.map((layer, index) => {
                    const isSelected = layer.id === selectedLayerId;
                    const shiftX = (index - 2) * 24;
                    const shiftY = (2 - index) * 22 + (isSelected ? -10 : 0);
                    const z = index * 24 + (isSelected ? 18 : 0);
                    return (
                      <div
                        key={layer.id}
                        aria-hidden="true"
                        onClick={() => onLayerTap?.(layer.id)}
                        onMouseEnter={() => onSelectLayer?.(layer.id)}
                        className="absolute left-1/2 top-1/2 h-[270px] w-[184px] cursor-pointer rounded-[26px] border-2 bg-transparent p-0 text-left transition-all duration-300 ease-studio sm:h-[296px] sm:w-[198px]"
                        style={{
                          borderColor: isSelected
                            ? "var(--bounds)"
                            : "rgba(255,255,255,0.22)",
                          transform: `translate(-50%, -50%) translate3d(${shiftX}px, ${shiftY}px, ${z}px) rotateX(10deg) rotateY(-28deg)`,
                          zIndex: isSelected ? 20 : index + 1,
                        }}
                      >
                        <LayerFace layerId={layer.id} />
                      </div>
                    );
                  })}
                </>
              )}
            </div>

            {/* Interactive widget layer pills */}
            <div
              className="mt-2 flex flex-wrap justify-center gap-1.5"
              role="group"
              aria-label="Inspect UI layer code"
            >
              {heroLayers.map((layer) => {
                const isSelected = layer.id === selectedLayerId;
                return (
                  <button
                    key={layer.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onLayerTap?.(layer.id)}
                    onMouseEnter={() => onSelectLayer?.(layer.id)}
                    className={`pressable min-h-[40px] rounded-[11px] border px-3 text-xs font-semibold backdrop-blur-md ${
                      isSelected
                        ? "border-[#FF3D7F] bg-[#080D24]/88 text-white shadow-[0_6px_18px_-6px_rgba(255,61,127,0.75)]"
                        : "border-white/20 bg-white/10 text-white/85 hover:bg-white/20"
                    }`}
                  >
                    {layer.name}
                  </button>
                );
              })}
            </div>

            {/* Frosted glass code inspector HUD */}
            <div className="mt-3 w-full rounded-[16px] border border-white/18 bg-[#060A1D]/76 px-4 py-3 text-left backdrop-blur-xl">
              <div className="flex items-center justify-between gap-2 text-xs text-white/75">
                <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                  <LuSparkles
                    className="h-3.5 w-3.5 text-[#00E5FF]"
                    aria-hidden="true"
                  />
                  <span>{activeLayer.name}</span>
                </span>
                <span className="font-mono text-[11px] text-[#00E5FF]">
                  {activeLayer.draws}
                </span>
              </div>
              <pre className="mt-1.5 whitespace-pre-wrap break-words text-[11px] leading-relaxed text-[#E4EBFF] sm:text-xs">
                <code>{activeLayer.code}</code>
              </pre>
            </div>

            <p className="mt-2.5 text-center font-mono text-[11px] text-white/70">
              {profile.heroHint}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
