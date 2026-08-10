/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        void: {
          DEFAULT: "#0A0E14",
          panel: "#12171F",
          rail: "#0D1218",
          border: "#1F2733",
        },
        power: {
          DEFAULT: "#F2A93B",
          dim: "#7A5A22",
        },
        signal: {
          DEFAULT: "#35C4C9",
          dim: "#1D6B6E",
        },
        alert: {
          DEFAULT: "#E8564F",
          dim: "#7A2E2A",
        },
        ink: {
          DEFAULT: "#E7ECEF",
          muted: "#7C8896",
          faint: "#4B5563",
        },
      },
      fontFamily: {
        display: ["var(--font-space-grotesk)", "sans-serif"],
        sans: ["var(--font-inter)", "sans-serif"],
        mono: ["var(--font-jetbrains)", "monospace"],
      },
      boxShadow: {
        panel: "0 0 0 1px rgba(255,255,255,0.04), 0 8px 24px rgba(0,0,0,0.4)",
        glow: "0 0 24px rgba(53, 196, 201, 0.25)",
      },
      keyframes: {
        pulseDot: {
          "0%, 100%": { opacity: "1", transform: "scale(1)" },
          "50%": { opacity: "0.4", transform: "scale(0.85)" },
        },
      },
      animation: {
        pulseDot: "pulseDot 2s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
