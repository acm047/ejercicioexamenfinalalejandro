# Frontend — Gestión Académica

SPA en **React 19 + Vite** que consume la API REST del proyecto `backend`.

## Requisitos

- Node.js 18 o superior
- API Laravel en marcha en `http://127.0.0.1:8000`

## Configuración

Crea `frontend/.env` (o copia `.env.example`) con la URL de la API:

```
VITE_API_URL=http://127.0.0.1:8000/api
```

## Comandos

```bash
npm install
npm run dev      # servidor de desarrollo en http://localhost:5173
npm run build    # compilación para producción
npm run lint     # comprobación con oxlint
```

## Pantallas

- **Docentes**: listado, alta, edición y borrado.
- **Estudiantes**: listado, alta, edición y borrado. Cada estudiante se asocia
  a un módulo y a un docente (clave compuesta `module_id + teacher_id`).
- **Módulos**: listado, alta, edición y borrado.
- **Docente – Módulo**: muestra y gestiona la tabla `module_teacher`, asignando
  docentes a módulos y quitando asignaciones.

## Estructura

- `src/api.js` — cliente axios, URL base y utilidades de error.
- `src/utils.js` — nombre completo, fechas y primer error de validación.
- `src/components/` — `Modal`, `Alert`, `ConfirmDialog`.
- `src/pages/` — las cuatro pantallas.
- `src/App.jsx` — navegación y layout responsive.
- `src/App.css` / `src/index.css` — estilos generales y adaptables.

Todas las peticiones se hacen por HTTP con axios. Los formularios validan en
el cliente y muestran los errores `422` del servidor junto a cada campo.
