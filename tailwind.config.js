/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./pages/**/*.html",
    "./js/**/*.js",
  ],
  theme: {
    extend: {
      colors: {
        'secure-blue': '#1e40af',
        'trust-green': '#16a34a',
        'emergency-red': '#dc2626',
        'warning-orange': '#ea580c',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'countdown': 'countdown 1s linear forwards',
      },
    },
  },
  plugins: [],
}
