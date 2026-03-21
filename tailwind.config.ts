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
        primary: "#E8572A",
        secondary: "#1A3557",
        bg: "#FFFBF8",
        success: "#2A7A4B",
        grey: "#555555",
        black: "#0A0A0A",
      },
      fontFamily: {
        heading: ["var(--font-fraunces)", "serif"],
        body: ["var(--font-dm-sans)", "sans-serif"],
      },
      boxShadow: {
        brutal: "4px 4px 0px 0px #0A0A0A",
        "brutal-sm": "2px 2px 0px 0px #0A0A0A",
        "brutal-lg": "6px 6px 0px 0px #0A0A0A",
        "brutal-primary": "4px 4px 0px 0px #E8572A",
        "brutal-hover": "6px 6px 0px 0px #0A0A0A",
        nav: "0 2px 0 0 #0A0A0A",
      },
      keyframes: {
        ticker: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0) rotate(-2deg)" },
          "50%": { transform: "translateY(-10px) rotate(-2deg)" },
        },
        flicker: {
          "0%, 100%": { opacity: "1", transform: "scale(1)" },
          "50%": { opacity: "0.85", transform: "scale(1.08)" },
        },
      },
      animation: {
        ticker: "ticker 25s linear infinite",
        float: "float 3s ease-in-out infinite",
        flicker: "flicker 1.5s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
export default config;
