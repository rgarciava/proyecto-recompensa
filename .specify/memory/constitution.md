<!--
Informe de impacto de sincronización:
- Versión: 3.0.0 -> 3.1.0 (ampliación compatible de principios de calidad y trazabilidad).
- Principios modificados:
  * II. Calidad primero con pruebas: se explicita el orden test-first y la medición del 80 %.
  * IV. Integridad de gamificación: se exige un registro independiente de recompensas único por tarea.
- Secciones añadidas: ninguna.
- Secciones eliminadas: ninguna.
- Pendientes: ninguno.
-->

# Constitución del Proyecto Recompensa

## Principios fundamentales

### I. Especificación primero y trazabilidad (NO NEGOCIABLE)
Toda capacidad, recorrido de usuario y funcionalidad de dominio DEBE originarse en un artefacto de especificación aprobado (`.specify/`) que defina historias de usuario, criterios de aceptación y límites antes de iniciar su implementación. Se prohíben los cambios de código sin una especificación correspondiente. La implementación, las pruebas y la documentación DEBEN mantener trazabilidad bidireccional con su especificación rectora.

*Justificación*: garantiza claridad de requisitos, evita ampliar el alcance sin control y mantiene medibles los objetivos de calidad durante el ciclo de vida.

### II. Calidad primero con pruebas y alta cobertura (NO NEGOCIABLE)
Las pruebas automatizadas son obligatorias y DEBEN seguir un enfoque de desarrollo guiado por pruebas (TDD) o test-first. Las pruebas unitarias y de integración DEBEN escribirse antes o junto con la lógica de negocio, nunca aplazarse como una fase final. Las operaciones críticas (autenticación, ciclo de vida de tareas, cálculo de puntos, progresión de niveles, desbloqueo de insignias y agregación de estadísticas) DEBEN contar con pruebas de regresión y alcanzar al menos 80 % de cobertura en la lógica de dominio. La cobertura se medirá con Vitest y su proveedor V8, limitada a los módulos de dominio incluidos en la configuración de cobertura, y se verificará con un umbral mínimo de 80 % para líneas, funciones, declaraciones y ramas.

*Justificación*: errores en estados de tareas, puntos o niveles perjudican la confianza y motivación de las personas usuarias.

### III. Modularidad y aislamiento del dominio
La arquitectura DEBE separar con claridad los dominios principales:
1. **Usuarios y autenticación**: registro de cuentas, inicio de sesión seguro y gestión de sesiones/autorización.
2. **Gestión de tareas**: operaciones CRUD, categorías, prioridades y fechas de vencimiento.
3. **Motor de gamificación**: reglas de puntos, progresión de niveles e insignias virtuales.
4. **Seguimiento del progreso**: agregación de estadísticas diarias y semanales.

La lógica del dominio y las reglas de negocio DEBEN permanecer desacopladas de infraestructura, mecanismos de entrega (interfaz web y API) y detalles de persistencia.

*Justificación*: facilita el mantenimiento y las pruebas aisladas, y permite que una sola persona desarrolle y mantenga el proyecto.

### IV. Integridad de gamificación y verificación determinista de recompensas
La gamificación (puntos, niveles e insignias) DEBE ser simple, consistente y determinista. Todo cambio de progreso DEBE validarse con reglas de negocio explícitas:
- **Prevención de duplicados**: cada tarea completada puede generar como máximo un registro de recompensa. La unicidad de `task_id` y una operación idempotente DEBEN impedir otorgamientos repetidos incluso ante solicitudes concurrentes o reintentos.
- **Registro auditable**: cada recompensa DEBE persistirse de forma independiente con, como mínimo, `id`, `user_id`, `task_id`, `points` y `earned_at`. El otorgamiento y la actualización del total de puntos DEBEN ser atómicos.
- **Reglas verificables**: el nivel DEBE calcularse como `floor(total_points / 500) + 1`; los hitos de insignias DEBEN ser explícitos y evaluarse automáticamente.

*Justificación*: garantiza equidad, auditabilidad y resultados predecibles para las personas usuarias.

