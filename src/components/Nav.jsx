import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  LuBriefcase,
  LuGraduationCap,
  LuHome,
  LuLayers,
  LuLayoutGrid,
  LuMail,
  LuMenu,
  LuSmartphone,
  LuUser,
  LuX,
} from "react-icons/lu";
import { profile } from "../data/profile";
import { trackEvent } from "../hooks/useAnalytics";

const NAV_ITEMS = [
  { id: "hero", label: "Home", href: "#hero", Icon: LuHome },
  { id: "about", label: "About", href: "#about", Icon: LuUser },
  { id: "apps", label: "Apps", href: "#apps", Icon: LuSmartphone },
  { id: "all-apps", label: "All Apps", href: "#all-apps", Icon: LuLayoutGrid },
  { id: "stack", label: "Stack", href: "#stack", Icon: LuLayers },
  { id: "experience", label: "Experience", href: "#experience", Icon: LuBriefcase },
  { id: "education", label: "Education", href: "#education", Icon: LuGraduationCap },
  { id: "contact", label: "Contact", href: "#contact", Icon: LuMail },
];

const MOBILE_PRIMARY_TABS = [
  { id: "hero", label: "Home", href: "#hero", Icon: LuHome },
  { id: "about", label: "About", href: "#about", Icon: LuUser },
  { id: "apps", label: "Apps", href: "#apps", Icon: LuSmartphone },
  { id: "stack", label: "Stack", href: "#stack", Icon: LuLayers },
];

const SECTION_TONES = {
  hero: "light",
  about: "light",
  apps: "light",
  "all-apps": "dark",
  stack: "light",
  experience: "dark",
  education: "light",
  contact: "light",
};

