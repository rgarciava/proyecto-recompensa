# Especificación de funcionalidad: Aplicación gamificada de productividad personal

**Rama de funcionalidad**: `001-gamified-productivity-app`  
**Creada**: 2026-12-12  
**Estado**: Approved  
**Entrada**: «Desarrollar una aplicación web gamificada de productividad personal para estudiantes y personas que quieran mejorar su organización. Debe incluir gestión de usuarios y tareas, clasificación de tareas, puntos, niveles, insignias y seguimiento del progreso».

## Resumen

La aplicación web permitirá a estudiantes y personas usuarias organizar tareas personales y recibir recompensas deterministas. Cada tarea podrá otorgar 50 puntos una sola vez; las recompensas se registrarán para auditoría y estadísticas. Los niveles se calculan con `floor(total_points / 500) + 1`, y las insignias se conceden automáticamente al cumplir hitos definidos.

## Escenarios de usuario y pruebas

### Historia de usuario 1: cuenta y autenticación (Prioridad: P1)

Las personas usuarias pueden registrar una cuenta, iniciar sesión de forma segura y acceder a su perfil y datos personales.

**Motivo de prioridad**: es la base de todas las funciones personalizadas (tareas, puntos, niveles e insignias).

**Prueba independiente**: registrar una persona nueva, cerrar sesión, volver a iniciar sesión y verificar el acceso al perfil.

**Criterios de aceptación**:
1. **Dado** que una persona visitante está en la página de registro, **cuando** proporciona nombre de usuario, correo electrónico y contraseña válidos, **entonces** se crea la cuenta y se inicia su sesión.
2. **Dado** que una persona registrada está en la página de inicio de sesión, **cuando** proporciona credenciales correctas, **entonces** se autentica y se redirige a su panel personal.
3. **Dado** que no hay una sesión autenticada, **cuando** se intenta acceder a páginas protegidas de perfil o tareas, **entonces** se redirige a la página de inicio de sesión.

### Historia de usuario 2: gestión y clasificación de tareas (Prioridad: P2)

Las personas usuarias pueden crear, consultar, editar, eliminar y organizar tareas personales por categoría, prioridad y fecha de vencimiento.

**Motivo de prioridad**: proporciona la utilidad de productividad central que impulsa el uso y la gamificación.

**Prueba independiente**: crear tareas con categorías, prioridades y fechas; editarlas, filtrarlas, ordenarlas y eliminarlas.

**Criterios de aceptación**:
1. **Dado** que una persona autenticada está en el panel de tareas, **cuando** crea una tarea con título, categoría, prioridad (Low/Medium/High) y fecha de vencimiento, **entonces** la tarea aparece en su lista.
2. **Dada** una tarea existente, **cuando** la persona edita sus detalles o cambia su estado, **entonces** los cambios se reflejan inmediatamente.
3. **Dadas** varias tareas con diferentes categorías y prioridades, **cuando** se aplican filtros de categoría o prioridad, **entonces** solo se muestran las tareas coincidentes.

### Historia de usuario 3: puntos, niveles e insignias (Prioridad: P3)

Las personas usuarias reciben puntos al completar tareas, avanzan de nivel según sus puntos acumulados y desbloquean insignias virtuales al alcanzar hitos.

**Motivo de prioridad**: añade la capa de gamificación que incentiva la finalización de tareas y el compromiso sostenido.

**Prueba independiente**: completar tareas y verificar acumulación idempotente de puntos, avance de nivel, registro auditable de recompensas y desbloqueo de insignias.

**Criterios de aceptación**:
1. **Dada** una tarea incompleta sin recompensa previa, **cuando** se completa por primera vez, **entonces** se crea exactamente una recompensa de 50 puntos asociada a la persona y la tarea, se actualiza el total de puntos y no se duplica al repetir la solicitud ni al alternar el estado.
2. **Dado** que los puntos acumulados alcanzan un umbral (por ejemplo, cada 500 puntos), **cuando** se cruza dicho umbral, **entonces** el nivel se calcula como `floor(total_points / 500) + 1`.
3. **Dada** una persona que alcanza un hito definido (por ejemplo, «Primera tarea completada» o «5 tareas en un día»), **cuando** se cumple la condición, **entonces** se otorga automáticamente la insignia correspondiente y se muestra en su perfil.
4. **Dada** una persona con recompensas registradas, **cuando** consulta estadísticas por período, **entonces** los puntos se calculan a partir de las recompensas cuya fecha `earned_at` pertenece al período.

### Historia de usuario 4: seguimiento y estadísticas (Prioridad: P4)

Las personas usuarias consultan estadísticas diarias y semanales de tareas pendientes y completadas, puntos obtenidos y progreso general.

**Motivo de prioridad**: proporciona retroalimentación motivadora y visual sobre el progreso.

**Prueba independiente**: completar tareas en distintos días y verificar resúmenes diarios/semanales.

**Criterios de aceptación**:
1. **Dada** una persona autenticada con historial de tareas, **cuando** abre el seguimiento del progreso, **entonces** se muestran visualmente estadísticas diarias y semanales de tareas completadas y pendientes.
2. **Dadas** tareas completadas durante una semana, **cuando** se consultan estadísticas semanales, **entonces** se resumen los puntos otorgados en esa semana y la tasa de productividad calculada como `completed / (completed + pending) × 100`; si no hay tareas en el denominador, la tasa es 0 %.

