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
        background: "#FFFBF8",
        success: "#2A7A4B",
        grey: "#555555",
      },
      fontFamily: {
        heading: ["var(--font-fraunces)", "serif"],
        body: ["var(--font-dm-sans)", "sans-serif"],
      },
      borderRadius: {
        standard: "12px",
        pill: "99px",
      },
      boxShadow: {
        card: "0 4px 24px rgba(232,87,42,0.10)",
        nav: "0 2px 12px rgba(0,0,0,0.08)",
      },
      keyframes: {
        ticker: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-12px)" },
        },
        flicker: {
          "0%, 100%": { opacity: "1", transform: "scale(1)" },
          "50%": { opacity: "0.8", transform: "scale(1.05)" },
        },
      },
      animation: {
        ticker: "ticker 30s linear infinite",
        float: "float 3s ease-in-out infinite",
        flicker: "flicker 1.5s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
export default config;
