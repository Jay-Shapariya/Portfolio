import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  LuHistory,
  LuLayers,
  LuMail,
  LuSmartphone,
} from "react-icons/lu";
import { profile } from "../data/profile";
import { trackEvent } from "../hooks/useAnalytics";

const NAV_ITEMS = [
  { id: "apps", label: "Apps", href: "#apps", Icon: LuSmartphone },
  { id: "stack", label: "Stack", href: "#stack", Icon: LuLayers },
  { id: "experience", label: "Experience", href: "#experience", Icon: LuHistory },
  { id: "contact", label: "Contact", href: "#contact", Icon: LuMail },
];

const SECTION_TONES = {
  hero: "light",
  assemble: "light",
  apps: "light",
  "all-apps": "dark",
  stack: "light",
  experience: "dark",
  contact: "light",
};

export default function Nav() {
  const [active, setActive] = useState("apps");
  const [scrolled, setScrolled] = useState(false);
  const [headerTone, setHeaderTone] = useState("light");

  useEffect(() => {
    const trackedIds = [
      "hero",
      "assemble",
      "apps",
      "all-apps",
      "stack",
      "experience",
      "contact",
    ];

    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 96);

      const probeY = 72;
      let currentSection = "hero";
      for (const id of trackedIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY) {
          currentSection = id;
        }
      }

      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24) {
        currentSection = "contact";
      }

      if (currentSection === "apps") {
        // Check which showcase sub-band sits under the top bar for crisp contrast.
        const bands = document.querySelectorAll("[data-nav-tone]");
        let matchedTone = SECTION_TONES.apps;
        bands.forEach((band) => {
          const r = band.getBoundingClientRect();
          if (r.top <= probeY && r.bottom >= probeY) {
            matchedTone = band.getAttribute("data-nav-tone") || matchedTone;
          }
        });
        setHeaderTone(matchedTone);
      } else {
        setHeaderTone(SECTION_TONES[currentSection] || "light");
      }

      if (currentSection === "all-apps" || currentSection === "apps") {
        setActive("apps");
      } else if (
        currentSection === "stack" ||
        currentSection === "experience" ||
        currentSection === "contact"
      ) {
        setActive(currentSection);
      } else {
        setActive("apps");
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const isLightText = headerTone === "light";

  return (
    <>
      {/* Slim desktop + mobile top bar */}
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
          scrolled
            ? isLightText
              ? "bg-[#0C1030]/75 text-white backdrop-blur-md border-b border-white/10"
              : "bg-[#EEF1F8]/90 text-[#0C1030] backdrop-blur-md border-b border-[#0C1030]/10"
            : isLightText
              ? "bg-transparent text-white"
              : "bg-transparent text-[#0C1030]"
        }`}
      >
        <div className="studio-container flex h-16 items-center justify-between gap-4">
          <a
            href="#hero"
            className="font-display text-lg font-bold tracking-tight whitespace-nowrap no-underline"
          >
            {profile.name}
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const isCurrent = active === item.id && scrolled;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  aria-current={isCurrent ? "location" : undefined}
                  className={`inline-flex min-h-[44px] items-center rounded-[14px] px-3.5 text-sm font-medium no-underline transition-colors ${
                    isLightText
                      ? isCurrent
                        ? "bg-white/20 text-white"
                        : "text-white/85 hover:bg-white/10 hover:text-white"
                      : isCurrent
                        ? "bg-[#0C1030]/10 text-[#0C1030]"
                        : "text-[#0C1030]/80 hover:bg-[#0C1030]/10 hover:text-[#0C1030]"
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <a
              href={profile.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent("hero_resume_view", { source: "nav" })}
              className={`pressable ml-2 inline-flex min-h-[44px] items-center rounded-[14px] px-4 text-sm font-semibold no-underline ${
                isLightText
                  ? "bg-white text-[#0C1030] hover:bg-[#EEF1F8]"
                  : "bg-[#2436E8] text-white hover:bg-[#1d2cc7]"
              }`}
            >
              View resume
            </a>
          </nav>

          {/* Compact mobile resume link */}
          <a
            href={profile.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent("hero_resume_view", { source: "nav_mobile" })}
            className={`pressable inline-flex min-h-[44px] items-center rounded-[14px] px-3.5 text-sm font-semibold no-underline md:hidden ${
              isLightText
                ? "bg-white text-[#0C1030]"
                : "bg-[#2436E8] text-white"
            }`}
          >
            View resume
          </a>
        </div>
      </header>

      {/* Mobile native-style bottom tab bar, revealed after first scroll */}
      <AnimatePresence>
        {scrolled && (
          <motion.nav
            aria-label="Mobile navigation"
            initial={{ y: 96, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 96, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 bottom-0 z-40 border-t border-[#0C1030]/10 bg-[#EEF1F8]/95 backdrop-blur-md md:hidden"
            style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
          >
            <ul className="mx-auto grid max-w-md grid-cols-4 px-2 py-1.5">
              {NAV_ITEMS.map(({ id, label, href, Icon }) => {
                const isActive = active === id;
                return (
                  <li key={id} className="relative flex justify-center">
                    <a
                      href={href}
                      onClick={() => setActive(id)}
                      aria-current={isActive ? "location" : undefined}
                      className={`relative flex min-h-[52px] w-full flex-col items-center justify-center gap-0.5 rounded-[14px] px-2 text-xs font-medium no-underline transition-colors ${
                        isActive ? "text-[#2436E8]" : "text-[#0C1030]/75"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="mobile-tab-indicator"
                          transition={{
                            type: "spring",
                            stiffness: 420,
                            damping: 34,
                          }}
                          className="absolute inset-x-2 top-0.5 h-[3px] rounded-full bg-[#2436E8]"
                          aria-hidden="true"
                        />
                      )}
                      <Icon className="h-5 w-5" aria-hidden="true" />
                      <span>{label}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
