// Plain CommonJS on purpose: on Node 22.18+ Tailwind 3 loads a TypeScript config through Node's
// ES-module cache, which it cannot clear, so edits to tailwind.config.ts never reach a running dev server.

/** @type {import("tailwindcss").Config} */
module.exports = {
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Georgia", "serif"],
      },
      colors: {
        // Light theme: deep navy text, cool near-white surfaces, teal as the main colour
        // ("brass" keeps its old name so every component picks it up) and coral for hover/accents.
        ink: { DEFAULT: "#0f2530", 900: "#0a1b23", 800: "#14303c", 700: "#1d4150", 500: "#526a74", 400: "#7d939b", 300: "#b8c6cb" },
        paper: { DEFAULT: "#f7faf9", 2: "#ebf4f2", 3: "#d9eae6" },
        brass: { DEFAULT: "#0b7f7b", light: "#6fd6cf", dark: "#08615e" },
        coral: { DEFAULT: "#cc4125", light: "#ff8a6b", dark: "#a8331b" },
      },
      maxWidth: { site: "84rem" },
      keyframes: {
        "ken-burns": { "0%": { transform: "scale(1.08)" }, "100%": { transform: "scale(1)" } },
        "fade-up": { "0%": { opacity: "0", transform: "translateY(24px)" }, "100%": { opacity: "1", transform: "none" } },
      },
      animation: {
        // --intro: wait for the splash screen (set by .hero-intro); --ad: per-element stagger.
        "ken-burns": "ken-burns 9s ease-out var(--intro, 0s) both",
        "fade-up": "fade-up .9s cubic-bezier(.2,.7,.2,1) calc(var(--intro, 0s) + var(--ad, 0s)) both",
      },
    },
  },
  plugins: [],
};
