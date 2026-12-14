# Backend

API REST de Proyecto Recompensa, implementada con Node.js, TypeScript, Express, SQLite (`better-sqlite3`) y Zod.

## Requisitos

- Node.js 24.16.0 y npm 11.13.0 como referencia. También se probó con Node.js 26.15.0 y npm 11.21.3.
- Las dependencias locales del paquete instaladas.
- `JWT_SECRET` con al menos 32 caracteres y, opcionalmente, `DB_PATH` y `PORT`. Copia `.env.example` a `.env` si aún no existe. Genera el valor de `JWT_SECRET` con `node -p "require('node:crypto').randomBytes(32).toString('hex')"` y guárdalo solo en `.env`.

## Desarrollo y verificación

Desde `backend/`:

```bash
npm ci
npm run lint
npm run test:coverage
npm run build
npm run dev
```

Vitest mide el dominio en `src/models/` y `src/services/` con V8. La puerta fija 80 % mínimo para líneas, declaraciones, funciones y ramas. Las pruebas HTTP se ejecutan con Supertest y SQLite en memoria.

## Organización

- `src/api/`: rutas y representación HTTP.
- `src/services/`: reglas de negocio y transacciones.
- `src/models/`: persistencia SQLite.
- `src/middleware/`: autenticación y esquemas Zod compartidos.
- `tests/unit/`, `tests/integration/`: pruebas de dominio y HTTP.

Consulta los escenarios integrales y pasos de ejecución en [`../specs/001-gamified-productivity-app/quickstart.md`](../specs/001-gamified-productivity-app/quickstart.md).
