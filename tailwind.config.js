/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        navy: {
          50: '#f0f4f8',
          500: '#4c70ba',
          600: '#3b5998',
          700: '#233554',
          800: '#112240',
          900: '#0a192f',
        },
      },
    },
  },
  plugins: [],
}
