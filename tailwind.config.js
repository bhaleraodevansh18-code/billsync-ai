/** @type {import('tailwindcss').Config} */
// n8n-inspired dark theme. Existing utility names (bg-white, text-navy, text-slate2, border-slate-*)
// are remapped here so every page picks up the new look.
const dark = { bg: '#0f0b1a', panel: '#171225', raised: '#1f1932', line: '#2c2540', line2: '#3a3252' };

export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: '#F4F1FF',          // main text
        slate2: '#a79fbd',        // secondary text
        surface: dark.panel,
        brand: { DEFAULT: '#ff6d5a', dark: '#f0523d' }, // n8n coral
        warn: 'rgba(250,204,21,.16)',
        danger: 'rgba(248,113,113,.2)',
        emerald: { 50: 'rgba(52,211,153,.12)', 100: 'rgba(52,211,153,.15)', 200: '#065f46', 700: '#34d399', 800: '#6ee7b7' },
        yellow: { 600: '#facc15', 700: '#facc15', 800: '#fde047' },
        red: { 300: '#f87171', 400: '#f87171', 500: '#f87171', 600: '#f87171' },
      },
      backgroundColor: {
        white: dark.bg,
        navy: dark.line2,
        'slate-100': dark.raised,
        'slate-200': dark.line,
      },
      borderColor: {
        'slate-100': dark.line,
        'slate-200': dark.line,
        'slate-300': dark.line2,
        'slate-400': dark.line2,
      },
      divideColor: { 'slate-100': dark.line },
      fontFamily: { sans: ['Inter', 'ui-sans-serif', 'system-ui', 'Segoe UI', 'sans-serif'] },
      keyframes: {
        fadeUp: { '0%': { opacity: 0, transform: 'translateY(16px)' }, '100%': { opacity: 1, transform: 'none' } },
        fall: { '0%': { opacity: 0, transform: 'translateY(-70px) rotate(-6deg)' }, '60%': { opacity: 1 }, '100%': { opacity: 1, transform: 'translateY(0) rotate(0)' } },
        scan: { '0%': { top: '0%' }, '100%': { top: '100%' } },
        rowIn: { '0%': { opacity: 0, transform: 'translateX(-12px)' }, '100%': { opacity: 1, transform: 'none' } },
        pop: { '0%': { opacity: 0, transform: 'scale(.8)' }, '70%': { transform: 'scale(1.05)' }, '100%': { opacity: 1, transform: 'scale(1)' } },
        grow: { '0%': { width: '0%' }, '100%': { width: '100%' } },
        flash: { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.55 } },
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-6px)' } },
        dash: { to: { strokeDashoffset: -24 } },
        glow: { '0%,100%': { opacity: 0.55 }, '50%': { opacity: 0.9 } },
      },
      animation: {
        fadeUp: 'fadeUp .7s ease-out both',
        fall: 'fall .9s cubic-bezier(.2,.8,.2,1) both',
        scan: 'scan 1.6s ease-in-out infinite alternate',
        rowIn: 'rowIn .5s ease-out both',
        pop: 'pop .5s ease-out both',
        grow: 'grow 2s linear both',
        flash: 'flash 1.2s ease-in-out 2',
        float: 'float 3s ease-in-out infinite',
        dash: 'dash 1s linear infinite',
        glow: 'glow 6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
