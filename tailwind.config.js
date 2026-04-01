/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',

  content: ['./app/**/*.{js,ts,tsx}', './Components/**/*.{js,ts,tsx}', './Hooks/**/*.{js,ts,tsx}'],

  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e',
        },
        'dark-blue': {
          50: '#bae6fd',
          100: '#7dd3fc',
          200: '#38bdf8',
          300: '#0ea5e9',
          400: '#0284c7',
          500: '#0369a1',
          600: '#075985',
          700: '#0c4a6e',
          800: '#082f49',
          900: '#041f33',
        },
      },
    },
  },
  plugins: [],
};

