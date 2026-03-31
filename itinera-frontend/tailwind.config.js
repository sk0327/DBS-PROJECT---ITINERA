/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      colors: {
        'brand-navy': '#1e3a5f',
        'brand-amber': '#f59e0b',
        'brand-light': '#f8fafc',
      }
    },
  },
  plugins: [],
}
