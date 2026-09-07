# Recallyah Admin — qué falta

El panel ya tiene: **Panel** (inicio), **Usuarios** (búsqueda + ficha con todas
las acciones), **Registro** (audit log), y el contador de **Waitlist**.

Las demás secciones están maquetadas pero esperan endpoints en el backend.
Antes esa lista vivía en la propia UI (cada página mostraba los `GET /admin/...`
que faltaban); se movió acá para que el panel quede limpio.

---

## Bloqueante: módulo de métricas agregadas

Hoy todos los endpoints admin son **por usuario**. Falta un módulo que agregue
datos a nivel producto. El dato base casi siempre ya existe en la DB.

| Endpoint | Alimenta | Fuente en DB |
|---|---|---|
| `GET /admin/metrics/summary` | Panel: total usuarios, Pro, DAU/WAU/MAU, rachas activas | `users`, `app_days`, `subscriptions` |
| `GET /admin/metrics/growth?range=7d\|30d\|90d\|1y` | Panel: gráfica de crecimiento | `users.createdAt`, `app_days` |
| `GET /admin/events?limit=` | Panel: actividad reciente / hitos | varias |
| `GET /admin/analytics/timeseries?metric=&range=` | Analíticas: series (altas, hábitos creados/completados, notas) | `items`, `completions`, `notes`, `app_days` |
| `GET /admin/analytics/retention?cohort=&range=` | Analíticas: D1 / D7 / D30 por cohorte | `users.createdAt` + `app_days` |
| `GET /admin/engagement/summary` | Engagement: rachas prom./máx., usuarios con 3+/7+/30+ días, hábitos por usuario | `app_days` + `connectionStreak`, `items`, `completions` |
| `GET /admin/users?query=&plan=&platform=&sort=&page=` | Tabla de usuarios (hoy solo hay búsqueda exacta 1‑a‑1) | `users` (+ `push_tokens`/`subscriptions` para "platform") |
| — búsqueda parcial (LIKE por email/nombre) | Tabla de usuarios | `users` |
| `GET /admin/economy/summary` + `GET /admin/economy/ledger?reason=&range=&page=` | GCoins: circulación, emisión/gasto, feed de movimientos | `coin_balances`, `coin_ledger` |
| `GET /admin/monetization/summary` | Monetización: free/pro, conversión, altas/cancelaciones, churn | `users.isPro/proSource`, `subscriptions` |
| Revenue / MRR real | Monetización | requiere RevenueCat (hoy `IAP_GCOIN_ENABLED` off) |
| `GET /admin/waitlist?status=&source=&page=` + `POST /admin/waitlist/:id/invite` | Waitlist: tabla + invitar (la plantilla `waitlist-access` ya existe) | `whitelist_entries` |
| log de `/ai/extract` (usuario, ok/fail, latencia, tokens, idioma) | IA: métricas de uso | no se guarda hoy |
| `GET /admin/ai/usage?range=` + `GET /admin/ai/reports` + `PATCH .../reviewed` | IA: uso + cola de moderación | `ai_reports` (parcial) |
| `GET /admin/health` | Sistema: ping a DB / OpenAI / RevenueCat + estado de crons | — |
| `GET /admin/errors?range=` | Sistema: errores recientes | Sentry (ya integrado) |
| tabla `feature_flags` + `GET/PATCH /admin/flags` | Feature Flags (hoy son env vars, requieren reinicio) | — |

## Datos que hay que empezar a capturar

- **País** — no está en `User`. Necesario para segmentar retención y waitlist.
- **Sesión** como concepto — hoy lo más cercano es `app_days` (día con actividad).
- **username** — no existe en el modelo `User`.
- **before/after** en `audit_logs.metadata` — hoy guarda `reason` + parámetros de
  la acción, no un snapshot del estado previo/posterior.

## Cabos sueltos del panel

- Nada commiteado todavía (definir branch en `recalia-admin` y `recallyah/backend`).
- El repo se llama `recalia-admin` / "Recalia"; el producto es "Recallyah".
- `dist/` viejo versionado en el repo; sin tests ni CI.
- Deploy: agregar el dominio de Vercel a `CORS_ORIGIN` del backend y confirmar el
  email admin en `ADMIN_READ_EMAILS`.

## Orden sugerido

1. Tabla de usuarios (`GET /admin/users`) — desbloquea la navegación real.
2. Panel (`metrics/summary` + `growth`).
3. Engagement + Analíticas/Retención (mismo módulo de métricas).
4. Waitlist (endpoint chico, valor alto).
5. GCoins · Monetización · IA · Sistema · Feature Flags — según prioridad.
