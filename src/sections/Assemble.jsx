import { useEffect, useMemo, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  LuCalendar,
  LuCode2,
  LuCpu,
  LuFileText,
  LuGlobe,
  LuLayers,
  LuRocket,
  LuSmartphone,
} from "react-icons/lu";
import { profile } from "../data/profile";
import { getStoreCounts } from "../data/projects";
import { trackEvent } from "../hooks/useAnalytics";
import { sceneState } from "../store/scene";

gsap.registerPlugin(ScrollTrigger);

const PILLAR_ICONS = {
  "cross-platform": LuSmartphone,
  "native-hardware": LuCpu,
  "architecture-cloud": LuLayers,
  shipping: LuRocket,
};

export default function Assemble({ use3D = false, reducedMotion = false }) {
  const outerRef = useRef(null);
  const slotRef = useRef(null);
  const interactive = use3D && !reducedMotion;

  const counts = useMemo(() => getStoreCounts(), []);

  useEffect(() => {
    const updateSlot = () => {
      if (!slotRef.current) return;
      const r = slotRef.current.getBoundingClientRect();
      sceneState.assembleSlotRect = {
        left: r.left,
        top: r.top,
        width: r.width,
        height: r.height,
      };
    };

    updateSlot();
    window.addEventListener("scroll", updateSlot, { passive: true });
    window.addEventListener("resize", updateSlot);

    if (!interactive || !outerRef.current) {
      return () => {
        window.removeEventListener("scroll", updateSlot);
        window.removeEventListener("resize", updateSlot);
      };
    }

    const trigger = ScrollTrigger.create({
      trigger: outerRef.current,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => {
        const p = self.progress;
        sceneState.assembleProgress = p;
        const collapseT = Math.min(1, p / 0.72);
        sceneState.explode = 1 - collapseT;
        sceneState.hotReloadFlash =
          p >= 0.72 ? Math.min(1, (p - 0.72) / 0.24) : 0;
        updateSlot();
      },
      onLeaveBack: () => {
        sceneState.assembleProgress = 0;
        sceneState.explode = 1;
        sceneState.hotReloadFlash = 0;
      },
    });

    return () => {
      trigger.kill();
      window.removeEventListener("scroll", updateSlot);
      window.removeEventListener("resize", updateSlot);
    };
  }, [interactive]);

  const stats = [
    { value: "3+", label: "Years Building" },
    { value: `${counts.totalApps}`, label: "Shipped & Built Apps" },
    { value: `${counts.playStore}`, label: "Play Store Live" },
    { value: `${counts.appStore}`, label: "App Store Live" },
  ];

  return (
    <section
      id="about"
      ref={outerRef}
      data-nav-tone="light"
      className={`relative bg-[#060A1D] text-white ${
        interactive ? "lg:min-h-[142svh]" : "py-24"
      }`}
    >
      <div
        className={`relative flex items-center py-20 lg:py-16 ${
          interactive ? "lg:sticky lg:top-0 lg:min-h-[100svh]" : ""
        }`}
        style={{
          backgroundImage:
            "radial-gradient(50% 52% at 22% 52%, rgba(28, 45, 224, 0.34) 0%, rgba(6, 10, 29, 0) 70%), radial-gradient(42% 40% at 88% 22%, rgba(0, 229, 255, 0.12) 0%, rgba(6, 10, 29, 0) 70%)",
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 studio-grid-dark opacity-50"
        />

        <div className="studio-container relative z-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: 3D phone target slot (collapses smoothly during scroll) + live stats */}
          <div className="flex flex-col items-center lg:col-span-5">
            <div
              ref={slotRef}
              data-assemble-stage
              className="mx-auto flex h-[320px] w-full max-w-[320px] items-center justify-center sm:h-[400px]"
            >
              {!interactive && (
                <div className="w-[264px] rounded-[36px] border-[6px] border-[#1E254D] bg-[#1422B8] p-3 text-white shadow-2xl">
                  <div className="mx-auto mb-3 h-4 w-20 rounded-full bg-[#060A1D]" />
                  <div className="flex h-[380px] flex-col rounded-[22px] bg-[#F1F4FA] p-4 text-[#080D24]">
                    <div className="flex items-center justify-between rounded-[14px] bg-[#080D24] px-3 py-2 text-xs font-semibold text-white">
                      <span>{profile.name}</span>
                      <span className="inline-flex items-center gap-1 text-[#3DDC84]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#3DDC84]" />
                        Live
                      </span>
                    </div>

                    <div className="mt-3 flex items-center gap-3 rounded-[16px] bg-white p-3">
                      <img
                        src={profile.avatar || profile.portrait}
                        alt={profile.name}
                        width={56}
                        height={56}
                        loading="lazy"
                        className="h-14 w-14 shrink-0 rounded-full object-cover"
                      />
                      <div>
                        <div className="font-display text-sm font-bold leading-tight">
                          {profile.name}
                        </div>
                        <div className="text-xs text-[#080D24]/75">
                          {profile.role} · {profile.city}
                        </div>
                      </div>
                    </div>

                    <ul className="mt-3 space-y-2">
                      {["Flutter", "React Native", "Kotlin & Java"].map(
                        (item) => (
                          <li
                            key={item}
                            className="flex items-center justify-between rounded-[12px] bg-white px-3 py-2 text-sm font-medium text-[#080D24]"
                          >
                            <span>{item}</span>
                            <span className="h-2 w-2 rounded-full bg-[#1C2DE0]" />
                          </li>
                        )
                      )}
                    </ul>

                    <div className="mt-auto flex justify-end pt-3">
                      <a
                        href="#contact"
                        className="pressable inline-flex min-h-[42px] items-center rounded-[14px] bg-[#1C2DE0] px-4 text-sm font-semibold text-white no-underline hover:bg-[#1725bd]"
                      >
                        Hire me
                      </a>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Real computed metrics from projects.js */}
            <div className="mt-4 grid w-full max-w-[380px] grid-cols-2 gap-3">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-[18px] border border-white/12 bg-white/[0.04] px-4 py-3.5 text-center backdrop-blur-md"
                >
                  <div className="font-display text-2xl font-bold text-white sm:text-3xl">
                    {stat.value}
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] uppercase tracking-wider text-white/65">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: rich About Me story, capabilities, languages & actions */}
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#00E5FF]/30 bg-[#00E5FF]/10 px-3.5 py-1.5 font-mono text-xs font-medium text-[#00E5FF]">
              <LuCode2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{profile.assembleEyebrow.toUpperCase()}</span>
            </span>

            <h2 className="display-section mt-4 text-white">
              {profile.assembleTitle}
            </h2>

            <p className="mt-5 text-lg font-medium leading-relaxed text-white/95">
              {profile.assembleLead}
            </p>

            <div className="mt-4 space-y-3.5 text-[0.98rem] leading-[1.7] text-white/75">
              {profile.assembleBody.map((paragraph, idx) => (
                <p key={idx} className="max-w-none">
                  {paragraph}
                </p>
              ))}
            </div>

            {/* 4 Engineering Capability Pillar Cards */}
            <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {profile.aboutPillars.map((pillar) => {
                const Icon = PILLAR_ICONS[pillar.id] || LuCode2;
                return (
                  <div
                    key={pillar.id}
                    className="rounded-[18px] border border-white/12 bg-white/[0.04] p-4 backdrop-blur-md transition-colors hover:border-[#00E5FF]/40"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] bg-[#1C2DE0]/35 text-[#00E5FF]">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <h3 className="font-display text-sm font-bold text-white sm:text-base">
                        {pillar.title}
                      </h3>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-white/70 sm:text-[13px]">
                      {pillar.description}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Spoken Languages + Action Row */}
            <div className="mt-7 flex flex-col gap-5 border-t border-white/12 pt-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 pr-1 text-xs font-medium text-white/65">
                  <LuGlobe className="h-3.5 w-3.5" aria-hidden="true" />
                  Languages:
                </span>
                {profile.languages.map((lang) => (
                  <span
                    key={lang.name}
                    className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-xs text-white/90"
                  >
                    {lang.name}{" "}
                    <span className="text-white/55">· {lang.level}</span>
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={profile.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent("hero_resume_view", { source: "about" })
                  }
                  className="pressable inline-flex min-h-[44px] items-center gap-2 rounded-[12px] bg-white px-4 text-xs font-semibold text-[#080D24] no-underline hover:bg-[#F1F4FA]"
                >
                  <LuFileText className="h-4 w-4" aria-hidden="true" />
                  <span>Resume</span>
                </a>
                <a
                  href={profile.calendlyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent("hero_meet_click", { source: "about" })
                  }
                  className="pressable inline-flex min-h-[44px] items-center gap-2 rounded-[12px] border border-white/25 bg-white/10 px-4 text-xs font-semibold text-white no-underline hover:bg-white/20"
                >
                  <LuCalendar className="h-4 w-4" aria-hidden="true" />
                  <span>Book a call</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
