export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Roboto", "ui-sans-serif", "system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Helvetica Neue", "Arial", "Noto Sans", "sans-serif"],
      },
      colors: {
        primary: {
          DEFAULT: "#ff6b00",
          50: "#fff7f2",
          100: "#ffead9",
          200: "#ffd2b3",
          300: "#ffba8c",
          400: "#ffa267",
          500: "#ff8940",
          600: "#ff6b00", // primary
          700: "#e05e00",
          800: "#b94a00",
          900: "#803400",
        },
      },
    },
  },
  plugins: [],
};