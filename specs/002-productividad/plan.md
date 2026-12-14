# Plan de implementación
Conservar la API de 001 y sus servicios de autorización, finalización y eliminación lógica. Añadir tablas auxiliares idempotentes en SQLite para estado intermedio, subtareas, avatar y eventos. Capturar eventos de tareas mediante triggers. Ampliar el catálogo y evaluar hitos dentro de la transacción de recompensa.
## Contratos autenticados
- GET /api/workspace devuelve created_at, avatar, detalles de tareas por id, papelera, actividad y recompensas con título y categoría. Solo datos de la cuenta autenticada.
- PUT /api/workspace/tasks/:id recibe active y steps (texto y marca). Rechazar recursos ajenos o eliminados con 404.
- POST /api/workspace/restore/:id recupera por propietario. PUT /api/workspace/account recibe username, email, avatar, currentPassword y newPassword opcional.
## Cliente
Compartir navegación, acciones, reloj y avisos en rutas protegidas. Calcular períodos por calendario local sobre tareas y recompensas independientes. Guardar preferencias y temporizador en el navegador por cuenta. Usar diálogos nativos y gráficos con alternativas textuales.
## Calidad
Pruebas de aislamiento, reversibilidad, hitos, límites de fechas y controles React. Verificar ambas compilaciones, lint y umbrales V8 del 80 %. Ejercitar el navegador con una base temporal antes del arranque local.
