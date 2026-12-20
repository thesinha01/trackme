/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#e73a50',
        'primary-dark': '#c02b43',
        bg: '#ffffff',
        card: '#f8f9fa',
        text: '#202124',
        muted: '#5f6368',
        success: '#34a853',
        danger: '#ea4335',
        warning: '#fbbc05',
        border: '#dadce0',
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica', 'Arial', 'sans-serif'],
      },
    },
  },
  darkMode: 'class',
  plugins: [],
}