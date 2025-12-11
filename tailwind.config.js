/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts,tsx}",
    "./public/**/*.html"
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#e8f0fe',
          100: '#d2e3fc',
          200: '#aecbfa',
          300: '#8ab4f8',
          400: '#669df6',
          500: '#4285f4',
          600: '#1a73e8',
          700: '#1765cc',
          800: '#1357b0',
          900: '#0d4781',
        },
        secondary: {
          50: '#f6f8f7',
          100: '#e8f0fe',
          200: '#d2e3fc',
          300: '#aecbfa',
          400: '#8ab4f8',
          500: '#669df6',
          600: '#4285f4',
          700: '#1a73e8',
          800: '#1765cc',
          900: '#1357b0',
        }
      }
    },
  },
  plugins: [],
}