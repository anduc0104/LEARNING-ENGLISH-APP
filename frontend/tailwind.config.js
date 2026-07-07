/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "Segoe UI", "sans-serif"]
      },
      colors: {
        ink: "#202124",
        paper: "#f7f8f6",
        line: "#d8ded8",
        mint: "#2f9b73",
        plum: "#6d5bd0",
        coral: "#d95f59",
        honey: "#c98a18"
      }
    }
  },
  plugins: []
};
