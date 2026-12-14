# Proyecto Recompensa

Aplicación web gamificada de productividad personal para estudiantes y personas que desean mejorar su organización.

## Estado

La especificación funcional está aprobada. Las cuatro historias están implementadas y se verifican con pruebas de regresión, análisis estático y cobertura de dominio.

## Funcionalidades

- Registro, inicio de sesión y datos personales protegidos.
- Gestión de tareas con categoría, prioridad, fecha de vencimiento opcional y reapertura.
- Recompensa inicial de 50 puntos por tarea completada, concedida una sola vez y registrada para auditoría.
- Nivel calculado mediante `floor(total_points / 500) + 1`.
- Insignias concedidas automáticamente al cumplir hitos definidos, incluido `LEVEL_FIVE` a los 2.000 puntos.
- Estadísticas diarias y semanales con puntos agregados desde el registro de recompensas.

## Stack tecnológico

- Backend: Node.js, TypeScript y Express.
- Frontend: React, TypeScript y Vite.
- Persistencia: SQLite mediante `better-sqlite3`.
- Validación: Zod.
- Pruebas: Vitest y Supertest para integración HTTP.

La versión de `better-sqlite3` debe incluir soporte para Node.js 24 y verificarse en la plataforma/arquitectura de destino. El entorno evaluado usa Node.js 24.16.0 y npm 11.13.0; los binarios nativos pueden requerir compilación local si no hay un binario precompilado disponible.

## Documentación

La especificación, el plan, la investigación, el modelo de datos, los contratos API, las tareas y el inicio rápido están en `specs/001-gamified-productivity-app/`. La constitución del proyecto está en `.specify/memory/constitution.md`.

Para ejecutar y validar la aplicación, consultar [la guía de inicio rápido](specs/001-gamified-productivity-app/quickstart.md), la [guía del backend](backend/README.md) y la [guía del frontend](frontend/README.md).