export default function Nav() {
  const [active, setActive] = useState("hero");
  const [scrolled, setScrolled] = useState(false);
  const [headerTone, setHeaderTone] = useState("light");
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const trackedIds = NAV_ITEMS.map((item) => item.id);

    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 64);

      const probeY = 84;
      let currentSection = "hero";
      for (const id of trackedIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY) {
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

      setActive(currentSection);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [drawerOpen]);

  const isLightText = headerTone === "light";

  return (
    <>
      {/* Sleek floating glass top bar covering every section */}
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
          scrolled
            ? isLightText
              ? "border-b border-white/10 bg-[#060A1D]/78 text-white backdrop-blur-xl"
              : "border-b border-[#080D24]/10 bg-[#F1F4FA]/90 text-[#080D24] backdrop-blur-xl"
            : isLightText
              ? "bg-transparent text-white"
              : "bg-transparent text-[#080D24]"
        }`}
      >
        <div className="studio-container flex h-16 items-center justify-between gap-3">
          <a
            href="#hero"
            className="flex shrink-0 items-center gap-2.5 font-display text-base font-bold tracking-tight whitespace-nowrap no-underline xl:text-lg"
          >
            <span
              aria-hidden="true"
              className={`inline-flex h-8 w-8 items-center justify-center rounded-[10px] font-mono text-xs font-bold ${
                isLightText
                  ? "bg-white/15 text-white ring-1 ring-white/25"
                  : "bg-[#1C2DE0] text-white"
              }`}
            >
              JS
            </span>
            <span>{profile.name}</span>
          </a>

          {/* Complete Desktop Navigation — all sections visible */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-0.5 lg:flex"
          >
            {NAV_ITEMS.map((item) => {
              const isCurrent = active === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  aria-current={isCurrent ? "location" : undefined}
                  className={`relative inline-flex min-h-[40px] items-center rounded-[12px] px-2.5 text-[13px] font-medium whitespace-nowrap no-underline transition-colors xl:px-3 ${
                    isLightText
                      ? isCurrent
                        ? "text-white"
                        : "text-white/75 hover:bg-white/10 hover:text-white"
                      : isCurrent
                        ? "text-[#080D24]"
                        : "text-[#080D24]/70 hover:bg-[#080D24]/8 hover:text-[#080D24]"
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
                        isLightText ? "bg-white/18" : "bg-[#080D24]/10"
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
              className={`pressable ml-2 inline-flex min-h-[40px] shrink-0 items-center rounded-[12px] px-3.5 text-[13px] font-semibold whitespace-nowrap no-underline ${
                isLightText
                  ? "bg-white text-[#080D24] hover:bg-[#EEF1F8]"
                  : "bg-[#1C2DE0] text-white hover:bg-[#1725bd]"
              }`}
            >
              Resume
            </a>
          </nav>

          {/* Compact Mobile / Tablet actions */}
          <div className="flex items-center gap-2 lg:hidden">
            <a
              href={profile.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackEvent("hero_resume_view", { source: "nav_mobile" })
              }
              className={`pressable inline-flex min-h-[42px] items-center rounded-[12px] px-3 text-xs font-semibold whitespace-nowrap no-underline ${
                isLightText
                  ? "bg-white text-[#080D24]"
                  : "bg-[#1C2DE0] text-white"
              }`}
            >
              Resume
            </a>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open all navigation links"
              aria-expanded={drawerOpen}
              aria-controls="mobile-nav-drawer"
              className={`pressable inline-flex h-[42px] w-[42px] items-center justify-center rounded-[12px] border ${
                isLightText
                  ? "border-white/25 bg-white/10 text-white"
                  : "border-[#080D24]/20 bg-white text-[#080D24]"
              }`}
            >
              <LuMenu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Slide-in full navigation drawer for mobile & tablet */}
      <AnimatePresence>
        {drawerOpen && (
          <div
            className="fixed inset-0 z-50 lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
          >
            <motion.button
              type="button"
              aria-label="Close navigation menu"
              className="absolute inset-0 bg-[#060A1D]/70 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
            />
            <motion.nav
              id="mobile-nav-drawer"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-y-0 right-0 flex w-[min(320px,84vw)] flex-col border-l border-white/15 bg-[#080D24] p-6 text-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <span className="font-display text-lg font-bold">
                  Navigation
                </span>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close navigation"
                  className="pressable inline-flex h-11 w-11 items-center justify-center rounded-[12px] border border-white/15 bg-white/5 text-white"
                >
                  <LuX className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <ul className="mt-5 flex flex-1 flex-col gap-1.5 overflow-y-auto">
                {NAV_ITEMS.map(({ id, label, href, Icon }) => {
                  const isCurrent = active === id;
                  return (
                    <li key={id}>
                      <a
                        href={href}
                        onClick={() => {
                          setActive(id);
                          setDrawerOpen(false);
                        }}
                        aria-current={isCurrent ? "location" : undefined}
                        className={`flex min-h-[48px] items-center gap-3 rounded-[14px] px-4 text-base font-medium no-underline transition-colors ${
                          isCurrent
                            ? "bg-[#1C2DE0] text-white"
                            : "text-white/80 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                        <span>{label}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>

              <a
                href={profile.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  trackEvent("hero_resume_view", { source: "nav_drawer" });
                  setDrawerOpen(false);
                }}
                className="pressable mt-4 flex min-h-[48px] items-center justify-center rounded-[14px] bg-white px-5 text-sm font-semibold text-[#080D24] no-underline"
              >
                View Resume
              </a>
            </motion.nav>
          </div>
        )}
      </AnimatePresence>

      {/* Native-style mobile bottom tab bar revealed after scroll */}
      <AnimatePresence>
        {scrolled && (
          <motion.nav
            aria-label="Mobile quick navigation"
            initial={{ y: 96, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 96, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 bottom-0 z-40 border-t border-white/12 bg-[#080D24]/92 backdrop-blur-xl md:hidden"
            style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
          >
            <ul className="mx-auto grid max-w-md grid-cols-5 px-2 py-1.5">
              {MOBILE_PRIMARY_TABS.map(({ id, label, href, Icon }) => {
                const isActive = active === id;
                return (
                  <li key={id} className="relative flex justify-center">
                    <a
                      href={href}
                      onClick={() => setActive(id)}
                      aria-current={isActive ? "location" : undefined}
                      className={`relative flex min-h-[50px] w-full flex-col items-center justify-center gap-0.5 rounded-[12px] px-1 text-[11px] font-medium no-underline transition-colors ${
                        isActive ? "text-[#00E5FF]" : "text-white/65"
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
                          className="absolute inset-x-3 top-0.5 h-[3px] rounded-full bg-[#00E5FF]"
                          aria-hidden="true"
                        />
                      )}
                      <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                      <span>{label}</span>
                    </a>
                  </li>
                );
              })}
              <li className="flex justify-center">
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  className={`flex min-h-[50px] w-full flex-col items-center justify-center gap-0.5 rounded-[12px] px-1 text-[11px] font-medium transition-colors ${
                    ["all-apps", "experience", "education", "contact"].includes(
                      active
                    )
                      ? "text-[#00E5FF]"
                      : "text-white/65"
                  }`}
                >
                  <LuMenu className="h-[18px] w-[18px]" aria-hidden="true" />
                  <span>More</span>
                </button>
              </li>
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
