import { useEffect } from "react";

function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function lerpRgb(a, b, t) {
  const r = Math.round(a[0] + (b[0] - a[0]) * t);
  const g = Math.round(a[1] + (b[1] - a[1]) * t);
  const bl = Math.round(a[2] + (b[2] - a[2]) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

const STOPS = [
  { id: "hero", rgb: hexToRgb("#2436E8") },
  { id: "about", rgb: hexToRgb("#0C1030") },
  { id: "all-apps", rgb: hexToRgb("#EEF1F8") },
  { id: "stack", rgb: hexToRgb("#0C1030") },
  { id: "experience", rgb: hexToRgb("#EEF1F8") },
  { id: "contact", rgb: hexToRgb("#2436E8") },
];

/**
 * Plateaus-and-ramps continuous background:
 * Holds exact brand colors across each section's body and blends smoothly over ~280px at every boundary.
 */
export default function useContinuousBackground() {
  useEffect(() => {
    const root = document.documentElement;
    const rampHalf = 140;

    const update = () => {
      const appsEl = document.getElementById("apps");
      if (appsEl) {
        const ar = appsEl.getBoundingClientRect();
        if (ar.top <= 4 && ar.bottom >= window.innerHeight * 0.5) {
          return; // #apps smoothly blends --bg-color across app backdrops
        }
      }

      // Place the blend probe in the lower viewport band so incoming light/dark
      // section headings always land on their matching background contrast.
      const probe = window.scrollY + window.innerHeight * 0.78;
      const sections = STOPS.map((s) => {
        const el = document.getElementById(s.id);
        if (!el) return null;
        const top = el.getBoundingClientRect().top + window.scrollY;
        return { id: s.id, top, rgb: s.rgb };
      }).filter(Boolean);

      if (sections.length === 0) return;

      let activeIdx = 0;
      for (let i = 0; i < sections.length; i += 1) {
        if (probe >= sections[i].top) activeIdx = i;
      }

      const curr = sections[activeIdx];
      const prev = sections[activeIdx - 1];
      const next = sections[activeIdx + 1];

      let color = lerpRgb(curr.rgb, curr.rgb, 0);

      if (prev && probe - curr.top < rampHalf) {
        const t = 0.5 + (probe - curr.top) / (rampHalf * 2);
        color = lerpRgb(prev.rgb, curr.rgb, Math.max(0, Math.min(1, t)));
      } else if (next && next.top - probe < rampHalf) {
        const t = 0.5 - (next.top - probe) / (rampHalf * 2);
        color = lerpRgb(curr.rgb, next.rgb, Math.max(0, Math.min(1, t)));
      }

      root.style.setProperty("--bg-color", color);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
}
