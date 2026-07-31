/** @type {import('tailwindcss').Config} */
// Paleta de recallyah/frontend (index.css: beige claro / grafito oscuro, tinta
// ciruela, coral para peligro, verde para "hecho"), mapeada a variables CSS
// para que el modo oscuro sea automático (swap de --tokens, no clases `dark:`
// repartidas por todo el JSX — mismo criterio que la app real).
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        surface: 'var(--surface)',
        'surface-2': 'var(--surface-2)',
        line: 'var(--border)',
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
      },
      borderRadius: {
        sm: '8px',
        DEFAULT: '12px',
        lg: '16px',
      },
      boxShadow: {
        soft: 'var(--shadow-1)',
        pop: 'var(--shadow-pop)',
      },
      fontFamily: {
        sans: [
          '"Bricolage Grotesque"',
          'system-ui',
          '-apple-system',
          '"Segoe UI"',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
}
