/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#06040b',
        'obsidian-elevated': '#0f0a1a',
        violetglow: '#8b5cf6',
        magentaglow: '#d946ef',
        electricblue: '#38bdf8',
        crown: '#facc15',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        neon: '0 0 32px rgba(139, 92, 246, 0.28)',
        gold: '0 0 24px rgba(250, 204, 21, 0.18)',
      },
    },
  },
  plugins: [],
};
