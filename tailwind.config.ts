import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cocoa: {
          50: "#F9F5F3",
          100: "#F0E7E2",
          200: "#DFCAC0",
          300: "#CBAAA0",
          400: "#A87A6D",
          500: "#7A4E42",
          600: "#5A342B",
          700: "#44241C",
          800: "#321912",
          900: "#22100B",
          950: "#150906",
        },
        cream: {
          50: "#FCFAF6",
          100: "#F8F4EC",
          200: "#F1E8D9",
          300: "#E8DAC2",
          400: "#DBC7A6",
          500: "#C7AD84",
          600: "#AC9065",
          700: "#8B724B",
          800: "#6B5637",
          900: "#4A3B25",
        },
        parchment: {
          light: "#FAF7F2",
          DEFAULT: "#F4EFE6",
          dark: "#ECE4D6",
        },
        blush: {
          50: "#FDF7F5",
          100: "#FBEFEA",
          200: "#F7DFD6",
          300: "#EEBFB0",
          400: "#DF9C88",
          500: "#CE7860",
          600: "#B95C44",
        },
        sage: {
          50: "#F6F8F5",
          100: "#EAF0E8",
          200: "#D5E1D1",
          300: "#B4C8AF",
          400: "#8FA989",
          500: "#708D69",
          600: "#587152",
        },
        gold: {
          400: "#D4AF37",
          500: "#C59B27",
          600: "#A98018",
        },
      },
      fontFamily: {
        serif: ["var(--font-heading)", "var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-body)", "var(--font-sans)", "-apple-system", "BlinkMacSystemFont", "sans-serif"],
        script: ["var(--font-script)", "cursive"],
      },
      boxShadow: {
        soft: "0 2px 15px -3px rgba(34, 16, 11, 0.05), 0 4px 6px -4px rgba(34, 16, 11, 0.03)",
        elevated: "0 10px 25px -5px rgba(34, 16, 11, 0.08), 0 8px 10px -6px rgba(34, 16, 11, 0.04)",
        boutique: "0 20px 40px -15px rgba(34, 16, 11, 0.12)",
      },
      borderRadius: {
        boutique: "12px",
      },
    },
  },
  plugins: [],
};

export default config;
