import type { Config } from "tailwindcss";

export default {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["ui-sans-serif", "system-ui", "SF Pro Display", "SF Pro Text", "Inter", "Helvetica", "Arial", "sans-serif"],
      },
      colors: {
        ink: {
          50: "#f7f7f8",
          100: "#efeff1",
          200: "#d8d8dd",
          300: "#b8b8c1",
          400: "#8f8fa0",
          500: "#6b6b7d",
          600: "#4f4f60",
          700: "#3a3a49",
          800: "#262632",
          900: "#14141c",
        },
      },
      boxShadow: {
        soft: "0 10px 30px rgba(0,0,0,0.08)",
      },
    },
  },
  plugins: [],
} satisfies Config;
