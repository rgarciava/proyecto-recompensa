# Plan de implementación: aplicación gamificada de productividad personal

**Rama**: `001-gamified-productivity-app` | **Fecha**: 2026-12-14 | **Especificación**: [specs/001-gamified-productivity-app/spec.md](spec.md)

**Entrada**: documentos de diseño de `specs/001-gamified-productivity-app/`.

## Resumen

Construir una aplicación web de productividad personal con autenticación segura, gestión de tareas, recompensas auditables de 50 puntos otorgadas una sola vez por tarea, niveles deterministas, insignias automáticas y estadísticas diarias/semanales.

## Contexto técnico

**Lenguaje/runtime**: TypeScript 5.x / Node.js 24.16.0 como referencia. Los rangos efectivos deben respetar las dependencias nativas, jsdom y las herramientas de análisis.
**Dependencias principales**: Express, SQLite mediante `better-sqlite3`, React 18+, Vite, Zod, Vitest y Supertest para integración HTTP.  
**Persistencia**: SQLite local, relacional y sin servidor aparte.  
**Pruebas**: Vitest para pruebas unitarias e integración; Supertest para endpoints.  
**Plataforma**: API en Node.js y navegadores web modernos.  
**Tipo de proyecto**: aplicación web con paquetes separados `backend/` y `frontend/`.  
**Objetivos de rendimiento**: respuesta API/interfaz inferior a 500 ms; reflejo inmediato de puntos y nivel.  
**Restricciones**: recompensas únicas por tarea, hash seguro de contraseñas, aislamiento de autorización por usuario, cobertura mínima de dominio de 80 %.  
**Escala**: uso personal local para evaluación académica.

### Compatibilidad de `better-sqlite3`

El runtime observado es Node.js 24.16.0 y npm 11.13.0. Se verificó `better-sqlite3@13.2.0` en Windows x64: instalación, apertura de SQLite 3.54.1, transacciones, consultas y suite de pruebas. npm 11.13.0 administra la instalación, pero no define el ABI del addon. Otros sistemas operativos y arquitecturas deben validar la disponibilidad de binarios o la compilación local; cualquier incompatibilidad real se documentará antes de proponer alternativas al stack aprobado.

## Revisión de la Constitución

*Puerta: verificar al inicio y después del diseño.*

1. **Especificación primero y trazabilidad**: APROBADO. Toda implementación deriva de la especificación aprobada y conserva referencias.
2. **Calidad primero con pruebas**: APROBADO. Pruebas test-first por historia, Vitest/Supertest y umbral de 80 % medido por líneas, funciones, declaraciones y ramas en módulos de dominio.
3. **Modularidad y aislamiento del dominio**: APROBADO. Separación de autenticación, tareas, gamificación y estadísticas.
4. **Integridad de recompensas**: APROBADO. Restricción única por tarea, transacción atómica, registro de auditoría y nivel determinista.
5. **Simplicidad y código limpio**: APROBADO. Stack existente y arquitectura proporcional al alcance.

## Estructura del proyecto

### Documentación de esta funcionalidad

```text
specs/001-gamified-productivity-app/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/api.md
├── tasks.md
└── checklists/requirements.md
```

### Código fuente (raíz del repositorio)

```text
backend/
├── src/
│   ├── models/
│   ├── services/
│   ├── api/
│   ├── middleware/
│   └── database/
└── tests/
    ├── unit/
    └── integration/

frontend/
├── src/
│   ├── components/
│   ├── pages/
│   ├── context/
│   └── services/
└── tests/
```

**Decisión de estructura**: mantener la opción 2, aplicación web con paquetes independientes `backend/` y `frontend/`, y reutilizar los manifiestos y configuraciones existentes. No recrear las carpetas ya presentes.

## Puertas de calidad posteriores al diseño

La revisión correctiva reutiliza el contrato PUT y los componentes de progreso en React. Se verifican primero los casos de regresión en Vitest, luego la persistencia y el ancho de pantalla en Chrome. Se comprueban ESLint, compilación y pruebas en los dos paquetes, con la cobertura V8 del dominio.

- **Trazabilidad**: cada requisito funcional se cubre con historias, contratos y tareas identificables.
- **Test-first**: cada conjunto de tareas de historia inicia con pruebas para sus reglas y casos de aceptación.
- **Cobertura**: Vitest con proveedor V8 debe fallar si cualquier métrica configurada para dominio queda bajo 80 %.
- **Seguridad y privacidad**: probar propiedad del recurso, sesiones, validación Zod, no exposición de datos sensibles y errores seguros.
- **Usabilidad y accesibilidad**: incluir navegación por teclado, foco visible, etiquetas y mensajes comprensibles como requisitos de interfaz.
- **Integridad de datos**: probar transacciones, claves foráneas, recompensa única y persistencia de recompensas al cambiar/eliminar tareas.
