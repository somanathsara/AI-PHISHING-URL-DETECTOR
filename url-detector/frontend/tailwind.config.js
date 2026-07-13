/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"JetBrains Mono"', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        signal: {
          safe: '#3ddc84',
          suspicious: '#ffb020',
          dangerous: '#ff4d4f',
        },
        ink: {
          950: '#0a0e10',
          900: '#0f1417',
          800: '#161c1f',
          700: '#1f2629',
          600: '#2a3236',
        },
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(61, 220, 132, 0.15), 0 0 24px rgba(61, 220, 132, 0.08)',
      },
    },
  },
  plugins: [],
};
