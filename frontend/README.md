# Frontend

Interfaz web de Proyecto Recompensa, implementada con React, TypeScript y Vite.

## Requisitos

- Node.js 24.16.0 y npm 11.13.0 (el proyecto requiere Node.js 20 o superior).
- Las dependencias locales del paquete instaladas.
- API disponible en `http://localhost:3000`; Vite reenvía `/api` durante el desarrollo.

## Desarrollo y verificación

Desde `frontend/`:

```bash
npm run dev
npm test -- --run
npm run build
```

Las pruebas de interfaz usan Vitest, Testing Library y jsdom. La compilación ejecuta las comprobaciones TypeScript antes de generar los archivos de producción.

## Organización

- `src/pages/`: páginas de autenticación, tareas y estadísticas.
- `src/components/`: componentes de tareas y gamificación.
- `src/context/`: sesión de autenticación.
- `src/services/`: clientes HTTP tipados.
- `tests/`: pruebas de servicios, páginas y rutas.

Consulta los escenarios integrales y pasos de ejecución en [`../specs/001-gamified-productivity-app/quickstart.md`](../specs/001-gamified-productivity-app/quickstart.md).
