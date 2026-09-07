# Recallyah · Admin

Centro de administración de Recallyah. Sidebar persistente + router (hash).

## Estructura

- `src/app/` — chrome: `AppLayout`, `Sidebar`, `nav.ts` (fuente única de la navegación).
- `src/pages/` — una página por sección del sidebar.
  - `pages/users/` — **la funcionalidad histórica**: búsqueda por email/id y
    ficha del usuario en pestañas (`UserDetailPage` + `tabs/`).
- `src/components/ui/` — primitivas (`Card`, `PageHeader`, `StatCard`, `Tabs`,
  `EmptyState`, `NeedsBackend`, `Spinner`).
- `src/components/admin/` — diálogos de acción (`ReasonDialog` base + los 4
  específicos: Pro, gecko, pet-phase, coins).
- `src/lib/` — `api.ts` (cliente HTTP), `types.ts`, `format.ts`, `useAsync.ts`.

Las secciones marcadas con un punto gris en el sidebar (Overview, Analytics,
Engagement, Monetization, GCoins, AI, Waitlist, System, Flags) están maquetadas
pero **esperan endpoints de backend**: nunca muestran datos inventados, cada una
lista en un bloque "Pendiente de backend" qué falta construir y qué dato ya
existe en la base.

**Audit Log** (System › Audit Log, y el tab dentro de la ficha) sí está vivo:
lee `GET /admin/audit-log` (rol `admin:read`), del más reciente al más antiguo,
con filtro por acción y por `targetUserId`.

## Acciones administrativas (sin cambios de contrato)

Toda mutación sigue pegándole a los mismos endpoints `/admin/users/:id/*`, con
los mismos permisos y reglas, y pide un motivo que queda en `audit_logs`.

- **Pro**: dar/quitar un Pro manual (nunca toca una suscripción real de
  Apple/Google) — tab *Subscription*.
- **Personajes (geckos)**: dar/quitar Princesa, Mago o Ninja (nunca revoca uno
  comprado con monedas) — tab *Characters*.
- **Mascota**: saltar a mano a la fase 1/2/3 de cualquier personaje — tab *Pet*.
- **Monedas**: recargar o descontar geckcoin/gcoin — tab *Coins*.

## Desarrollo local

```bash
npm install
cp .env.example .env   # completar VITE_API_URL con tu backend local
npm run dev             # http://localhost:5190
```

Necesita el backend de `recallyah/backend` corriendo, y tu email en
`ADMIN_READ_EMAILS`/`ADMIN_BILLING_EMAILS` del `.env` del backend.

## Deploy a Vercel

1. Conectar este repo (`oscarwuwu2007/recalia-admin`) en Vercel. `vercel.json`
   fija framework Vite, `npm run build` → `dist`, cabeceras de seguridad
   (`X-Frame-Options: DENY`, `noindex`, etc.) y cache de `assets/`. No hay rutas
   de servidor: es un solo `index.html` (router por hash).
2. Variable de entorno del proyecto en Vercel:
   - `VITE_API_URL` = URL del backend en producción, **incluyendo `/api`**
     (ej. `https://api.recallyah.com/api`).
3. En el backend de producción, agregar el dominio que te da Vercel a
   `CORS_ORIGIN` (lista separada por comas) — si no, el navegador bloquea las
   peticiones por CORS. Ver `recallyah/backend/src/main.ts`.
4. Confirmar que tu email ya esté en `ADMIN_READ_EMAILS` /
   `ADMIN_BILLING_EMAILS` del `.env` de producción del backend — si no, el
   login funciona pero cualquier búsqueda da 403.

El router usa **hash** (`/#/users/...`): no hacen falta rewrites de servidor. El
token vive solo en memoria (un refresh cierra la sesión, a propósito — es un
panel que da/quita Pro).
