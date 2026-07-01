/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Align with our existing custom theme variables
        'theme-base': 'var(--bg-base)',
        'theme-surface': 'var(--bg-surface)',
        'theme-surface-elevated': 'var(--bg-surface-elevated)',
        'theme-primary': 'var(--primary)',
        'theme-secondary': 'var(--secondary)',
        'theme-accent': 'var(--accent)',
      },
      borderRadius: {
        'theme-sm': 'var(--radius-sm)',
        'theme-md': 'var(--radius-md)',
        'theme-lg': 'var(--radius-lg)',
        'theme-xl': 'var(--radius-xl)',
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
