/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#0B162C',
          900: '#112240',
          800: '#172E54',
          700: '#1E3A68',
          600: '#294A7F',
        },
        brand: {
          emerald: '#0D9488',
          teal: '#0F766E',
          blue: '#0F766E',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
