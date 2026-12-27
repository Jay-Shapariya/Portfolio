import { useEffect, useRef } from "react";
import { LuArrowDown, LuCalendar, LuFileText, LuLayers } from "react-icons/lu";
import { FaGithub, FaLinkedin } from "react-icons/fa6";
import { heroLayers, profile } from "../data/profile";
import { trackEvent } from "../hooks/useAnalytics";
import { sceneState } from "../store/scene";

function highlightFlutterLine(code) {
  const parts = code.split(/('[^']*'|\b(?:Scaffold|AppBar|ProfileCard|ListView|FAB|FloatingActionButton|Text|Tile)\b|\b(?:backgroundColor|body|title|name|exp|city|children|onPressed|extended|map)\b)/g);
  return parts.map((part, i) => {
    if (!part) return null;
    if (part.startsWith("'")) {
      return (
        <span key={i} className="text-[#3DDC84]">
          {part}
        </span>
      );
    }
    if (
      /^(Scaffold|AppBar|ProfileCard|ListView|FAB|FloatingActionButton|Text|Tile)$/.test(
        part
      )
    ) {
      return (
        <span key={i} className="text-[#7DD3FC]">
          {part}
        </span>
      );
    }
    if (
      /^(backgroundColor|body|title|name|exp|city|children|onPressed|extended|map)$/.test(
        part
      )
    ) {
      return (
        <span key={i} className="text-[#FDE68A]">
          {part}
        </span>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

export default function Hero({
  use3D = false,
  teardown = false,
  onToggleTeardown,
  selectedLayerId = "profile",
  onSelectLayer,
}) {
  const dragRef = useRef({ active: false, x: 0, y: 0, ry: 0, rx: 0 });
  const swipeStartRef = useRef(null);
  const labelGroupRefs = useRef({});
  const lineRefs = useRef({});
  const dotRefs = useRef({});
  const labelBoxRefs = useRef({});

  useEffect(() => {
    const map = {};
    heroLayers.forEach((layer) => {
      map[layer.id] = {
        get group() {
          return labelGroupRefs.current[layer.id];
        },
        get line() {
          return lineRefs.current[layer.id];
        },
        get dot() {
          return dotRefs.current[layer.id];
        },
        get label() {
          return labelBoxRefs.current[layer.id];
        },
      };
    });
    sceneState.teardownLabelRefs = map;
    return () => {
      sceneState.teardownLabelRefs = null;
    };
  }, []);

  useEffect(() => {
    sceneState.teardown = teardown;
    if (!teardown) return undefined;

    const onKey = (e) => {
      if (e.key === "Escape") {
        onToggleTeardown?.();
        return;
      }
      if (
        e.key === "ArrowRight" ||
        e.key === "ArrowDown" ||
        e.key === "ArrowLeft" ||
        e.key === "ArrowUp"
      ) {
        e.preventDefault();
        const idx = heroLayers.findIndex((l) => l.id === selectedLayerId);
        const delta =
          e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
        const nextIdx = (idx + delta + heroLayers.length) % heroLayers.length;
        onSelectLayer?.(heroLayers[nextIdx].id);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [teardown, selectedLayerId, onSelectLayer, onToggleTeardown]);

  const handlePointerMove = (e) => {
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = (e.clientY / window.innerHeight) * 2 - 1;
    sceneState.pointerX = nx;
    sceneState.pointerY = ny;

    if (dragRef.current.active) {
      const dx = e.clientX - dragRef.current.x;
      const dy = e.clientY - dragRef.current.y;
      sceneState.dragRotationY = Math.max(
        -1.2,
        Math.min(1.2, dragRef.current.ry + dx * 0.007)
      );
      sceneState.dragRotationX = Math.max(
        -0.4,
        Math.min(0.4, dragRef.current.rx + dy * 0.004)
      );
    }
  };

  const handlePointerDown = (e) => {
    if (!use3D || e.target.closest("a, button")) return;
    swipeStartRef.current = e.clientX;
    sceneState.draggingHero = true;
    dragRef.current = {
      active: true,
      x: e.clientX,
      y: e.clientY,
      ry: sceneState.dragRotationY,
      rx: sceneState.dragRotationX,
    };
  };

  const handlePointerUp = (e) => {
    if (teardown && swipeStartRef.current !== null) {
      const dx = e.clientX - swipeStartRef.current;
      if (Math.abs(dx) > 48 && window.innerWidth < 768) {
        const idx = heroLayers.findIndex((l) => l.id === selectedLayerId);
        const nextIdx =
          (idx + (dx < 0 ? 1 : -1) + heroLayers.length) % heroLayers.length;
        onSelectLayer?.(heroLayers[nextIdx].id);
      }
    }
    swipeStartRef.current = null;
    dragRef.current.active = false;
    sceneState.draggingHero = false;
  };

  const activeLayer =
    heroLayers.find((l) => l.id === selectedLayerId) || heroLayers[2];

  return (
    <section
      id="hero"
      data-nav-tone="light"
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className="relative flex h-[100svh] min-h-[600px] flex-col justify-between overflow-hidden bg-transparent pb-[calc(78px+env(safe-area-inset-bottom))] pt-16 text-white md:pb-8"
      style={{
        backgroundImage:
          "radial-gradient(58% 60% at 50% 48%, rgba(88, 108, 255, 0.5) 0%, rgba(36, 54, 232, 0) 70%)",
        touchAction: "pan-y",
      }}
    >
      {/* Desktop giant display name sitting BEHIND the z-[1] transparent 3D Canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 hidden items-center justify-center md:flex"
        style={{ paddingBottom: "8vh" }}
      >
        <h1
          className={`select-none whitespace-nowrap text-center font-display font-bold uppercase tracking-[-0.04em] text-white transition-opacity duration-300 ${
            teardown ? "opacity-20" : "opacity-90"
          }`}
          style={{
            fontSize: "clamp(5.2rem, 11.4vw, 13rem)",
            lineHeight: 0.88,
          }}
        >
          Jay Shapariya
        </h1>
      </div>

      {/* Desktop top spacer + center phone tap hit zone */}
      <div className="relative z-[2] flex flex-1 items-center justify-center">
        {/* Tap/fallback phone center target (static HTML phone shown only when WebGL/motion off) */}
        {!use3D && (
          <div className="w-[228px] rounded-[36px] border-[6px] border-[#0C1030] bg-[#1623B8] p-2.5 shadow-2xl sm:w-[258px]">
            <div className="flex aspect-[9/18.5] flex-col overflow-hidden rounded-[26px] bg-[#EEF1F8] p-3.5 text-[#0C1030]">
              <div className="mx-auto mb-3 h-3.5 w-16 rounded-full bg-[#0C1030]" />
              <div className="flex items-center justify-between rounded-[12px] bg-[#0C1030] px-3 py-2 text-xs font-semibold text-white">
                <span>{profile.name}</span>
                <span className="inline-flex items-center gap-1 text-[10px] text-[#3DDC84]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#3DDC84]" />
                  LIVE
                </span>
              </div>
              <div className="mt-3 flex items-center gap-2.5 rounded-[14px] bg-white p-2.5 shadow-sm">
                <img
                  src={profile.avatar || profile.portrait}
                  alt={profile.name}
                  className="h-10 w-10 shrink-0 rounded-full object-cover"
                />
                <div className="min-w-0">
                  <div className="truncate font-display text-xs font-bold">
                    {profile.name}
                  </div>
                  <div className="text-[10px] text-[#0C1030]/70">
                    {profile.experience.label} yrs · {profile.city}
                  </div>
                </div>
              </div>
              <div className="mt-2.5 space-y-2">
                <div className="rounded-[12px] bg-white px-3 py-2.5 text-left shadow-sm">
                  <div className="text-xs font-bold">Flutter</div>
                  <div className="text-[10px] text-[#0C1030]/65">
                    Phone · Tablet · Android TV
                  </div>
                </div>
                <div className="rounded-[12px] bg-white px-3 py-2.5 text-left shadow-sm">
                  <div className="text-xs font-bold">React Native</div>
                  <div className="text-[10px] text-[#0C1030]/65">
                    Cross-platform iOS &amp; Android
                  </div>
                </div>
                <div className="rounded-[12px] bg-white px-3 py-2.5 text-left shadow-sm">
                  <div className="text-xs font-bold">Native Android</div>
                  <div className="text-[10px] text-[#0C1030]/65">
                    Kotlin · Java · Telecom APIs
                  </div>
                </div>
              </div>
              <div className="mt-auto pt-3">
                <div className="rounded-full bg-[#2436E8] py-2 text-center text-xs font-semibold text-white">
                  {profile.role}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Desktop Take-it-apart button positioned directly below the phone inside Hero */}
      {use3D && (
        <div className="pointer-events-none absolute inset-x-0 bottom-6 z-[3] hidden justify-center md:flex">
          <button
            type="button"
            onClick={onToggleTeardown}
            className="pressable pointer-events-auto inline-flex min-h-[42px] items-center gap-2 rounded-full border border-white/30 bg-[#0C1030]/[0.85] px-5 text-sm font-semibold text-white backdrop-blur-md hover:border-white/60 hover:bg-[#0C1030]"
          >
            <LuLayers className="h-4 w-4 text-[#3DDC84]" aria-hidden="true" />
            <span>{teardown ? "Put it back" : "Take it apart"}</span>
          </button>
        </div>
      )}

      {/* Desktop bottom row: availability + one-line intro left, CTAs + icons right */}
      <div className="studio-container relative z-[2] mt-auto">
        {/* Mobile layout (phone occupies top 52svh, copy + CTA compact below) */}
        <div className="flex flex-col items-start md:hidden">
          {use3D && (
            <button
              type="button"
              onClick={onToggleTeardown}
              className="pressable mb-2 inline-flex min-h-[36px] items-center gap-1.5 self-center rounded-full border border-white/25 bg-[#0C1030]/[0.82] px-3.5 text-xs font-semibold text-white backdrop-blur-md"
            >
              <LuLayers className="h-3.5 w-3.5 text-[#3DDC84]" aria-hidden="true" />
              <span>{teardown ? "Put it back" : "Take it apart"}</span>
            </button>
          )}

          {teardown && (
            <div className="mb-3 w-full rounded-[14px] border border-white/20 bg-[#0C1030]/[0.92] px-3.5 py-2 text-xs text-white backdrop-blur-md">
              <div className="flex items-center justify-between text-[11px] text-white/65">
                <span className="font-semibold text-white">
                  {activeLayer.name}
                </span>
                <span>Swipe to switch layer</span>
              </div>
              <code className="mt-1 block truncate text-[11px]">
                {highlightFlutterLine(activeLayer.code)}
              </code>
            </div>
          )}

          <h1 className="font-display text-[2.45rem] font-bold leading-[0.98] tracking-[-0.03em] text-white">
            {profile.name}
          </h1>
          <p className="mt-2 max-w-[34ch] text-[0.95rem] leading-snug text-white/85">
            {profile.heroLine}
          </p>

          <div className="mt-4 flex w-full items-center justify-between gap-2">
            <a
              href="#apps"
              onClick={() => trackEvent("hero_connect_click")}
              className="pressable inline-flex min-h-[44px] items-center gap-1.5 rounded-[12px] bg-white px-4 text-sm font-semibold text-[#0C1030] no-underline"
            >
              <span>See my apps</span>
              <LuArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>

            <div className="flex items-center gap-1.5">
              <a
                href={profile.calendlyUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Schedule a call"
                onClick={() => trackEvent("hero_meet_click")}
                className="pressable inline-flex h-10 w-10 items-center justify-center rounded-[11px] border border-white/20 bg-white/10 text-white no-underline"
              >
                <LuCalendar className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                onClick={() =>
                  trackEvent("hero_social_click", { platform: "linkedin" })
                }
                className="pressable inline-flex h-10 w-10 items-center justify-center rounded-[11px] border border-white/20 bg-white/10 text-white no-underline"
              >
                <FaLinkedin className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                onClick={() =>
                  trackEvent("hero_social_click", { platform: "github" })
                }
                className="pressable inline-flex h-10 w-10 items-center justify-center rounded-[11px] border border-white/20 bg-white/10 text-white no-underline"
              >
                <FaGithub className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* Desktop bottom bar */}
        <div className="hidden items-end justify-between gap-6 md:flex">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 text-xs font-medium text-white/90">
              <span className="h-2 w-2 rounded-full bg-[#3DDC84]" />
              <span>{profile.availability}</span>
            </div>
            <p className="max-w-[38ch] text-base leading-snug text-white/90 lg:text-[1.06rem]">
              {profile.heroLine}
            </p>
          </div>

          <div className="flex flex-col items-end gap-2.5">
            <div className="flex items-center gap-2.5">
              <a
                href="#apps"
                onClick={() => trackEvent("hero_connect_click")}
                className="pressable inline-flex min-h-[46px] items-center gap-2 rounded-[13px] bg-white px-5 text-sm font-semibold text-[#0C1030] no-underline hover:bg-[#EEF1F8]"
              >
                <span>See my apps</span>
                <LuArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={profile.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent("hero_resume_view")}
                className="pressable inline-flex min-h-[46px] items-center gap-2 rounded-[13px] border border-white/30 bg-white/10 px-5 text-sm font-semibold text-white no-underline backdrop-blur-md hover:bg-white/20"
              >
                <LuFileText className="h-4 w-4" aria-hidden="true" />
                <span>View resume</span>
              </a>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={profile.calendlyUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Schedule a call"
                onClick={() => trackEvent("hero_meet_click")}
                className="pressable inline-flex h-10 w-10 items-center justify-center rounded-[11px] border border-white/20 bg-white/10 text-white no-underline hover:bg-white/20"
              >
                <LuCalendar className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Jay Shapariya on LinkedIn"
                onClick={() =>
                  trackEvent("hero_social_click", { platform: "linkedin" })
                }
                className="pressable inline-flex h-10 w-10 items-center justify-center rounded-[11px] border border-white/20 bg-white/10 text-white no-underline hover:bg-white/20"
              >
                <FaLinkedin className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Jay Shapariya on GitHub"
                onClick={() =>
                  trackEvent("hero_social_click", { platform: "github" })
                }
                className="pressable inline-flex h-10 w-10 items-center justify-center rounded-[11px] border border-white/20 bg-white/10 text-white no-underline hover:bg-white/20"
              >
                <FaGithub className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Desktop interactive SVG leader-line labels for "Take it apart" mode (updated directly in useFrame) */}
      <div
        aria-hidden={!teardown}
        className={`pointer-events-none fixed inset-0 z-[3] hidden ${
          teardown ? "md:block" : ""
        }`}
      >
        <svg className="absolute inset-0 h-full w-full overflow-visible">
          {heroLayers.map((layer) => {
            const isActive = layer.id === selectedLayerId;
            return (
              <g
                key={layer.id}
                ref={(el) => {
                  labelGroupRefs.current[layer.id] = el;
                }}
                style={{ opacity: 0, transition: "opacity 160ms ease" }}
              >
                <circle
                  ref={(el) => {
                    dotRefs.current[layer.id] = el;
                  }}
                  r="4"
                  fill={isActive ? "#3DDC84" : "#FFFFFF"}
                />
                <line
                  ref={(el) => {
                    lineRefs.current[layer.id] = el;
                  }}
                  stroke={isActive ? "#3DDC84" : "rgba(255,255,255,0.55)"}
                  strokeWidth={isActive ? "2" : "1"}
                />
              </g>
            );
          })}
        </svg>

        {teardown &&
          heroLayers.map((layer) => {
            const isActive = layer.id === selectedLayerId;
            return (
              <div
                key={layer.id}
                ref={(el) => {
                  labelBoxRefs.current[layer.id] = el;
                }}
                className="pointer-events-auto absolute left-0 top-0"
              >
                <button
                  type="button"
                  onClick={() => onSelectLayer?.(layer.id)}
                  className={`pressable rounded-[10px] border px-3 py-1.5 text-left text-xs font-semibold backdrop-blur-md ${
                    isActive
                      ? "border-[#3DDC84] bg-[#0C1030]/[0.92] text-white"
                      : "border-white/25 bg-[#0C1030]/65 text-white/85 hover:border-white/60"
                  }`}
                >
                  <span className="block">{layer.name}</span>
                  {isActive && (
                    <code className="mt-1 block max-w-[420px] whitespace-nowrap text-[11px] font-normal">
                      {highlightFlutterLine(layer.code)}
                    </code>
                  )}
                </button>
              </div>
            );
          })}
      </div>
    </section>
  );
}
