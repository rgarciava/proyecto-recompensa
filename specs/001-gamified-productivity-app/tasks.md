---
description: "Lista de tareas para implementar la aplicación gamificada de productividad personal"
---

# Tareas: aplicación gamificada de productividad personal

**Entrada**: documentos de diseño de `specs/001-gamified-productivity-app/`  
**Prerrequisitos**: `plan.md`, `spec.md` aprobado, `research.md`, `data-model.md` y `contracts/`.

**Organización**: tareas agrupadas por historia de usuario. Las pruebas de cada historia se desarrollan primero o junto con la lógica correspondiente, no al final.

## Formato

`[ID] [P?] [Historia] Descripción con ruta de archivo`

- `[P]`: puede ejecutarse en paralelo sin depender de cambios en los mismos archivos.
- `[Historia]`: historia de usuario asociada (US1–US4).
- Se conservan los identificadores T001–T034 para mantener trazabilidad con la lista existente.

---

## Fase 1: Preparación (infraestructura compartida)

**Propósito**: validar y completar la estructura inicial de paquetes backend/frontend sin recrear lo que ya existe.

- [x] T001 Revisar la estructura existente y crear solo los directorios faltantes `backend/` y `frontend/` según el plan; conservar archivos existentes.
- [x] T002 Configurar el proyecto TypeScript/Node.js/Express y dependencias del backend en `backend/package.json`; incluir `better-sqlite3` en una versión estable con soporte Node.js 24, Zod y herramientas de pruebas requeridas.
- [x] T003 [P] Configurar React, TypeScript y Vite en `frontend/package.json` y los archivos de configuración faltantes, reutilizando los manifiestos existentes.
- [x] T004 [P] Ajustar la compilación TypeScript en `backend/tsconfig.json` y `frontend/tsconfig.json` sin sustituir configuraciones útiles existentes.
- [x] T005 [P] Configurar Vitest en `backend/vitest.config.ts` para pruebas unitarias/integración, cobertura V8, inclusión explícita de dominio y umbrales de 80 % para líneas, funciones, declaraciones y ramas.

## Fase 2: Fundamentos (prerrequisitos bloqueantes)

**Propósito**: infraestructura común necesaria antes de las historias.

- [x] T006 Implementar conexión, claves foráneas, transacciones y esquema/inicialización SQLite en `backend/src/database/db.ts`.
- [x] T007 [P] Escribir primero pruebas de hash de contraseña y JWT y luego utilidades seguras en `backend/tests/unit/auth_utils.test.ts` y `backend/src/services/auth_utils.ts`.
- [x] T008 [P] Escribir primero pruebas de autorización de sesión y luego middleware JWT en `backend/tests/unit/auth.test.ts` y `backend/src/middleware/auth.ts`.
- [x] T009 Implementar el punto de entrada Express y middleware de errores seguros en `backend/src/index.ts`.
- [x] T010 Configurar variables de entorno documentadas y valores de ejemplo sin secretos en `backend/.env.example`.

**Punto de control**: base técnica lista; las pruebas de fundamentos acompañan la lógica.

## Fase 3: Historia 1 — cuenta y autenticación (Prioridad P1)

**Objetivo**: registro, inicio de sesión y acceso autenticado al perfil.

- [x] T011 [P] Crear pruebas de persistencia/validación del usuario y esquema en `backend/tests/unit/user.test.ts`; implementar modelo y tabla en `backend/src/models/user.ts` según `data-model.md`.
- [x] T012 Crear pruebas unitarias para casos válidos, correo duplicado, hash y credenciales inválidas en `backend/tests/unit/user_service.test.ts`; implementar registro e inicio de sesión en `backend/src/services/user_service.ts`.
- [x] T013 Crear pruebas de integración HTTP antes o junto a los endpoints en `backend/tests/integration/auth.test.ts`; implementar `POST /api/auth/register` y `POST /api/auth/login` en `backend/src/api/auth.ts` según `contracts/api.md`.
- [x] T014 [P] Crear cliente de API y contexto de autenticación en `frontend/src/services/auth.ts` y `frontend/src/context/AuthContext.tsx`.
- [x] T015 Crear páginas accesibles de registro e inicio de sesión en `frontend/src/pages/RegisterPage.tsx` y `frontend/src/pages/LoginPage.tsx`.

## Fase 4: Historia 2 — gestión y clasificación de tareas (Prioridad P2)

**Objetivo**: CRUD de tareas propias y filtros.

- [x] T016 [P] Crear pruebas de modelo, eliminación lógica y reglas de estado en `backend/tests/unit/task.test.ts`; implementar modelo y tabla en `backend/src/models/task.ts` según `data-model.md`.
- [x] T017 Crear pruebas unitarias de CRUD, filtros, propiedad y transiciones en `backend/tests/unit/task_service.test.ts`; implementar el servicio en `backend/src/services/task_service.ts`.
- [x] T018 Crear pruebas de integración HTTP en `backend/tests/integration/tasks.test.ts`; implementar endpoints de tareas en `backend/src/api/tasks.ts` según `contracts/api.md`.
- [x] T019 [P] Crear servicio frontend de tareas en `frontend/src/services/task.ts`.
- [x] T020 Crear panel de tareas, formulario y filtros accesibles en `frontend/src/pages/TaskDashboard.tsx` y `frontend/src/components/TaskList.tsx`.

