import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { profile } from "../data/profile";
import { sceneState } from "../store/scene";

gsap.registerPlugin(ScrollTrigger);

export default function Assemble({ use3D = false, reducedMotion = false }) {
  const outerRef = useRef(null);
  const slotRef = useRef(null);
  const interactive = use3D && !reducedMotion;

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
        // Layers collapse smoothly from 1 -> 0 over the first 78% of the pin.
        const collapseT = Math.min(1, p / 0.78);
        sceneState.explode = 1 - collapseT;
        // Quick hot-reload flash sweeps across the screen after layers lock shut.
        sceneState.hotReloadFlash =
          p >= 0.78 ? Math.min(1, (p - 0.78) / 0.2) : 0;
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
      id="assemble"
      ref={outerRef}
      data-nav-tone="light"
      className={`relative bg-[#0C1030] text-white ${
        interactive ? "h-[150svh]" : "py-20"
      }`}
    >
      <div
        className={`flex items-center ${
          interactive ? "sticky top-0 h-[100svh]" : "min-h-[70svh]"
        }`}
        style={{
          backgroundImage:
            "radial-gradient(50% 50% at 28% 54%, rgba(36, 54, 232, 0.28) 0%, rgba(12, 16, 48, 0) 70%)",
        }}
      >
        <div className="studio-container relative z-10 grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left: 3D phone target slot when WebGL+motion active, static HTML phone otherwise */}
          <div className="lg:col-span-5">
            <div
              ref={slotRef}
              data-assemble-stage
              className="mx-auto flex h-[360px] w-full max-w-[320px] items-center justify-center sm:h-[460px]"
            >
              {!interactive && (
                <div className="w-[264px] rounded-[36px] border-[6px] border-[#1E2346] bg-[#1623B8] p-3 text-white">
                  <div className="mx-auto mb-3 h-4 w-20 rounded-full bg-[#0C1030]" />
                  <div className="flex h-[420px] flex-col rounded-[22px] bg-[#EEF1F8] p-4 text-[#0C1030]">
                    <div className="flex items-center justify-between rounded-[14px] bg-[#0C1030] px-3 py-2 text-xs font-semibold text-white">
                      <span>{profile.name}</span>
                      <span className="inline-flex items-center gap-1 text-[#3DDC84]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#3DDC84]" />
                        Live
                      </span>
                    </div>

                    <div className="mt-3 flex items-center gap-3 rounded-[16px] bg-white p-3">
                      <img
                        src={profile.portrait}
                        alt={profile.name}
                        width={56}
                        height={56}
                        loading="lazy"
                        className="h-14 w-14 shrink-0 rounded-full object-cover object-[50%_22%]"
                      />
                      <div>
                        <div className="font-display text-sm font-bold leading-tight">
                          {profile.name}
                        </div>
                        <div className="text-xs text-[#0C1030]/75">
                          {profile.role} · {profile.city}
                        </div>
                      </div>
                    </div>

                    <ul className="mt-3 space-y-2">
                      {["Flutter", "React Native", "Android"].map((item) => (
                        <li
                          key={item}
                          className="flex items-center justify-between rounded-[12px] bg-white px-3 py-2.5 text-sm font-medium text-[#0C1030]"
                        >
                          <span>{item}</span>
                          <span className="h-2 w-2 rounded-full bg-[#2436E8]" />
                        </li>
                      ))}
                    </ul>

                    <div className="mt-auto flex justify-end pt-4">
                      <a
                        href="#contact"
                        className="pressable inline-flex min-h-[44px] items-center rounded-[14px] bg-[#2436E8] px-4 text-sm font-semibold text-white no-underline hover:bg-[#1d2cc7]"
                      >
                        Hire me
                      </a>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right: copy */}
          <div className="lg:col-span-7">
            <h2 className="display-section text-white">
              {profile.assembleTitle}
            </h2>
            <p className="mt-6 text-[1.0625rem] leading-[1.65] text-white/85 sm:text-lg">
              {profile.assembleBody}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
