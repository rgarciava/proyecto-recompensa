# Investigación y decisiones técnicas: aplicación gamificada de productividad personal

**Funcionalidad**: Aplicación gamificada de productividad personal (`001-gamified-productivity-app`)

## 1. Finalización idempotente de tareas y prevención de puntos duplicados

- **Decisión**: mantener `completed` y `completed_at` en cada tarea y una entidad persistente e independiente `Reward`. Al completar una tarea, una transacción comprueba la propiedad y el estado de la tarea, inserta la recompensa única, actualiza el total y el nivel, y evalúa insignias. Si ya existe recompensa, la operación devuelve éxito con cero puntos nuevos. Un índice/constraint único sobre `Reward.task_id` protege frente a concurrencia y reintentos.
- **Regla de recompensa**: 50 puntos inicialmente por cada tarea completada, una sola vez por tarea. La tarea puede volver a marcarse incompleta, pero esto no elimina ni revierte la recompensa.
- **Atomicidad**: guardar el registro de recompensa y modificar el total del usuario debe ocurrir dentro de una única transacción de SQLite; cualquier error revierte ambos cambios.
- **Justificación**: la restricción única es la última barrera contra doble acreditación; la tabla permite auditoría y agregación de puntos por `earned_at`.
- **Alternativas consideradas**: event sourcing completo (complejidad innecesaria); depender solo del booleano de tarea (no ofrece auditoría ni un origen fiable para estadísticas por período).

## 2. Compatibilidad de SQLite y runtime

- **Decisión**: conservar SQLite mediante `better-sqlite3` y usar `better-sqlite3@13.2.0`, cuya compatibilidad se verificó en la implementación para el entorno local indicado.
- **Runtime evaluado**: Node.js 24.16.0 y npm 11.13.0. La compatibilidad del módulo nativo depende de Node.js ABI/N-API, versión de paquete, sistema operativo y arquitectura; npm 11.13.0 administra la instalación, pero no determina el ABI de Node.
- **Verificación realizada**: `better-sqlite3@13.2.0` instaló y abrió SQLite correctamente en Windows x64 con Node.js 24.16.0 y npm 11.13.0; el motor SQLite reportó `3.54.1`. También pasaron pruebas de apertura, transacciones y consultas. Esta verificación corresponde a esa plataforma/arquitectura; otros entornos deben probar sus binarios o compilación local.
- **Instalación**: los binarios precompilados dependen de la plataforma. Si no existe un binario para el objetivo, `better-sqlite3` puede requerir compilación local y herramientas de compilación C/C++ y Python compatibles. No se asume disponibilidad universal de binarios.
- **Alternativas ante incompatibilidad comprobada**: usar una versión estable compatible de `better-sqlite3` (preferida para conservar la decisión tecnológica); si no puede instalarse en la plataforma objetivo, presentar al propietario una comparación de alternativas SQLite antes de cambiar la arquitectura. No adoptar una alternativa sin aprobación.
- **Evidencia consultada**: [publicaciones oficiales de better-sqlite3](https://github.com/WiseLibs/better-sqlite3/releases), en particular [v12.0.0](https://github.com/WiseLibs/better-sqlite3/releases/tag/v12.0.0) y [v13.0.0](https://github.com/WiseLibs/better-sqlite3/releases/tag/v13.0.0).

## 3. Fórmula de progresión de niveles

- **Decisión**: `Level = floor(total_points / 500) + 1`. Cada nivel requiere 500 puntos acumulados.
- **Justificación**: la regla es fácil de comprender, determinista y se calcula al conceder puntos.
- **Alternativas consideradas**: curvas de progresión exponencial (por ejemplo, `100 × 1.5^L`), descartadas en la primera versión por complejidad innecesaria.

## 4. Evaluación de insignias virtuales

- **Decisión**: definir reglas estáticas y evaluarlas automáticamente al completar una tarea o actualizar el progreso:
  - «Primer paso»: completar 1 tarea.
  - «Día productivo»: completar 5 tareas en un mismo día calendario local.
  - «Alto rendimiento» (`LEVEL_FIVE`): alcanzar nivel 5 al acumular 2.000 puntos, de acuerdo con `floor(total_points / 500) + 1`.
- **Justificación**: cubre las historias centrales con reglas livianas y deterministas. La restricción única `(user_id, badge_id)` evita duplicar insignias.
- **Alternativas consideradas**: motor configurable de reglas complejas, descartado por ser excesivo para la primera versión.

## 5. Agregación de estadísticas

- **Decisión**: calcular resúmenes diarios y semanales bajo demanda con agregaciones SQL. Contar tareas pendientes según el estado actual; contar tareas completadas en el período mediante `completed_at`; sumar puntos consultando `Reward.earned_at`.
- **Justificación**: SQLite permite filtrar y agrupar fechas con consultas simples sin mantener tablas materializadas. El registro independiente de recompensas evita inferir la fecha de concesión desde un estado mutable de tarea.
- **Alternativas consideradas**: tablas de métricas precalculadas, innecesarias para el volumen local esperado.

## 6. Pruebas y cobertura

- **Decisión**: Vitest con cobertura V8. El código de dominio incluirá servicios puros o aislados; las pruebas unitarias de cada regla se escribirán antes o junto con su implementación. Las pruebas de integración de repositorios y endpoints usarán SQLite temporal y Supertest.
- **Medición**: incluir módulos de dominio en `coverage.include`, excluir únicamente arranque/configuración y adaptadores que no contienen reglas de negocio, y fijar umbrales mínimos de 80 % para líneas, funciones, declaraciones y ramas. El comando de cobertura se documentará y será una puerta de calidad.
- **Justificación**: permite medir explícitamente la exigencia constitucional y probar atomicidad, propiedad, idempotencia y agregaciones.
