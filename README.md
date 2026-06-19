# Sistema de Préstamos — Frontend Web (React + Vite)

Aplicación web para la gestión de préstamos bancarios que consume la API REST del sistema de préstamos.

Permite a los usuarios autenticarse mediante JWT, solicitar préstamos, consultar sus solicitudes y, para los administradores, aprobar o rechazar solicitudes pendientes.

---

## Tecnologías utilizadas

| Área | Tecnología |
|--------|------------|
| Framework | React 18 |
| Build Tool | Vite 5 |
| Routing | React Router DOM 6 |
| HTTP Client | Axios |
| UI | Bootstrap 5 |
| Iconografía | Bootstrap Icons |

---

## Estructura del proyecto

```text
src
├── api
│   ├── auth.js
│   ├── client.js
│   └── loans.js
│
├── components
│   └── Componentes reutilizables
│
├── context
│   └── AuthContext.jsx
│
├── pages
│   ├── LoginPage.jsx
│   ├── UserDashboard.jsx
│   └── AdminDashboard.jsx
│
├── styles
│   └── custom.css
│
├── App.jsx
└── main.jsx
```

---

## Funcionalidades

### Autenticación

- Inicio de sesión mediante JWT.
- Persistencia de sesión en el navegador.
- Protección de rutas privadas.
- Control de acceso basado en roles.

### Usuario

- Consultar préstamos propios.
- Crear nuevas solicitudes de préstamo.
- Visualizar el estado de cada solicitud.

### Administrador

- Consultar todas las solicitudes.
- Aprobar préstamos pendientes.
- Rechazar préstamos pendientes.

---

## Configuración

### Variables de entorno

Crear un archivo `.env` en la raíz del proyecto:

```env
VITE_API_URL=http://localhost:8080/api
```

Ajustar la URL según la ubicación del backend.

---

## Instalación

Instalar dependencias:

```bash
npm install
```

---

## Ejecución en desarrollo

```bash
npm run dev
```

La aplicación estará disponible en:

```text
http://localhost:5173
```

---

## Construcción para producción

Generar los archivos optimizados:

```bash
npm run build
```

Los archivos compilados se generan en:

```text
dist/
```

---

## Vista previa del build

```bash
npm run preview
```

---

## Integración con Backend

Esta aplicación consume la API REST del proyecto:

- Autenticación JWT
- Gestión de usuarios
- Gestión de préstamos
- Aprobación y rechazo de solicitudes

El token JWT se envía automáticamente mediante el encabezado:

```http
Authorization: Bearer <token>
```

---

## Flujo de autenticación

1. El usuario inicia sesión.
2. El backend devuelve un JWT.
3. El token se almacena localmente.
4. Las peticiones protegidas incluyen el token.
5. El backend valida el token y determina los permisos según el rol.

---

## Scripts disponibles

| Comando | Descripción |
|----------|------------|
| npm run dev | Inicia el servidor de desarrollo |
| npm run build | Genera el build de producción |
| npm run preview | Previsualiza el build generado |

---

## Decisiones técnicas

### React Context para autenticación

La información del usuario autenticado y el JWT se gestionan mediante Context API, evitando la necesidad de Redux para una aplicación de este tamaño.

### Axios centralizado

Las llamadas HTTP se concentran en la carpeta `api`, permitiendo reutilizar configuración, interceptores y manejo de errores.

### React Router

Se utiliza React Router DOM para la navegación SPA y la protección de rutas según autenticación y rol.

### Bootstrap

Bootstrap proporciona componentes responsivos y consistentes sin necesidad de una librería adicional de diseño.

---

## Autor

Desarrollado como solución para la prueba técnica Makers.