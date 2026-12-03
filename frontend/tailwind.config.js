/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        burgundy: {
          dark: '#2B060E',
          primary: '#3A0813',
          light: '#58121E',
        },
        rose: {
          bg: '#FDF5F6',
          card: '#FCEBED',
          border: '#F0D5D8',
          accent: '#E8A2AE',
        },
        gold: {
          accent: '#E0BCB0',
        },
        ink: {
          dark: '#26050C',
          muted: '#755257',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
