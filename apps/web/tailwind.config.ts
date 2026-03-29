import type { Config } from "tailwindcss";

export default {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        background: "#0A0F1C",
        primary: "#0B2A4A",
        secondary: "#1F5FA9",
        accent: "#19B5C8",
        glow: "#4FD1E0",
        surface: "#101A2F",
        border: "rgba(79, 209, 224, 0.16)"
      },
      fontFamily: {
        sans: ["var(--font-space-grotesk)"],
        mono: ["var(--font-jetbrains-mono)"]
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(79, 209, 224, 0.18), 0 0 22px rgba(79, 209, 224, 0.15)",
        card: "0 24px 80px rgba(3, 9, 22, 0.5)"
      },
      backgroundImage: {
        grid: "linear-gradient(rgba(79, 209, 224, 0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(79, 209, 224, 0.07) 1px, transparent 1px)"
      },
      keyframes: {
        pulseLine: {
          "0%, 100%": { opacity: "0.35", transform: "scaleX(0.96)" },
          "50%": { opacity: "1", transform: "scaleX(1)" }
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" }
        }
      },
      animation: {
        pulseLine: "pulseLine 2.4s ease-in-out infinite",
        shimmer: "shimmer 2.4s linear infinite"
      }
    }
  },
  plugins: []
} satisfies Config;

