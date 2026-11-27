import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        utility: { 700: "#0f3d52", 800: "#092d3e" },
      },
    },
  },
  plugins: [],
};

export default config;
