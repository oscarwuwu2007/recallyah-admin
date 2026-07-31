# Recalia · Admin

Backoffice interno de Recallyah: buscar una cuenta (por email o id) y
otorgar/ajustar a mano lo que un tester necesita, sin pasar por streak, coins
reales ni la tienda.

- **Pro**: dar/quitar un Pro manual (nunca toca una suscripción real de
  Apple/Google).
- **Personajes (geckos)**: dar/quitar Princesa, Mago o Ninja (nunca revoca uno
  comprado con monedas).
- **Mascota**: saltar a mano a la fase 1/2/3 de cualquier personaje (sirve
  para notificaciones y para inspeccionar el estado vía API — la barra visual
  de la app real sale de las completions, no de esto).
- **Monedas**: recargar o descontar geckcoin/gcoin.

Toda acción de mutación pide un motivo y queda en `audit_logs`.

## Desarrollo local

```bash
npm install
cp .env.example .env   # completar VITE_API_URL con tu backend local
npm run dev             # http://localhost:5190
```

Necesita el backend de `recallyah/backend` corriendo, y tu email en
`ADMIN_READ_EMAILS`/`ADMIN_BILLING_EMAILS` del `.env` del backend.

## Deploy a Vercel

1. Conectar este repo (`oscarwuwu2007/recalia-admin`) en Vercel — framework
   Vite, autodetectado (build `npm run build`, output `dist`, sin config
   extra: no hay rutas de cliente, es un solo `index.html`).
2. Variable de entorno del proyecto en Vercel:
   - `VITE_API_URL` = URL del backend en producción, **incluyendo `/api`**
     (ej. `https://api.recallyah.com/api`).
3. En el backend de producción, agregar el dominio que te da Vercel a
   `CORS_ORIGIN` (lista separada por comas) — si no, el navegador bloquea las
   peticiones por CORS. Ver `recallyah/backend/src/main.ts`.
4. Confirmar que tu email ya esté en `ADMIN_READ_EMAILS` /
   `ADMIN_BILLING_EMAILS` del `.env` de producción del backend — si no, el
   login funciona pero cualquier búsqueda da 403.

El panel no tiene SSR ni rutas: es un login + una pantalla de búsqueda, así
que no hace falta `vercel.json` para rewrites.
