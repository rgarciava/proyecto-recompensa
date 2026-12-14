# Verificación de productividad 002

## Entorno
Con las dependencias instaladas mediante npm ci en cada carpeta, configurar backend/.env según el README. Emplear una base separada para pruebas manuales. En dos terminales, ejecutar npm run dev en backend y frontend respectivamente. Abrir http://localhost:5173 y registrar una cuenta de prueba.

## Verificación automatizada del 14 de diciembre de 2026

| Módulo | Comandos desde su carpeta | Resultado |
| --- | --- | --- |
| backend | `npm run lint`, `npm run build`, `npm run test:coverage` | 60 pruebas aprobadas, 99,02 % de líneas y 92,71 % de ramas |
| frontend | `npm run lint`, `npm run build`, `npm test -- --run` | 30 pruebas aprobadas |

En Chrome con Playwright, API y SQLite en memoria se registró una cuenta, se creó una tarea de Estudio con un paso, se completó, se envió a la papelera y se restauró. Se comprobó que volviera a ofrecer Reabrir. Se abrió cada una de las diez rutas privadas a 320 y 1280 px, verificando el encabezado y que el ancho del documento no superase la ventana. Esta comprobación de diseño no evalúa cada control ni otros navegadores.

## Guía para repetir la aceptación

| Historia | Ejercicio | Resultado esperado |
| --- | --- | --- |
| US5 | Entrar, abrir el menú móvil y volver a Inicio tras completar una tarea | Resumen actualizado, prioridades, frase y progreso del nivel |
| US6 | Crear desde Calendario, añadir un paso, iniciar, filtrar en el tablero y marcar el paso | Fecha precargada, estado en progreso y saldo intacto |
| US6 y US7 | Completar, eliminar, restaurar, reabrir y completar la misma tarea | Una sola recompensa de 50 puntos, con su historial |
| US7 | Cambiar período en Estadísticas y revisar Logros y Actividad | Gráficos por período, ocho insignias con su progreso y movimientos propios |
| US8 | Actualizar avatar con la clave actual, cambiar tema y recargar | Se conserva el perfil y se recuerda el tema en el mismo navegador |
| US9 | Definir meta de una tarea y completar una nueva, pausar Enfoque y consultar la campana con un vencimiento próximo | Meta alcanzada, posibilidad de reanudar el reloj y recordatorio dentro de la aplicación |

Las preferencias y el reloj se guardan por usuario en el navegador. Los avisos requieren la aplicación abierta. La actividad de edición comienza al instalar esta versión.
