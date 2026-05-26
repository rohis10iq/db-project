// Tailwind configuration for the demo UI.
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Space Grotesk", "ui-sans-serif", "system-ui", "sans-serif"],
        serif: ["Spectral", "ui-serif", "Georgia", "serif"],
      },
      colors: {
        ink: "#10172a",
        dune: "#f7f3ef",
        tide: "#d8e3e7",
        sage: "#3e5e5d",
        ember: "#ef6b4d",
        cobalt: "#274c77",
      },
      boxShadow: {
        soft: "0 12px 30px rgba(16, 23, 42, 0.12)",
        crisp: "0 8px 18px rgba(16, 23, 42, 0.15)",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-6px)" },
        },
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        float: "float 6s ease-in-out infinite",
        fadeUp: "fadeUp 0.6s ease-out both",
      },
    },
  },
  plugins: [],
}
