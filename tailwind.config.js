/** @type {import('tailwindcss').Config} */
// Tokens mapeados a variables CSS (ver src/index.css). El sistema es
// blanco / negro / gris muy pálido: el color se reserva para estados.
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        surface: 'var(--surface)',
        'surface-2': 'var(--surface-2)',
        line: 'var(--border)',
        'line-strong': 'var(--border-strong)',
        ink: 'var(--text)',
        'ink-soft': 'var(--text-2)',
        'ink-faint': 'var(--text-3)',
        accent: 'var(--accent)',
        'accent-deep': 'var(--accent-deep)',
        'accent-soft': 'var(--accent-soft)',
        'accent-text': 'var(--accent-text)',
        'on-accent': 'var(--on-accent)',
        danger: 'var(--danger)',
        'danger-soft': 'var(--danger-soft)',
        'danger-text': 'var(--danger-text)',
        done: 'var(--done)',
        'done-soft': 'var(--done-soft)',
        'done-text': 'var(--done-text)',
        warn: 'var(--warn)',
        'warn-soft': 'var(--warn-soft)',
        'warn-text': 'var(--warn-text)',
      },
      borderRadius: {
        sm: '8px',
        DEFAULT: '10px',
        lg: '14px',
        xl: '16px',
        '2xl': '20px',
      },
      boxShadow: {
        soft: 'var(--shadow-1)',
        pop: 'var(--shadow-pop)',
      },
      fontFamily: {
        sans: ['"Bricolage Grotesque"', 'system-ui', '-apple-system', '"Segoe UI"', 'Roboto', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      maxWidth: {
        content: '1180px',
      },
    },
  },
  plugins: [],
}
