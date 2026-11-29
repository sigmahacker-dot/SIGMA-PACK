import type { Config } from "tailwindcss";

// Flex-style theme: surfaces and ink are CSS variables so the whole site
// flips between Day mode (light lavender) and Night mode (deep navy)
// via [data-theme="dark"] on <html>. Brand is a fixed violet in both modes.
const v = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: v("c-bg"),
          700: v("c-surface2"),
          800: v("c-surface"),
          900: v("c-bg"),
          950: v("c-bg2"),
        },
        slate: {
          100: v("ink-100"),
          200: v("ink-200"),
          300: v("ink-300"),
          400: v("ink-400"),
          500: v("ink-500"),
          600: v("ink-500"),
          700: v("ink-400"),
          800: v("ink-300"),
          900: v("ink-200"),
        },
        brand: {
          DEFAULT: "#7C3AED",
          light: "#8B5CF6",
          dark: "#6D28D9",
        },
        background: "var(--background)",
        foreground: "var(--foreground)",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["Plus Jakarta Sans", "Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
