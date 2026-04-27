# Reporte Final - Desarrollo Web Profesional y Seguridad

## 1. Introduccion

Este proyecto implementa un sitio web funcional con React y Vite, integrado con un backend local en Express y persistencia en MongoDB. El objetivo fue cubrir requerimientos de usabilidad, dinamismo y seguridad, siguiendo una aproximacion de desarrollo seguro.

## 2. Analisis (requerimientos funcionales y de seguridad)

### Requerimientos funcionales

- Mapa del sitio visible en la seccion de inicio.
- Menu de navegacion persistente.
- Breadcrumbs por ruta.
- Pagina de error 404.
- Modulos: `Inicio`, `Login`, `Registro`, `Dashboard`.
- Dashboard protegido por autenticacion.
- Consumo de API local para contenido dinamico.

### Requerimientos de seguridad

- Validacion de campos en frontend (obligatorios y regex).
- Validacion y sanitizacion en backend.
- Manejo de sesion por token JWT.
- Control de acceso por rol (`Admin` / `Usuario`).
- Registro de eventos de seguridad (login, accesos, errores).
- Manejo seguro de errores sin filtrar informacion sensible.

## 3. Diseno (arquitectura, navegacion, roles)

### Arquitectura

- Frontend: React + React Router.
- Backend: Express.
- Base de datos: MongoDB (colecciones de usuarios y logs).
- Comunicacion: HTTP REST en `/api/*`.

### Navegacion

- Ruta `/`: Inicio + secciones informativas + mapa del sitio.
- Ruta `/login`: autenticacion.
- Ruta `/registro`: alta de usuarios con rol.
- Ruta `/dashboard`: area protegida.
- Ruta `*`: pagina 404.

### Roles

- `Usuario`: acceso al dashboard y contenido general.
- `Admin`: acceso adicional a logs de seguridad.

## 4. Desarrollo (tecnologias y componentes)

### Tecnologias

- `Vite`, `React`, `react-router-dom`
- `Express`, `mongoose`
- `jsonwebtoken`, `bcryptjs`
- `dotenv`, `cors`

### Componentes principales

- Navegacion: `Navbar`, `Breadcrumbs`
- Vistas: `HomePage`, `LoginPage`, `RegisterPage`, `DashboardPage`, `NotFoundPage`
- Seguridad y sesion: `useSession`, middleware de autenticacion en backend
- Dinamismo: consumo de posts y logs de seguridad desde API

## 5. Seguridad implementada

- Sanitizacion de entradas en backend.
- Regex para email y password en frontend y backend.
- Password almacenado con hash (`bcrypt`).
- JWT firmado con secreto por variable de entorno.
- Rutas protegidas por token.
- Autorizacion de logs solo para rol `Admin`.
- Respuestas de error genericas para evitar fuga de informacion sensible.

## 6. Pruebas de seguridad

### Pruebas funcionales de seguridad

- Intento de login con credenciales invalidas.
- Intento de acceso a dashboard sin token.
- Intento de acceso a logs con rol `Usuario`.
- Registro con correo invalido o password debil.
- Inputs con caracteres especiales para validar sanitizacion.

### Auditoria de red

Herramienta sugerida: `Nmap` o `Angry IP Scanner`.

Comando sugerido:

```bash
nmap -sV -Pn <IP_LOCAL_DEL_SERVIDOR>
```

## 7. Resultados

### Riesgos detectados

- [Completar con hallazgos reales de escaneo]

### Puertos innecesarios

- [Completar con puertos no requeridos por la aplicacion]

### Nivel de seguridad observado

- [Bajo / Medio / Alto, segun pruebas]

### Recomendaciones

- Mantener solo puertos estrictamente necesarios.
- Endurecer credenciales por defecto.
- Rotar secretos y proteger archivo `.env`.
- Implementar HTTPS en entorno productivo.
- Agregar limitacion de intentos de login (rate limiting).

## 8. Conclusiones

El proyecto cubre los requerimientos funcionales y de seguridad del examen mediante una arquitectura web moderna, navegacion usable, control de acceso por token y rol, y una base de buenas practicas de desarrollo seguro. Como mejora continua, se recomienda ampliar pruebas automatizadas y reforzar controles de seguridad operativa para despliegues productivos.
