import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          50: "#EEF2F7",
          100: "#DCE4EE",
          200: "#B8C6DA",
          300: "#8FA3BF",
          400: "#5E7594",
          500: "#33475B", // primary institutional navy
          600: "#2A3B4D",
          700: "#1F2D3B",
          800: "#182430",
          900: "#111A22",
        },
        gold: {
          400: "#C9A24B",
          500: "#B08A34",
          600: "#8F6F28",
        },
      },
      fontFamily: {
        serif: ["'Source Serif 4'", "Georgia", "serif"],
        sans: ["'Public Sans'", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