## Criterios de regresión de la revisión del 14 de diciembre de 2026

- **US2, FR-003 y FR-004**. Al editar una tarea, borrar su descripción o fecha y guardar, el campo sigue vacío tras recargar. Los campos omitidos en una actualización parcial conservan su valor.
- **US2 y US3, FR-005 a FR-007**. Una tarea completada puede reabrirse desde la lista. Se conserva la recompensa. Al completarla de nuevo se informa de que no hay puntos adicionales.
- **US3, FR-008 y FR-009**. Mi perfil muestra los puntos, el nivel y las insignias actuales de la cuenta autenticada, incluso tras cambiar el progreso sin volver a iniciar sesión.
- **Usabilidad de US2**. Con un ancho de 320 píxeles CSS se puede acceder a todas las acciones de una tarea sin desplazarse horizontalmente.

## Casos límite

- Si se registra un correo ya utilizado, el sistema muestra un error de validación claro.
- Alternar una tarea completada a incompleta y completarla nuevamente no revoca la recompensa previa ni otorga puntos duplicados.
- Si vence la fecha de una tarea incompleta, se destaca como atrasada en la lista.
- Las fechas y horas se interpretan y presentan en la zona horaria local del navegador; los registros persistidos usan marcas de tiempo normalizadas para poder filtrar períodos de forma consistente.
- Si se repite o concurre una solicitud de finalización, se devuelve el estado actual de la tarea y se indica cero puntos nuevos cuando la recompensa ya existe.
- Una recompensa solo puede asociarse a una tarea de la misma persona propietaria; cualquier inconsistencia se rechaza sin actualizar el total de puntos.

## Requisitos

### Requisitos funcionales

- **FR-001**: el sistema DEBE permitir el registro con correo electrónico único y contraseña segura.
- **FR-002**: el sistema DEBE autenticar a las personas registradas y mantener acceso de sesión seguro.
- **FR-003**: el sistema DEBE permitir que las personas autenticadas creen, consulten, actualicen y eliminen sus tareas.
- **FR-004**: el sistema DEBE permitir clasificar tareas por categoría, prioridad (Low, Medium, High) y fecha de vencimiento.
- **FR-005**: el sistema DEBE otorgar inicialmente 50 puntos cuando una tarea se completa por primera vez.
- **FR-006**: el sistema DEBE impedir más de una recompensa por tarea, incluso tras alternar estados, reintentos o solicitudes concurrentes.
- **FR-007**: el sistema DEBE conservar cada recompensa en un registro independiente que incluya como mínimo `id`, `user_id`, `task_id`, `points` y `earned_at`, y DEBE actualizar la recompensa y el total de puntos de forma atómica.
- **FR-008**: el sistema DEBE calcular el nivel como `floor(total_points / 500) + 1`.
- **FR-009**: el sistema DEBE otorgar automáticamente insignias predefinidas cuando se cumplan sus hitos.
- **FR-010**: el sistema DEBE mostrar estadísticas diarias y semanales que incluyan tareas completadas, pendientes y resúmenes de puntos calculados con el registro de recompensas.

### Entidades clave

- **User**: cuenta con perfil, puntos acumulados, nivel y credenciales de autenticación.
- **Task**: elemento de productividad con título, descripción, categoría, prioridad, vencimiento y estado.
- **Reward**: registro auditable de puntos otorgados a una persona por completar una tarea, único por tarea.
- **Badge**: definición de insignia y registro de hito obtenido por una persona.
- **StatisticSummary**: agregado diario o semanal de finalización de tareas y puntos.

## Criterios de éxito

### Resultados medibles

- **SC-001**: las personas pueden registrarse e iniciar sesión en menos de 30 segundos.
- **SC-002**: crear o completar una tarea actualiza el estado del panel y, cuando corresponde, los puntos en menos de 500 ms de respuesta de interfaz.
- **SC-003**: el 95 % de las personas completa los flujos principales de creación y finalización de tareas en su primer intento sin errores.
- **SC-004**: las estadísticas diarias y semanales agregan con precisión el 100 % de las tareas completadas y recompensas obtenidas dentro del período.
- **SC-005**: ninguna secuencia de reintentos o solicitudes concurrentes por una tarea produce más de un registro de recompensa.

## Supuestos

- Las personas disponen de conexión estable y navegadores web modernos.
- Las aplicaciones móviles nativas, calendarios externos, recomendaciones de IA, funciones sociales, compras con dinero real y funciones médicas quedan fuera del alcance de la versión 1.
- La autenticación de correo y contraseña con hash seguro es suficiente para la primera versión.
- El nivel progresa con una regla fija de 500 puntos por nivel: `floor(total_points / 500) + 1`.
- El valor inicial de recompensa es 50 puntos por tarea completada una sola vez.
- Se mantienen los hitos de insignias definidos en `research.md`: 1 tarea, 5 tareas en un día y nivel 5 (2.000 puntos, según la fórmula de nivel aprobada).
