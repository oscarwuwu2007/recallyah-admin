/** @type {import('tailwindcss').Config} */
// Panel interno: sin paleta de marca propia, los colores de sistema de Tailwind
// (indigo = acción, red = destructivo/peligro, emerald = éxito) alcanzan.
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {},
  },
  plugins: [],
}
