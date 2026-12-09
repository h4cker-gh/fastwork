/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        purple: {
          700: '#9333EA',
          800: '#7E22CE',
          300: '#DDD6FE',
        },
      },
    },
  },
  plugins: [],
}
