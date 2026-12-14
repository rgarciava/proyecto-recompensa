# Contratos de API: aplicación gamificada de productividad personal

**Funcionalidad**: Aplicación gamificada de productividad personal (`001-gamified-productivity-app`)

Los nombres de campos, valores enumerados, endpoints y propiedades del contrato se mantienen en inglés para coincidir con la nomenclatura técnica del código.

## Endpoints de autenticación

### Registrar usuario
- **Endpoint**: `POST /api/auth/register`
- **Cuerpo de solicitud**:
  ```json
  { "username": "student_pro", "email": "student@example.com", "password": "securePassword123" }
  ```
- **Respuesta (201 Created)**:
  ```json
  {
    "token": "jwt_token_string",
    "user": { "id": 1, "username": "student_pro", "email": "student@example.com", "total_points": 0, "current_level": 1 }
  }
  ```

### Iniciar sesión
- **Endpoint**: `POST /api/auth/login`
- **Cuerpo de solicitud**:
  ```json
  { "email": "student@example.com", "password": "securePassword123" }
  ```
- **Respuesta (200 OK)**: mismo formato de registro, con el total y nivel actuales.

## Endpoints de gestión de tareas

Todos requieren `Authorization: Bearer <token>`.

### Consultar tareas
- **Endpoint**: `GET /api/tasks`
- **Parámetros de consulta**: `category`, `priority` y `completed` (opcionales).
- **Respuesta (200 OK)**:
  ```json
  [{ "id": 1, "title": "Study Calculus", "description": "Chapter 4 limits and derivatives", "category": "Study", "priority": "High", "due_date": "2026-12-15T23:59:59Z", "completed": false, "completed_at": null }]
  ```

### Crear tarea
- **Endpoint**: `POST /api/tasks`
- **Cuerpo**: `title`, `description` (opcional), `category`, `priority` (`Low`, `Medium`, `High`) y `due_date` (opcional).
- **Respuesta (201 Created)**: objeto de tarea.

### Actualizar tarea
- **Endpoint**: `PUT /api/tasks/:id`
- **Cuerpo**: campos de tarea a actualizar (parcial). Omitir un campo conserva su valor. Enviar `null` en `description` o `due_date` borra ese dato. Enviar `completed: false` reabre la tarea sin afectar su recompensa. Para completarla se utiliza la acción POST de finalización.
- **Respuesta (200 OK)**: objeto de tarea actualizado.

### Eliminar tarea
- **Endpoint**: `DELETE /api/tasks/:id`
- **Respuesta (204 No Content)**. Si la tarea tiene recompensa, se conserva el registro auditable y se aplica la política de retención definida en el modelo de datos.

## Endpoints de gamificación y estadísticas

### Completar tarea (acción gamificada)
- **Endpoint**: `POST /api/tasks/:id/complete`
- **Autenticación**: `Authorization: Bearer <token>`.
- **Parámetro de consulta**: `timezone` es un identificador IANA requerido (por ejemplo `America/Lima`) para evaluar hitos diarios en la fecha local de la persona usuaria.
- **Respuesta (200 OK)**: devuelve `points_awarded: 50` si se concedió una recompensa nueva y `points_awarded: 0` si la tarea ya fue recompensada. La operación es idempotente.
  ```json
  {
    "task": { "id": 1, "completed": true, "completed_at": "2026-12-12T10:00:00Z" },
    "points_awarded": 50,
    "reward": { "id": 10, "user_id": 1, "task_id": 1, "points": 50, "earned_at": "2026-12-12T10:00:00Z" },
    "user": { "total_points": 150, "current_level": 1 },
    "new_badges": [{ "code": "FIRST_TASK", "name": "Primer paso", "description": "Completaste tu primera tarea.", "earned_at": "2026-12-12T10:00:00Z" }]
  }
  ```
  Si ya existe la recompensa, `points_awarded` es `0` y `reward` contiene el registro ya existente; no se vuelve a modificar el total ni se duplica una insignia.

### Consultar perfil e insignias
- **Endpoint**: `GET /api/user/profile`
- **Respuesta (200 OK)**:
  ```json
  { "id": 1, "username": "student_pro", "email": "student@example.com", "total_points": 150, "current_level": 1, "badges": [{ "code": "FIRST_TASK", "name": "First Step", "earned_at": "2026-12-12T10:00:00Z" }] }
  ```

### Consultar estadísticas de progreso
- **Endpoint**: `GET /api/statistics`
- **Parámetros de consulta**: `period` (`daily` o `weekly`) y `timezone` (identificador IANA requerido, por ejemplo `America/Lima`). Los límites del período se calculan en esa zona horaria y el servidor los convierte a intervalos UTC para consultar. La semana comienza el domingo y termina el sábado, de acuerdo con el intervalo del ejemplo de respuesta.
- **Respuesta (200 OK)**:
  ```json
  { "period": "weekly", "date_start": "2026-12-06", "date_end": "2026-12-12", "total_tasks_completed": 5, "total_tasks_pending": 2, "points_earned": 250, "completion_rate": 71.4 }
  ```
  `points_earned` es la suma de `Reward.points` donde `earned_at` pertenece al período, no una inferencia del estado actual de las tareas. `completion_rate` es `total_tasks_completed / (total_tasks_completed + total_tasks_pending) × 100`; si el denominador es cero, se devuelve `0`.

## Errores y autorización

- Las solicitudes con entrada inválida responden con `400 Bad Request` y un error legible sin datos sensibles.
- Credenciales inválidas responden con `401 Unauthorized`; una sesión ausente o inválida también responde con `401 Unauthorized`.
- Un recurso ajeno o inexistente responde con `404 Not Found` para no revelar recursos de otra persona.
- El correo duplicado responde con `409 Conflict` y un mensaje de validación claro.
- Ninguna respuesta incluye contraseñas, hashes, trazas de pila ni secretos.
