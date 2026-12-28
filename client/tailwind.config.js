/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Space Grotesk"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        surface: {
          DEFAULT: '#090b10',
          elevated: '#0f131b',
          card: 'rgba(17, 22, 32, 0.72)',
        },
        accent: {
          DEFAULT: 'rgb(var(--accent-rgb) / <alpha-value>)',
          secondary: 'rgb(var(--accent-2-rgb) / <alpha-value>)',
        },
      },
      boxShadow: {
        glow: '0 0 40px -10px rgba(var(--accent-rgb), 0.45)',
        'glow-sm': '0 0 24px -8px rgba(var(--accent-rgb), 0.4)',
      },
    },
  },
  plugins: [],
};
