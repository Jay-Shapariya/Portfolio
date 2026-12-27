import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { LuX } from "react-icons/lu";
import StoreLinks from "./StoreLinks";
import SpecialMoments from "./SpecialMoments";
import {
  pauseSmoothScroll,
  resumeSmoothScroll,
} from "../hooks/useSmoothScroll";

export default function AppDetailSheet({
  app,
  subtitle,
  extraApps,
  specialMoment,
  layoutId,
  onClose,
}) {
  const closeBtnRef = useRef(null);
  const lastFocusRef = useRef(null);

  useEffect(() => {
    if (!app) return undefined;
    lastFocusRef.current = document.activeElement;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    pauseSmoothScroll();
    closeBtnRef.current?.focus();

    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      resumeSmoothScroll();
      window.removeEventListener("keydown", onKey);
      lastFocusRef.current?.focus?.();
    };
  }, [app, onClose]);

  return (
    <AnimatePresence>
      {app && (
        <div
          data-lenis-prevent
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="app-sheet-title"
        >
          <motion.button
            type="button"
            aria-label="Close app details"
            className="absolute inset-0 bg-[#0C1030]/65 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
          />

          <motion.div
            layoutId={layoutId}
            initial={layoutId ? undefined : { opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            exit={layoutId ? { opacity: 0, scale: 0.98 } : { opacity: 0, y: 24 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex max-h-[88svh] w-full max-w-[760px] flex-col overflow-hidden rounded-t-[28px] bg-[#EEF1F8] text-[#0C1030] sm:max-h-[86svh] sm:rounded-[28px]"
          >
            <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[#0C1030]/10 px-6 py-4 sm:py-5">
              <div className="min-w-0">
                <h3
                  id="app-sheet-title"
                  className="font-display text-2xl font-bold leading-tight tracking-tight sm:text-3xl"
                >
                  {app.title}
                </h3>
                {subtitle && (
                  <p className="mt-1 text-sm text-[#0C1030]/75">{subtitle}</p>
                )}
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label="Close details"
                className="pressable inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] border border-[#0C1030]/15 bg-white text-[#0C1030] hover:bg-[#0C1030] hover:text-white"
              >
                <LuX className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div
              data-lenis-prevent
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:py-6"
              style={{ WebkitOverflowScrolling: "touch" }}
            >
              {specialMoment && (
                <div className="mb-6 lg:hidden">
                  <SpecialMoments moment={specialMoment} textTone="dark" />
                </div>
              )}

              {extraApps && extraApps.length > 0 ? (
                <div className="space-y-8">
                  {extraApps.map((sub) => (
                    <div
                      key={sub.id}
                      className="border-b border-[#0C1030]/10 pb-8 last:border-b-0 last:pb-0"
                    >
                      <div className="mb-4 overflow-hidden rounded-[20px] bg-[#0C1030]/5">
                        <img
                          src={sub.banner}
                          alt={`${sub.title} preview`}
                          width={sub.bannerWidth}
                          height={sub.bannerHeight}
                          loading="lazy"
                          className="h-auto w-full object-cover"
                        />
                      </div>
                      <h4 className="font-display text-xl font-bold">
                        {sub.title}
                      </h4>
                      <p className="mt-2 text-[#0C1030]/80">{sub.description}</p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {sub.techStack.map((tech) => (
                          <span
                            key={`${sub.id}-${tech}`}
                            className="rounded-lg border border-[#0C1030]/10 bg-white px-2.5 py-1 text-xs font-medium text-[#0C1030]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                      <StoreLinks
                        projectTitle={sub.title}
                        links={sub.links}
                        tone="dark"
                        className="mt-5"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <>
                  <div className="grid gap-3 sm:grid-cols-1">
                    <div className="overflow-hidden rounded-[20px] bg-[#0C1030]/5">
                      <img
                        src={app.banner}
                        alt={`${app.title} preview`}
                        width={app.bannerWidth}
                        height={app.bannerHeight}
                        loading="lazy"
                        className="h-auto w-full object-cover"
                      />
                    </div>
                    {app.secondaryBanner && (
                      <div className="overflow-hidden rounded-[20px] bg-[#0C1030]/5">
                        <img
                          src={app.secondaryBanner}
                          alt={`${app.title} Figma prototype preview`}
                          width={app.bannerWidth}
                          height={app.bannerHeight}
                          loading="lazy"
                          className="h-auto w-full object-cover"
                        />
                      </div>
                    )}
                  </div>

                  <p className="mt-5 text-[#0C1030]/85">{app.description}</p>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {app.techStack.map((tech) => (
                      <span
                        key={`${app.id}-${tech}`}
                        className="rounded-lg border border-[#0C1030]/10 bg-white px-2.5 py-1 text-xs font-medium text-[#0C1030]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <StoreLinks
                    projectTitle={app.title}
                    links={app.links}
                    tone="dark"
                    className="mt-6"
                  />
                </>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
