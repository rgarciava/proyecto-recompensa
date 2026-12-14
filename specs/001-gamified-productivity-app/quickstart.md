# Guía de inicio y validación: aplicación gamificada de productividad personal

**Funcionalidad**: Aplicación gamificada de productividad personal (`001-gamified-productivity-app`)

## Requisitos previos

- Node.js 24.16.0 y npm 11.13.0 para el entorno evaluado. El proyecto requiere Node.js 20 o superior.
- Una versión de `better-sqlite3` que incluya soporte para Node.js 24 y un binario para el sistema operativo/arquitectura local. Si no hay binario disponible, se necesitan Python y herramientas de compilación C/C++ compatibles.
- No se debe asumir compatibilidad por el número de npm; el addon nativo y las pruebas de integración deben verificarse en el entorno objetivo.

## Preparación e instalación

1. Instalar dependencias del backend:
   ```bash
   cd backend && npm install
   ```
2. Instalar dependencias del frontend:
   ```bash
   cd ../frontend && npm install
   ```
3. Verificar tipos, pruebas y cobertura del backend:
   ```bash
   cd ../backend
   npm run test:coverage
   npm run build
   ```
   La cobertura debe cumplir 80 % mínimo de líneas, funciones, declaraciones y ramas en los módulos de dominio.
4. Ejecutar pruebas y compilación del frontend:
   ```bash
   cd ../frontend
   npm test -- --run
   npm run build
   ```

## Ejecutar la aplicación

1. Iniciar el servidor API:
   ```bash
   cd backend
   npm run dev
   ```
2. Iniciar el servidor de desarrollo frontend en otra terminal:
   ```bash
   cd frontend
   npm run dev
   ```

## Escenarios de validación de extremo a extremo

El recorrido integrado de registro, creación, recompensa idempotente, perfil, estadísticas y autorización está automatizado en `backend/tests/integration/user_journey.test.ts`. Las páginas y acciones de interfaz se verifican con las pruebas Vitest/Testing Library de `frontend/tests/`.

1. **Registro e inicio de sesión**: crear una cuenta con un correo de prueba y contraseña segura; verificar inicio de sesión y redirección al panel con nivel 1 y 0 puntos.
2. **Creación y clasificación de tareas**: crear «Study Calculus» con categoría «Study», prioridad `High` y fecha de vencimiento futura; verificar que aparece correctamente.
3. **Recompensa e idempotencia**: completar la tarea; verificar aumento de 50 puntos y un registro de recompensa. Repetir la solicitud y alternar el estado de la tarea; verificar que no aparecen puntos ni registros duplicados.
4. **Integridad transaccional**: provocar una condición de error en un entorno de pruebas; comprobar que no se persiste una recompensa sin actualizar el total ni viceversa.
5. **Progresión e insignias**: acumular 500 puntos para verificar el nivel 2 y 2.000 puntos para alcanzar el nivel 5 y recibir `LEVEL_FIVE`; alcanzar los demás hitos para comprobar la concesión automática de insignias.
6. **Estadísticas**: verificar las tareas completadas/pendientes y la suma de recompensas por `earned_at` en períodos diario y semanal.
7. **Privacidad y accesibilidad**: intentar consultar recursos de otra cuenta; verificar rechazo seguro. Completar flujos principales usando teclado y comprobar etiquetas, foco visible y mensajes comprensibles.
