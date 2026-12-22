module.exports = {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}', './node_modules/flowbite/**/*.js'],
  theme: {
    extend: {
      fontFamily: {
        rubik: ['Rubik', 'sans-serif'],
      },
      colors: {
        theme: {
          light: '#f3f4f6',
          dark: '#111827',
        },
        pokeball: {
          red: {
            DEFAULT: '#E3350D',
            dark: '#C62A08',
            deep: '#9E2006',
            light: '#FF6B4A',
          },
          white: '#F8F8F6',
          band: '#1F2937',
          dark: '#111827',
          grey: '#9CA3AF',
        },
      },
      backgroundImage: {
        hero: "url('/src/assets/images/backgrounds/hero.jpg')",
        auth: "url('/src/assets/images/backgrounds/auth.png')",
      },
    },
  },
  plugins: [require('flowbite/plugin')],
};