## Fase 5: Historia 3 — puntos, niveles e insignias (Prioridad P3)

**Objetivo**: otorgamiento idempotente de recompensas, progresión e hitos automáticos.

- [x] T021 [P] Crear pruebas de modelo y restricciones de unicidad; implementar modelos/tablas `Badge`, `UserBadge` y `Reward` en `backend/src/models/badge.ts` y `backend/src/models/reward.ts`, incluyendo campos de recompensa y `UNIQUE(task_id)`.
- [x] T022 Crear primero pruebas de transacción, solicitudes duplicadas/concurrentes, 50 puntos únicos, nivel y los tres hitos de insignias en `backend/tests/unit/gamification_service.test.ts`; implementar reglas en `backend/src/services/gamification_service.ts`.
- [x] T023 Crear pruebas de integración del endpoint de finalización/perfil en `backend/tests/integration/gamification.test.ts`; implementar `POST /api/tasks/:id/complete` y `GET /api/user/profile` en `backend/src/api/gamification.ts` según `contracts/api.md`.
- [x] T024 [P] Crear presentación de puntos, barra de progreso de nivel e insignias en `frontend/src/components/GamificationWidget.tsx` y `frontend/src/components/BadgeList.tsx`.
- [x] T025 Integrar la finalización de tareas y retroalimentación de recompensas en `frontend/src/pages/TaskDashboard.tsx`.

## Fase 6: Historia 4 — estadísticas (Prioridad P4)

**Objetivo**: consultar métricas diarias y semanales con puntos provenientes del registro de recompensas.

- [x] T026 Crear primero pruebas de períodos/zona horaria, límites de fechas, conteos, fórmula de tasa y suma de `Reward.earned_at` en `backend/tests/unit/statistics_service.test.ts`; implementar agregación en `backend/src/services/statistics_service.ts`.
- [x] T027 Crear pruebas de integración HTTP en `backend/tests/integration/statistics.test.ts`; implementar `GET /api/statistics` en `backend/src/api/statistics.ts`.
- [x] T028 [P] Crear servicio frontend de estadísticas en `frontend/src/services/statistics.ts`.
- [x] T029 Crear panel y gráficos accesibles de estadísticas en `frontend/src/pages/StatisticsPage.tsx`.

## Fase 7: Validación y aspectos transversales

**Propósito**: completar controles transversales y revisar los criterios de extremo a extremo.

- [x] T030 [P] Añadir esquemas Zod para todos los endpoints en `backend/src/middleware/validation.ts` y probar entradas válidas/inválidas.
- [x] T031 [P] Crear la documentación técnica y guía de desarrollo en `backend/README.md` y `frontend/README.md`, enlazando `quickstart.md`.
- [x] T032 Aplicar limpieza y endurecimiento de cabeceras de seguridad en `backend/src/app.ts` con pruebas de regresión apropiadas.
- [x] T033 Mantener la suite unitaria y de integración Vitest/Supertest en `backend/tests/unit/` y `backend/tests/integration/`; comprobar umbrales V8 de 80 % en líneas, funciones, declaraciones y ramas de dominio.
- [x] T034 Ejecutar los escenarios de validación de extremo a extremo descritos en `specs/001-gamified-productivity-app/quickstart.md` mediante pruebas integrales de API y de interfaz.

## Revisión correctiva

- [x] T035 [US2] Probar la eliminación de descripción y vencimiento desde el formulario y por HTTP. Distinguir campos omitidos y vacíos.
- [x] T036 [US2] [US3] Probar y habilitar la reapertura sin puntos adicionales desde la lista.
- [x] T037 [US3] Probar el perfil actualizado, sus insignias y el manejo de error de carga.
- [x] T038 [US2] Comprobar que las acciones de la lista caben a 320 píxeles y corregir el desbordamiento.
- [x] T039 Alinear entorno, ejemplo y guías con las dependencias. Ejecutar análisis estático, pruebas y compilación en ambos paquetes.

## Dependencias y orden de ejecución

### Dependencias de fases

- **Preparación (Fase 1)**: sin dependencias; reutilizar la estructura existente.
- **Fundamentos (Fase 2)**: depende de la preparación y bloquea las historias.
- **Historias (Fases 3–6)**: dependen de los fundamentos; seguir prioridad P1 → P2 → P3 → P4.
- **Validación transversal (Fase 7)**: se completa junto con el desarrollo y al terminar las historias; pruebas no se posponen a esta fase.

### Oportunidades de paralelismo

- T003, T004 y T005 pueden avanzar en paralelo tras revisar la configuración existente.
- T007 y T008 pueden avanzar en paralelo.
- Dentro de una historia, las pruebas/modelos marcados `[P]` pueden desarrollarse en paralelo solo cuando no compartan archivos en edición.

## Requisitos para marcar tareas completas

- La prueba correspondiente se escribió antes o junto con la lógica y pasa.
- Las pruebas de integración verifican contratos, autorización y privacidad donde aplique.
- La suite de cobertura V8 alcanza al menos 80 % en cada métrica de dominio configurada.
- No hay cambios en requisitos sin actualizar su artefacto de trazabilidad.
