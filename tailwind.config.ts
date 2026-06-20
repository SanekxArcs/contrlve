import type { Config } from "tailwindcss"

const config: Config = {
  content: [
    "./contents/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./popup.tsx"
  ],
  theme: {
    extend: {
      colors: {
        meet: {
          dark: "#202124",
          surface: "#2d2e30",
          hover: "#3c3f41",
          border: "#5f6368",
          blue: "#8ab4f8",
          green: "#81c995",
          yellow: "#fdd663",
          red: "#f28b82",
          text: "#e8eaed",
          muted: "#9aa0a6"
        }
      },
      keyframes: {
        "slide-up": {
          "0%": { transform: "translateY(24px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" }
        },
        "fade-in": {
          "0%": { opacity: "0", transform: "scale(0.95)" },
          "100%": { opacity: "1", transform: "scale(1)" }
        },
        "score-bump": {
          "0%": { transform: "scale(1)" },
          "40%": { transform: "scale(1.4)" },
          "100%": { transform: "scale(1)" }
        },
        "word-enter": {
          "0%": { opacity: "0", transform: "translateY(12px) scale(0.92)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" }
        },
        "pulse-ring": {
          "0%": { transform: "scale(1)", opacity: "1" },
          "100%": { transform: "scale(1.5)", opacity: "0" }
        },
        "timer-end": {
          "0%, 100%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.06)" }
        }
      },
      animation: {
        "slide-up": "slide-up 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)",
        "fade-in": "fade-in 0.2s ease-out",
        "score-bump": "score-bump 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)",
        "word-enter": "word-enter 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)",
        "word-enter-2": "word-enter 0.4s 0.07s cubic-bezier(0.34, 1.56, 0.64, 1) both",
        "word-enter-3": "word-enter 0.4s 0.14s cubic-bezier(0.34, 1.56, 0.64, 1) both",
        "pulse-ring": "pulse-ring 1s ease-out infinite",
        "timer-end": "timer-end 0.5s ease-in-out 3"
      }
    }
  },
  plugins: []
}

export default config
