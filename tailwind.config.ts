import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif",
        ],
      },
      colors: {
        mov: {
          bg: "#031824",
          deep: "#020F17",
          panel: "#062536",
          primary: "#064D74",
          bright: "#2B76A0",
          accent: "#77C2EB",
          text: "#F4FAFB",
          muted: "#8EA8AD",
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
