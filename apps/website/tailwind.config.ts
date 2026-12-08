import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        surface: '#121315',
        background: '#121315',
        'surface-container-lowest': '#0d0e10',
        'surface-container-low': '#1b1c1e',
        'surface-container': '#1f2022',
        'surface-container-high': '#292a2c',
        'surface-container-highest': '#343537',
        'surface-variant': '#343537',
        'on-surface': '#e3e2e5',
        'on-surface-variant': '#d0c5b7',
        'on-background': '#e3e2e5',
        primary: '#e2c391',
        'primary-container': '#c5a878',
        'primary-fixed': '#fedeaa',
        'on-primary': '#402d08',
        'on-primary-container': '#513d17',
        secondary: '#c6c6cb',
        'secondary-container': '#4a4b50',
        'on-secondary': '#2f3035',
        outline: '#998f82',
        'outline-variant': '#4d463b',
        tertiary: '#c5c7cf',
        error: '#ffb4ab',
        'error-container': '#93000a',
        'on-error': '#690005',
      },
      fontFamily: {
        serif: ['var(--font-playfair)', 'Playfair Display', 'Georgia', 'serif'],
        sans: ['var(--font-jakarta)', 'Plus Jakarta Sans', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        caps: '0.18em',
        wide2: '0.2em',
      },
      maxWidth: {
        shell: '1680px',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.6s ease-out both',
        marquee: 'marquee 38s linear infinite',
      },
    },
  },
  plugins: [],
};

export default config;
