module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx,html}",
    "./script.js"
  ],
  theme: {
    extend: {
      fontFamily: {
        header: ['"DM Sans"', '"Syne"', 'sans-serif'],
        comics: ['"Bangers"', 'sans-serif'],
        default: ['"Montserrat"', 'sans-serif'],
      },
    },
  },
  plugins: [],
} 