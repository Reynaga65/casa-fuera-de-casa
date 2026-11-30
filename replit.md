# Casa Fuera de Casa

Sitio web responsivo para una cafetería de comida casera en Guadalajara, con mapa y solicitudes de reservación.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/casa-fuera-de-casa` — sitio público de la cafetería
- `lib/api-spec/openapi.yaml` — contrato del endpoint de reservaciones
- `lib/db/src/schema/reservation-requests.ts` — datos persistidos de las solicitudes
- `artifacts/api-server/src/routes/reservations.ts` — validación y guardado de reservaciones

## Architecture decisions

- Las solicitudes se guardan en PostgreSQL; el sitio no afirma que envió un correo.
- El menú visible usa ejemplos editables y no publica precios ni disponibilidad como información oficial.
- Las fechas se guardan como día de calendario y no permiten reservar antes de hoy en Guadalajara.

## Product

Página de una sola sección con información del negocio, servicios, menú de muestra, mapa y formulario de reservación.

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Después de cambiar `lib/api-spec/openapi.yaml`, ejecutar codegen antes de usar los tipos y hooks generados.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
