# Modelo de datos: aplicación gamificada de productividad personal

**Funcionalidad**: Aplicación gamificada de productividad personal (`001-gamified-productivity-app`)

## Entidades

### 1. User
Representa una cuenta registrada y su estado de progreso.
- **Campos**:
  - `id`: entero (clave primaria).
  - `username`: cadena (único, 3–50 caracteres).
  - `email`: cadena (único, formato de correo válido; normalizado para comparación).
  - `password_hash`: cadena (contraseña almacenada con hash seguro).
  - `total_points`: entero (predeterminado 0, no negativo).
  - `current_level`: entero (predeterminado 1, derivado de `floor(total_points / 500) + 1`).
  - `created_at`: marca de tiempo.
- **Relaciones**: tiene muchas `Task`, `Reward` y `UserBadge`.

### 2. Task
Representa una tarea de productividad individual.
- **Campos**:
  - `id`: entero (clave primaria).
  - `user_id`: entero (clave foránea a `User`).
  - `title`: cadena (1–100 caracteres, obligatorio).
  - `description`: texto (opcional).
  - `category`: cadena (por ejemplo, «Estudio», «Trabajo», «Personal»; obligatoria).
  - `priority`: enumeración/cadena (`Low`, `Medium`, `High`; obligatoria).
  - `due_date`: fecha/marca de tiempo (opcional).
  - `completed`: booleano (predeterminado `false`).
  - `completed_at`: marca de tiempo (nulo si está incompleta).
  - `created_at`: marca de tiempo.
  - `deleted_at`: marca de tiempo opcional para ocultar tareas eliminadas sin perder su historial de recompensa.
- **Validaciones**: título no vacío; prioridad dentro de los valores permitidos; `user_id` existente.
- **Transiciones**: incompleta (`completed: false`, `completed_at: null`) → completada (`completed: true`, `completed_at` con fecha). Volver a incompleta limpia `completed_at`, pero no revoca la recompensa ya registrada.

### 3. Reward
Registro auditable e independiente de una recompensa de puntos concedida.
- **Campos**:
  - `id`: entero (clave primaria).
  - `user_id`: entero (clave foránea a `User`).
  - `task_id`: entero (clave foránea a `Task`).
  - `points`: entero positivo (50 para la regla inicial).
  - `earned_at`: marca de tiempo de concesión, persistida normalizada en UTC.
- **Restricciones**: `task_id` único; `user_id` y `task_id` deben corresponder al mismo propietario de tarea. La inserción de la recompensa y la actualización de `User.total_points`/`User.current_level` se realizan en una sola transacción.
- **Relaciones**: pertenece a una persona (`User`) y a una tarea (`Task`). Una tarea puede tener cero o una recompensa.

### 4. Badge
Define una insignia virtual disponible.
- **Campos**:
  - `id`: entero (clave primaria).
  - `code`: cadena (identificador único; por ejemplo, `FIRST_TASK`, `FIVE_TASKS_DAY`, `LEVEL_FIVE`).
  - `name`: cadena (nombre visible).
  - `description`: cadena (descripción del criterio de desbloqueo; `LEVEL_FIVE` se obtiene con 2.000 puntos, conforme a la fórmula de nivel aprobada).
  - `icon_url`: cadena (identificador del recurso visual).

### 5. UserBadge
Representa una insignia obtenida por una persona.
- **Campos**:
  - `id`: entero (clave primaria).
  - `user_id`: entero (clave foránea a `User`).
  - `badge_id`: entero (clave foránea a `Badge`).
  - `earned_at`: marca de tiempo.
- **Restricciones**: combinación `(user_id, badge_id)` única.

### 6. StatisticSummary (vista calculada / DTO)
Representa métricas agregadas.
- **Campos**:
  - `period`: cadena (`daily` o `weekly`).
  - `date_start`: fecha inicial del período local solicitado.
  - `date_end`: fecha final inclusiva del período local solicitado.
  - `total_tasks_completed`: entero, tareas completadas dentro del período.
  - `total_tasks_pending`: entero, tareas pendientes en el momento de la consulta.
  - `points_earned`: entero, suma de `Reward.points` con `earned_at` dentro del período.
  - `completion_rate`: decimal porcentual, `total_tasks_completed / (total_tasks_completed + total_tasks_pending) × 100`; es 0 cuando el denominador es 0.

## Integridad y reglas de persistencia

- Las claves foráneas estarán habilitadas en cada conexión SQLite.
- Las recompensas no se eliminan ni modifican al alternar el estado de una tarea.
- La eliminación de una tarea recompensada se implementa como eliminación lógica mediante `deleted_at`, conservando la tarea y su relación con `Reward` para auditoría. Las consultas normales omiten tareas eliminadas.
- Totales de usuario, recompensas e insignias deben permanecer consistentes si una operación falla; las mutaciones relacionadas usan transacciones.
