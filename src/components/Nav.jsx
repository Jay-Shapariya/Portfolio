import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  LuBriefcase,
  LuHome,
  LuLayers,
  LuMail,
  LuSmartphone,
} from "react-icons/lu";
import { profile } from "../data/profile";
import { trackEvent } from "../hooks/useAnalytics";

const NAV_ITEMS = [
  { id: "apps", label: "Apps", href: "#apps" },
  { id: "stack", label: "Stack", href: "#stack" },
  { id: "experience", label: "Experience", href: "#experience" },
  { id: "contact", label: "Contact", href: "#contact" },
];

const MOBILE_TABS = [
  { id: "hero", label: "Home", href: "#hero", Icon: LuHome },
  { id: "apps", label: "Apps", href: "#apps", Icon: LuSmartphone },
  { id: "stack", label: "Stack", href: "#stack", Icon: LuLayers },
  { id: "experience", label: "Experience", href: "#experience", Icon: LuBriefcase },
  { id: "contact", label: "Contact", href: "#contact", Icon: LuMail },
];

const SECTION_TONES = {
  hero: "light",
  about: "light",
  apps: "light",
  "all-apps": "dark",
  stack: "light",
  experience: "dark",
  education: "dark",
  contact: "light",
};

export default function Nav() {
  const [active, setActive] = useState("hero");
  const [scrolled, setScrolled] = useState(false);
  const [headerTone, setHeaderTone] = useState("light");

  useEffect(() => {
    const trackedIds = [
      "hero",
      "about",
      "apps",
      "all-apps",
      "stack",
      "experience",
      "education",
      "contact",
    ];

    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 56);

      const probeY = 84;
      let currentSection = "hero";
      for (const id of trackedIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= probeY) {
          currentSection = id;
        }
      }

      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 24
      ) {
        currentSection = "contact";
      }

      if (currentSection === "apps") {
        const appsEl = document.getElementById("apps");
        const activeBand = appsEl?.querySelector("[data-nav-tone]");
        setHeaderTone(activeBand?.getAttribute("data-nav-tone") || "light");
      } else {
        setHeaderTone(SECTION_TONES[currentSection] || "light");
      }

      if (currentSection === "all-apps") {
        setActive("apps");
      } else if (currentSection === "education") {
        setActive("experience");
      } else {
        setActive(currentSection);
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    const appsEl = document.getElementById("apps");
    let observer = null;
    if (appsEl && typeof MutationObserver !== "undefined") {
      observer = new MutationObserver(onScroll);
      observer.observe(appsEl, {
        attributes: true,
        attributeFilter: ["data-nav-tone"],
        subtree: true,
      });
    }

    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const isLightText = headerTone === "light";

  return (
    <>
      {/* Desktop + mobile slim top bar (no mobile hamburger menu) */}
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-colors duration-150 ${
          scrolled
            ? isLightText
              ? "border-b border-white/10 bg-[#0C1030]/[0.85] text-white backdrop-blur-md"
              : "border-b border-[#0C1030]/10 bg-[#EEF1F8]/[0.92] text-[#0C1030] backdrop-blur-md"
            : isLightText
              ? "bg-transparent text-white"
              : "bg-transparent text-[#0C1030]"
        }`}
      >
        <div className="studio-container flex h-16 items-center justify-between gap-4">
          <a
            href="#hero"
            className="flex shrink-0 items-center gap-2.5 font-display text-lg font-bold tracking-tight whitespace-nowrap no-underline"
          >
            <span
              aria-hidden="true"
              className={`inline-flex h-8 w-8 items-center justify-center rounded-[10px] font-display text-xs font-bold ${
                isLightText
                  ? "bg-white/15 text-white ring-1 ring-white/25"
                  : "bg-[#2436E8] text-white"
              }`}
            >
              JS
            </span>
            <span>{profile.name}</span>
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const isCurrent = active === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  aria-current={isCurrent ? "location" : undefined}
                  className={`relative inline-flex min-h-[42px] items-center rounded-[12px] px-3.5 text-sm font-medium whitespace-nowrap no-underline transition-colors ${
                    isLightText
                      ? isCurrent
                        ? "text-white"
                        : "text-white/80 hover:bg-white/10 hover:text-white"
                      : isCurrent
                        ? "text-[#0C1030]"
                        : "text-[#0C1030]/75 hover:bg-[#0C1030]/[0.08] hover:text-[#0C1030]"
                  }`}
                >
                  {isCurrent && (
                    <motion.span
                      layoutId="desktop-nav-pill"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 32,
                      }}
                      className={`absolute inset-0 rounded-[12px] ${
                        isLightText ? "bg-white/[0.18]" : "bg-[#0C1030]/10"
                      }`}
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </a>
              );
            })}
            <a
              href={profile.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent("hero_resume_view", { source: "nav" })}
              className={`pressable ml-2 inline-flex min-h-[42px] shrink-0 items-center rounded-[12px] px-4 text-sm font-semibold whitespace-nowrap no-underline ${
                isLightText
                  ? "bg-white text-[#0C1030] hover:bg-[#EEF1F8]"
                  : "bg-[#2436E8] text-white hover:bg-[#1d2cc7]"
              }`}
            >
              Resume
            </a>
          </nav>

          {/* Mobile compact Resume CTA */}
          <a
            href={profile.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackEvent("hero_resume_view", { source: "nav_mobile" })
            }
            className={`pressable inline-flex min-h-[40px] items-center rounded-[12px] px-3.5 text-sm font-semibold whitespace-nowrap no-underline md:hidden ${
              isLightText
                ? "bg-white text-[#0C1030]"
                : "bg-[#2436E8] text-white"
            }`}
          >
            Resume
          </a>
        </div>
      </header>

      {/* Always-readable mobile bottom tab bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.14] bg-[#0C1030]/[0.95] text-white backdrop-blur-md md:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <ul className="mx-auto grid max-w-md grid-cols-5 px-1.5 py-1.5">
          {MOBILE_TABS.map(({ id, label, href, Icon }) => {
            const isActive = active === id;
            return (
              <li key={id} className="relative flex justify-center">
                <a
                  href={href}
                  onClick={() => setActive(id)}
                  aria-current={isActive ? "location" : undefined}
                  className={`relative flex min-h-[50px] w-full flex-col items-center justify-center gap-0.5 rounded-[12px] px-1 text-[11px] font-medium no-underline transition-colors ${
                    isActive ? "text-[#3DDC84]" : "text-white/80"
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
                      className="absolute inset-x-3 top-0.5 h-[3px] rounded-full bg-[#3DDC84]"
                      aria-hidden="true"
                    />
                  )}
                  <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                  <span>{label}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
