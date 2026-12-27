import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { LuArrowUpRight } from "react-icons/lu";
import { filterOptions, getStoreCounts, otherApps } from "../data/projects";
import TiltPanel from "../components/TiltPanel";
import StoreLinks from "../components/StoreLinks";
import AppDetailSheet from "../components/AppDetailSheet";

export default function AllApps() {
  const [filter, setFilter] = useState("All");
  const [selectedApp, setSelectedApp] = useState(null);

  const counts = useMemo(() => getStoreCounts(), []);

  const visibleApps = useMemo(() => {
    if (filter === "All") return otherApps;
    return otherApps.filter((app) => app.techStack.includes(filter));
  }, [filter]);

  return (
    <section
      id="all-apps"
      data-nav-tone="dark"
      className="relative overflow-hidden bg-[#F1F4FA] py-24 text-[#080D24] md:py-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 studio-grid-light opacity-60"
      />

      <div className="studio-container relative z-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center rounded-full border border-[#080D24]/15 bg-white px-3.5 py-1.5 font-mono text-xs font-medium text-[#1C2DE0]">
              FULL CATALOG · {otherApps.length} MORE APPS
            </span>
            <h2 className="display-section mt-4 text-[#080D24]">All apps</h2>
            <p className="mt-4 text-[#080D24]/75">
              {counts.playStore} Google Play listings and {counts.appStore} App
              Store listings across {counts.totalApps} apps
              {counts.testingTracks > 0
                ? `, plus ${counts.testingTracks} Play testing track.`
                : "."}{" "}
              Launch directly from each card&apos;s store links below or inspect
              full architecture details.
            </p>
          </div>

          <div
            className="flex flex-wrap gap-2 lg:col-span-5 lg:justify-end"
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
                  onClick={() => setFilter(option)}
                  className={`pressable min-h-[44px] rounded-[14px] border px-4 text-sm font-semibold ${
                    active
                      ? "border-[#080D24] bg-[#080D24] text-white shadow-md"
                      : "border-[#080D24]/15 bg-white text-[#080D24] hover:border-[#1C2DE0]"
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visibleApps.map((app) => {
            const hasPlay = app.links.some((l) => l.kind === "play");
            const hasAppStore = app.links.some((l) => l.kind === "app");

            return (
              <TiltPanel key={app.id} maxTilt={6} className="h-full">
                <motion.article
                  layoutId={`all-app-${app.id}`}
                  className="group flex h-full flex-col overflow-hidden rounded-[24px] border border-[#080D24]/10 bg-white shadow-[0_12px_32px_-20px_rgba(8,13,36,0.3)] transition-colors hover:border-[#1C2DE0]/60"
                >
                  {/* Clickable preview image opening detail sheet */}
                  <button
                    type="button"
                    onClick={() => setSelectedApp(app)}
                    aria-label={`Inspect ${app.title} details`}
                    className="relative block w-full overflow-hidden bg-[#080D24]/5 text-left focus-visible:outline-offset-[-3px]"
                  >
                    <img
                      src={app.banner}
                      alt={`${app.title} preview`}
                      width={app.bannerWidth}
                      height={app.bannerHeight}
                      loading="lazy"
                      className="block aspect-[1280/714] h-auto w-full object-cover transition-transform duration-500 ease-studio group-hover:scale-[1.04]"
                    />
                    {(hasPlay || hasAppStore) && (
                      <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5">
                        {hasPlay && (
                          <span className="rounded-full bg-[#080D24]/82 px-2.5 py-1 font-mono text-[10px] font-semibold text-white backdrop-blur-md">
                            Google Play
                          </span>
                        )}
                        {hasAppStore && (
                          <span className="rounded-full bg-[#080D24]/82 px-2.5 py-1 font-mono text-[10px] font-semibold text-white backdrop-blur-md">
                            App Store
                          </span>
                        )}
                      </div>
                    )}
                  </button>

                  {/* Body copy */}
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedApp(app)}
                        className="text-left focus-visible:rounded-md"
                      >
                        <h3 className="font-display text-xl font-bold text-[#080D24] transition-colors group-hover:text-[#1C2DE0]">
                          {app.title}
                        </h3>
                      </button>
                    </div>

                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#080D24]/70">
                      {app.description}
                    </p>

                    <div className="mt-3.5 flex flex-wrap gap-1.5">
                      {app.techStack.map((tech) => (
                        <span
                          key={`${app.id}-${tech}`}
                          className="rounded-md bg-[#F1F4FA] px-2 py-0.5 text-xs font-medium text-[#080D24]/80"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    {/* Direct Store Links + Details CTA row (never nested inside button!) */}
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-[#080D24]/10 pt-4">
                      <StoreLinks
                        projectTitle={app.title}
                        links={app.links}
                        tone="dark"
                        compact
                      />

                      <button
                        type="button"
                        onClick={() => setSelectedApp(app)}
                        className="pressable inline-flex min-h-[42px] items-center gap-1 rounded-[12px] px-3 text-sm font-semibold text-[#1C2DE0] hover:bg-[#1C2DE0]/10"
                      >
                        <span>Details</span>
                        <LuArrowUpRight
                          className="h-4 w-4"
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </div>
                </motion.article>
              </TiltPanel>
            );
          })}
        </div>

        {visibleApps.length === 0 && (
          <p className="mt-10 text-[#080D24]/75">
            No additional apps use {filter}.
          </p>
        )}
      </div>

      <AppDetailSheet
        app={selectedApp}
        layoutId={selectedApp ? `all-app-${selectedApp.id}` : undefined}
        onClose={() => setSelectedApp(null)}
      />
    </section>
  );
}
