import { useEffect, useMemo, useRef, useState } from "react";
import { useInView } from "react-intersection-observer";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { profile } from "../data/profile";
import { getStoreCounts } from "../data/projects";
import { sceneState } from "../store/scene";

gsap.registerPlugin(ScrollTrigger);

function CountUp({ target, suffix = "", decimal = false }) {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.35 });
  const [val, setVal] = useState(target);

  useEffect(() => {
    if (!inView) return undefined;
    const duration = 900;
    const start = performance.now();
    let raf;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = decimal
        ? Math.floor(target * eased * 10) / 10
        : Math.round(target * eased);
      setVal(next);
      if (t < 1) raf = requestAnimationFrame(tick);
      else setVal(target);
    };
    setVal(0);
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, target, decimal]);

  return (
    <span ref={ref}>
      {decimal ? val.toFixed(1).replace(/\.0$/, "") : val}
      {suffix}
    </span>
  );
}

export default function Assemble({ use3D = false, reducedMotion = false }) {
  const outerRef = useRef(null);
  const slotRef = useRef(null);
  const interactive = use3D && !reducedMotion;

  const counts = useMemo(() => getStoreCounts(), []);
  const expNum = parseFloat(profile.experience.label);
  const listingsTotal = counts.playStore + counts.appStore;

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
      start: "top 80%",
      end: "top 15%",
      scrub: true,
      onUpdate: (self) => {
        const p = self.progress;
        sceneState.assembleProgress = p;
        sceneState.explode = 1 - p;
        sceneState.hotReloadFlash =
          p >= 0.8 ? Math.min(1, (p - 0.8) / 0.2) : 0;
        updateSlot();
      },
      onEnter: () => updateSlot(),
      onLeave: () => {
        sceneState.assembleProgress = 1;
        sceneState.explode = 0;
        sceneState.hotReloadFlash = 0;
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

  return (
    <section
      id="about"
      ref={outerRef}
      data-nav-tone="light"
      className="relative bg-transparent text-white py-20 lg:py-24"
    >
      <div
        className="relative flex items-center"
        style={{
          backgroundImage:
            "radial-gradient(48% 50% at 24% 52%, rgba(36, 54, 232, 0.34) 0%, rgba(12, 16, 48, 0) 70%)",
        }}
      >
        <div className="studio-container relative z-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col items-center lg:col-span-5">
            <div
              ref={slotRef}
              data-assemble-stage
              className="mx-auto flex h-[340px] w-full max-w-[340px] items-center justify-center sm:h-[440px]"
            >
              {!interactive && (
                <div className="w-[248px] rounded-[34px] border-[6px] border-[#1E254D] bg-[#2436E8] p-3 text-white shadow-2xl">
                  <div className="mx-auto mb-3 h-4 w-20 rounded-full bg-[#0C1030]" />
                  <div className="flex h-[360px] flex-col rounded-[20px] bg-[#EEF1F8] p-4 text-[#0C1030]">
                    <div className="flex items-center justify-between rounded-[12px] bg-[#0C1030] px-3 py-2 text-xs font-semibold text-white">
                      <span>{profile.name}</span>
                      <span className="h-2 w-2 rounded-full bg-[#3DDC84]" />
                    </div>
                    <div className="mt-3 flex items-center gap-3 rounded-[14px] bg-white p-3">
                      <img
                        src={profile.avatar || profile.portrait}
                        alt={profile.name}
                        width={52}
                        height={52}
                        loading="lazy"
                        className="h-12 w-12 shrink-0 rounded-full object-cover"
                      />
                      <div>
                        <div className="font-display text-sm font-bold leading-tight">
                          {profile.name}
                        </div>
                        <div className="text-xs text-[#0C1030]/75">
                          {profile.experience.label} yrs · {profile.city}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-7">
            <h2 className="display-section text-white">{profile.aboutTitle}</h2>

            <p className="mt-5 text-[1.0625rem] leading-[1.68] text-white/85 sm:text-lg">
              {profile.aboutBody}
            </p>

            <ul className="mt-6 space-y-2.5 text-white/90">
              {profile.aboutPoints.map((point) => (
                <li
                  key={point.label}
                  className="flex flex-wrap items-baseline gap-2 text-base"
                >
                  <span
                    className="h-2 w-2 shrink-0 self-center rounded-full bg-[#3DDC84]"
                    aria-hidden="true"
                  />
                  <span className="font-semibold text-white">
                    {point.label}:
                  </span>
                  <span className="text-white/80">{point.value}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8 grid max-w-[540px] grid-cols-3 gap-4 border-t border-white/[0.14] pt-7">
              <div>
                <div className="font-display text-3xl font-bold text-white sm:text-4xl">
                  <CountUp target={expNum} suffix="+" decimal />
                </div>
                <div className="mt-1 text-xs text-white/70 sm:text-sm">
                  Years experience
                </div>
              </div>
              <div>
                <div className="font-display text-3xl font-bold text-white sm:text-4xl">
                  <CountUp target={counts.totalApps} />
                </div>
                <div className="mt-1 text-xs text-white/70 sm:text-sm">
                  Apps built
                </div>
              </div>
              <div>
                <div className="font-display text-3xl font-bold text-white sm:text-4xl">
                  <CountUp target={listingsTotal} />
                </div>
                <div className="mt-1 text-xs text-white/70 sm:text-sm">
                  Store listings
                </div>
              </div>
            </div>

            <p className="mt-6 text-sm text-white/65">{profile.languagesLine}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