### V. Simplicidad, previsibilidad y código limpio
Se DEBEN aplicar YAGNI y KISS. Las API públicas, interfaces de dominio y respuestas de error DEBEN ser explícitas, deterministas y comprensibles. Se prohíben la optimización prematura, los patrones complejos y las capas arquitectónicas sin respaldo directo en requisitos. La arquitectura DEBE ser proporcional a un proyecto universitario desarrollado individualmente.

*Justificación*: la simplicidad reduce defectos y carga cognitiva, y permite mantener la calidad con recursos limitados.

## Límites del alcance

### Capacidades incluidas
- Registro de usuarios e inicio de sesión seguro.
- CRUD de tareas (crear, editar, eliminar y consultar).
- Clasificación por categoría y prioridad.
- Asignación y gestión de fechas de vencimiento.
- Otorgamiento de 50 puntos por tarea completada, como valor inicial, una sola vez por tarea.
- Progresión de niveles según puntos acumulados.
- Desbloqueo de insignias virtuales al alcanzar objetivos definidos.
- Estadísticas diarias y semanales del progreso.

### Fuera de alcance explícito
- Aplicación móvil nativa.
- Integraciones con calendarios externos.
- Recomendaciones mediante inteligencia artificial.
- Funciones sociales (compartir, tablas de clasificación o redes entre pares).
- Tienda de recompensas con compras o transacciones reales.
- Diagnóstico o tratamiento clínico de trastornos de atención.

## Estándares de calidad y restricciones de seguridad

- **Seguridad, autenticación y autorización**: todos los endpoints y mecanismos de acceso a datos DEBEN autenticar a las personas usuarias y aplicar límites de autorización estrictos para que cada quien acceda solo a sus tareas y perfil. Las contraseñas y datos sensibles DEBEN tratarse con hash y cifrado conforme a prácticas reconocidas.
- **Privacidad de datos**: los datos personales y registros de productividad DEBEN mantenerse privados y manejarse conforme a expectativas básicas de protección de datos.
- **Validación de entradas**: todos los datos que crucen límites del sistema DEBEN validarse rigurosamente con esquemas explícitos antes de procesarse.
- **Prevención de duplicados**: las operaciones de finalización DEBEN verificar el estado y la recompensa previa de la tarea para impedir un segundo otorgamiento.
- **Usabilidad y accesibilidad**: la interfaz DEBE ofrecer comentarios claros, navegación intuitiva, tipografía legible y patrones accesibles para apoyar a estudiantes y otras personas.
- **Manejo defensivo de errores**: el sistema DEBE fallar de manera segura, con errores de dominio descriptivos, sin filtrar trazas internas ni información sensible.
- **Arquitectura adecuada al tamaño**: la infraestructura, el almacenamiento y el runtime DEBEN ser ligeros y sencillos de ejecutar localmente. No se imponen métricas empresariales arbitrarias ni clústeres pesados.

## Flujo de desarrollo y puertas de calidad

- **Desarrollo guiado por especificaciones**: no se inicia la implementación de una rama o módulo sin especificación y plan aprobados.
- **Verificación automatizada**: las pruebas, el lint y la comprobación de tipos DEBEN pasar antes de integrar cambios.
- **Revisión individual**: no se exige revisión por pares; la persona desarrolladora DEBE realizar una auto-revisión estructurada según una lista de calidad antes de finalizar una funcionalidad. Debe comprobar esta Constitución, la trazabilidad y el mínimo de 80 % de cobertura de dominio.
- **Prevención de regresiones**: toda corrección de error DEBE incluir una prueba automatizada de regresión antes de cerrar la tarea.

## Gobernanza

Esta Constitución es la autoridad técnica y arquitectónica principal del Proyecto Recompensa.
- **Enmiendas**: la persona autora puede modificarla cuando evolucionen los requisitos o restricciones académicas. Cada cambio DEBE documentar su justificación, incremento semántico de versión e informe de impacto de sincronización.
- **Versionado**: MAJOR para eliminar o redefinir principios de forma incompatible; MINOR para añadir principios o secciones, o ampliar materialmente directrices; PATCH para aclaraciones de redacción y ajustes sin cambio semántico.
- **Revisión de cumplimiento**: los planes (`/speckit.plan`), listas de tareas y auto-revisiones DEBEN comprobar activamente el cumplimiento de esta Constitución.

**Versión**: 3.1.0 | **Ratificada**: 2026-12-12 | **Última enmienda**: 2026-12-14
