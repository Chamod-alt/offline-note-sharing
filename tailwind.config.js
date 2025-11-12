/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class", // or 'media'
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#3b82f6", // blue-500
        background: {
          light: "#f8fafc", // very light gray
          dark: "#0f172a",  // deep slate-900
        },
        text: {
          light: "#1e293b", // slate-800
          dark: "#e2e8f0",  // slate-200
          mutedLight: "#475569", // slate-600
          mutedDark: "#94a3b8",  // slate-400
        },
      },
    },
  },
  plugins: [],
};
