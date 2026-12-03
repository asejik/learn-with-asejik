import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Light version of asejik.com's palette (docs/DESIGN.md section 2).
        // `slate` is the warm ink-to-paper neutral scale and `brand` is gold,
        // so every existing class picks up the look from here.
        white: "#ffffff",
        slate: {
          50: "#fbf8f2", // page paper
          100: "#f4efe6", // ivory
          200: "#e2d8c6", // hairlines
          300: "#c9bda8",
          400: "#8a8172", // icons only
          500: "#5e574b", // muted text
          600: "#4d473d",
          700: "#3d372e", // body text
          800: "#29251e",
          900: "#16140f", // ink
        },
        brand: {
          50: "#fdf3e1", // selected and hover fills
          100: "#fbe3b8",
          200: "#f5c97e",
          300: "#f0b75a", // button hover
          400: "#e8a33d", // Gold: button and bar fills, always with ink text and an ink border
          500: "#9a5f12", // large display words
          600: "#7a4a0c", // Gold-brown: links and small gold text
          700: "#643c09",
          800: "#4e2f07",
          900: "#3a2305",
          950: "#2a1904",
        },
        editorial: {
          canvas: "#fbf8f2",
          surface: "#ffffff",
          muted: "#f4efe6",
          ink: "#16140f",
          secondary: "#3d372e",
          border: "#e2d8c6",
        },
        // Cards by job (docs/DESIGN.md, Cards by job): "read" is the faint tint for
        // things to read or respond to; things to tap are white with a firm border.
        surface: {
          read: "#f2ebdd",
        },
        feedback: {
          correctBg: "#ecfdf5",
          correctBorder: "#059669",
          correctText: "#065f46",
          incorrectBg: "#fffbeb",
          incorrectBorder: "#d97706",
          incorrectText: "#92400e",
          infoBg: "#f0f9ff",
          infoBorder: "#0284c7",
          infoText: "#075985",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      // Direction A (docs/DESIGN.md section 5): things to tap sit on a solid ink shadow.
      boxShadow: {
        pop: "4px 4px 0 0 #16140f",
        "pop-sm": "2px 2px 0 0 #16140f",
      },
      minHeight: {
        tap: "44px",
      },
      minWidth: {
        tap: "44px",
      },
      // Short, one-off motions (docs/DESIGN.md, Motion). globals.css switches
      // every animation off when the device asks for reduced motion.
      keyframes: {
        fadeIn: { from: { opacity: "0" }, to: { opacity: "1" } },
        slideUp: {
          from: { opacity: "0", transform: "translateY(16px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        slideInRight: { from: { transform: "translateX(100%)" }, to: { transform: "translateX(0)" } },
        shake: {
          "0%, 100%": { transform: "translateX(0)" },
          "25%": { transform: "translateX(-4px)" },
          "75%": { transform: "translateX(4px)" },
        },
      },
      animation: {
        fadeIn: "fadeIn 200ms ease-out",
        slideUp: "slideUp 220ms ease-out",
        slideInRight: "slideInRight 220ms ease-out",
        shake: "shake 240ms ease-in-out",
      },
    },
  },
  plugins: [],
};

export default config;
