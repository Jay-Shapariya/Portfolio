/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        studio: "var(--studio)",
        ink: "var(--ink)",
        porcelain: "var(--porcelain)",
        success: "var(--success)",
        bounds: "var(--bounds)",
        // Temporary aliases kept until Phase 2 replaces legacy components.
        "ios-blue": "#2436E8",
        text: {
          primary: "#0C1030",
          secondary: "#3A4060",
          muted: "#5A6080",
        },
      },
      fontFamily: {
        display: [
          '"Bricolage Grotesque Variable"',
          '"Bricolage Grotesque"',
          "system-ui",
          "sans-serif",
        ],
        sans: [
          '"Instrument Sans Variable"',
          '"Instrument Sans"',
          "system-ui",
          "-apple-system",
          "sans-serif",
        ],
        mono: [
          '"JetBrains Mono Variable"',
          '"JetBrains Mono"',
          "ui-monospace",
          "SFMono-Regular",
          "monospace",
        ],
      },
      borderRadius: {
        btn: "14px",
        sheet: "28px",
      },
      maxWidth: {
        grid: "1240px",
      },
      transitionTimingFunction: {
        studio: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [],
};
