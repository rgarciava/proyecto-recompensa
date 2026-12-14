# Backend

API REST de Proyecto Recompensa, implementada con Node.js, TypeScript, Express, SQLite (`better-sqlite3`) y Zod.

## Requisitos

- Node.js 24.16.0 y npm 11.13.0 (el paquete declara Node.js 20 o superior).
- Las dependencias locales del paquete instaladas.
- `JWT_SECRET` con al menos 32 caracteres y, opcionalmente, `DATABASE_PATH` y `PORT`.

## Desarrollo y verificación

Desde `backend/`:

```bash
npm run dev
npm test -- --run
npm run test:coverage
npm run build
```

Vitest mide el dominio en `src/models/` y `src/services/` con V8. La puerta fija 80 % mínimo para líneas, declaraciones, funciones y ramas. Las pruebas HTTP se ejecutan con Supertest y SQLite en memoria.

## Organización

- `src/api/`: rutas y representación HTTP.
- `src/services/`: reglas de negocio y transacciones.
- `src/models/`: persistencia SQLite.
- `src/middleware/`: autenticación y esquemas Zod compartidos.
- `tests/unit/`, `tests/integration/`: pruebas de dominio y HTTP.

Consulta los escenarios integrales y pasos de ejecución en [`../specs/001-gamified-productivity-app/quickstart.md`](../specs/001-gamified-productivity-app/quickstart.md).
