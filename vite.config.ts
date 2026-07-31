import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// VITE_API_URL apunta directo al backend (incluyendo /api), no hay proxy: el
// backend de Recallyah ya permite CORS desde cualquier localhost en dev (ver
// backend/src/main.ts). En producción, VITE_API_URL apunta al VPS.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5190,
    strictPort: true,
  },
})
