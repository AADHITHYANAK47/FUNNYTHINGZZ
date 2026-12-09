/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#ffffff',
        'obsidian-elevated': '#fdf8f9',
        violetglow: '#e11d48',
        magentaglow: '#be123c',
        electricblue: '#0284c7',
        crown: '#b45309',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        neon: '0 14px 36px rgba(225, 29, 72, 0.16)',
        gold: '0 10px 26px rgba(180, 83, 9, 0.14)',
      },
    },
  },
  plugins: [],
};
