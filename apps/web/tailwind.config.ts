import type { Config } from "tailwindcss";

// Minimal config for Milestone 3. The full design-token system lands in
// Milestone 4 (app shell + dark mode).
const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {},
  },
  plugins: [],
};

export default config;
