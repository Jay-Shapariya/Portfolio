import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { filterOptions, getStoreCounts, otherApps } from "../data/projects";
import TiltPanel from "../components/TiltPanel";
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
      className="bg-[#EEF1F8] py-20 text-[#0C1030] md:py-28"
    >
      <div className="studio-container">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <h2 className="display-section text-[#0C1030]">All apps</h2>
            <p className="mt-4 text-[#0C1030]/80">
              {counts.playStore} Google Play listings and {counts.appStore} App
              Store listings across {counts.totalApps} apps
              {counts.testingTracks > 0
                ? `, plus ${counts.testingTracks} Play testing track.`
                : "."}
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
                      ? "border-[#0C1030] bg-[#0C1030] text-white"
                      : "border-[#0C1030]/20 bg-white text-[#0C1030] hover:border-[#0C1030]"
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visibleApps.map((app) => (
            <TiltPanel key={app.id} maxTilt={6}>
              <motion.button
                type="button"
                layoutId={`all-app-${app.id}`}
                onClick={() => setSelectedApp(app)}
                className="group flex h-full w-full flex-col overflow-hidden rounded-[24px] border border-[#0C1030]/10 bg-white text-left transition-colors hover:border-[#2436E8]"
              >
                <div className="overflow-hidden bg-[#0C1030]/5">
                  <img
                    src={app.banner}
                    alt={`${app.title} preview`}
                    width={app.bannerWidth}
                    height={app.bannerHeight}
                    loading="lazy"
                    className="block h-auto w-full object-cover transition-transform duration-500 ease-studio group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-display text-xl font-bold text-[#0C1030]">
                    {app.title}
                  </h3>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {app.techStack.map((tech) => (
                      <span
                        key={`${app.id}-${tech}`}
                        className="rounded-md bg-[#EEF1F8] px-2 py-0.5 text-xs font-medium text-[#0C1030]/85"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  <span className="mt-4 inline-flex items-center text-sm font-semibold text-[#2436E8]">
                    Inspect details
                  </span>
                </div>
              </motion.button>
            </TiltPanel>
          ))}
        </div>

        {visibleApps.length === 0 && (
          <p className="mt-10 text-[#0C1030]/75">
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
