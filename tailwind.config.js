/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'brand-primary': '#4f46e5',
        'brand-secondary': '#7c3aed',
        'brand-light': '#6366f1',
        'brand-dark': '#312e81',
        'background': '#111827',
        'surface': '#1f2937',
        'text-primary': '#f9fafb',
        'text-secondary': '#d1d5db',
        'accent': '#a78bfa',
      },
      keyframes: {
        'fade-in': {
            '0%': { opacity: '0', transform: 'translateY(-10px)' },
            '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.5s ease-out forwards',
      }
    },
  },
  plugins: [],
}
