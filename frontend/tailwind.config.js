module.exports = {
  darkMode: 'class',
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          bg: '#F5F7FA',
          card: '#FFFFFF',
          raised: '#ECEFF4',
          primary: '#111827',
          secondary: '#4B5565',
          muted: '#525B6E',
          accent: '#0F766E',
          accentHover: '#115E59',
          positive: '#15803D',
          negative: '#B91C1C',
          warning: '#B45309',
        },
        fintech: {
          primary: '#111827',
          accent: '#0F766E',
          bg: '#F5F7FA',
          card: '#FFFFFF',
          main: '#111827',
          secondary: '#4B5565',
          border: 'rgba(17, 24, 39, 0.08)',
          success: '#15803D',
          warning: '#B45309',
          blocked: '#B91C1C',
          info: '#0F766E',
        },
      },
      fontFamily: {
        sans: ['var(--font-ibm-plex-sans)', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['var(--font-ibm-plex-mono)', 'monospace'],
      },
      transitionTimingFunction: {
        unslop: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};
