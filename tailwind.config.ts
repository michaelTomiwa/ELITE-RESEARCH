import type { Config } from "tailwindcss";

// Elite brand system: Ink navy (authority) + Scholar gold (prestige) + Parchment (calm reading surface)
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: { 950: "#060F1E", 900: "#0B1F3A", 800: "#13294B", 700: "#1E3A63", 500: "#3D5A86", 300: "#93A6C4" },
        gold: { 600: "#A8841B", 500: "#C9A227", 400: "#DDBB4E", 100: "#F6EBC8" },
        parchment: { 50: "#FBF9F4", 100: "#F7F3EA", 200: "#EDE5D3" },
        emerald: { 600: "#1F7A5C", 100: "#DDF1E8" },
        ember: { 600: "#C2410C", 100: "#FFEDD5" },
      },
      fontFamily: {
        serif: ["Fraunces Variable", "Fraunces", "Georgia", "serif"],
        sans: ["Inter Variable", "Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      boxShadow: { card: "0 1px 2px rgba(11,31,58,.06), 0 8px 24px -12px rgba(11,31,58,.18)" },
    },
  },
  plugins: [],
};
export default config;
