import type { Config } from "tailwindcss";

const tone = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: tone("bg"), surface: tone("surface"), elevated: tone("elevated"), line: tone("line"),
        ink: tone("ink"), secondary: tone("secondary"), muted: tone("muted"),
        accent: tone("accent"), brand: tone("brand"), success: tone("success"),
        danger: tone("danger"), warning: tone("warning")
      },
      fontFamily: {
        sans: ["Inter Variable", "Noto Sans Thai Variable", "system-ui", "sans-serif"]
      },
      boxShadow: {
        card: "0 2px 4px rgb(16 30 69 / 0.025)",
        elevated: "0 14px 46px rgb(9 21 44 / 0.14)"
      }
    }
  },
  plugins: []
};

export default config;
