import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0e0f12',
        panel: '#15171b',
        'panel-2': '#1b1e23',
        'panel-3': '#23262c',
        line: '#2c3037',
        gold: '#e2c391',
        'gold-dim': '#c5a878',
        ivory: '#ece9e2',
        muted: '#a6a29a',
        danger: '#ff8b80',
        'danger-bg': '#3a1512',
        success: '#8fd6a8',
        'success-bg': '#12291c',
      },
      fontFamily: {
        serif: ['var(--font-playfair)', 'Playfair Display', 'Georgia', 'serif'],
        sans: ['var(--font-jakarta)', 'Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      letterSpacing: {
        caps: '0.16em',
      },
    },
  },
  plugins: [],
};

export default config;
