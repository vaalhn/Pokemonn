# Proyecto Final - Desarrollo Web Profesional y Seguridad

Aplicacion desarrollada con `Vite + React + Express + MongoDB` para cumplir el examen final de la materia:

- Mapa del sitio
- Navegacion persistente
- Breadcrumbs
- Pagina 404
- Secciones: Inicio, Login, Registro y Dashboard protegido
- Validaciones frontend y backend
- Autenticacion por token y manejo de sesion
- Roles: `Admin` y `Usuario`
- Logs de seguridad y manejo seguro de errores

## Requisitos

- Node.js 20+
- MongoDB local o remoto

## Variables de entorno

1. Copia `server/.env.example` como `server/.env`.
2. Configura valores reales y seguros:

```env
MONGODB_URI=mongodb://localhost:27017
MONGODB_DB_NAME=desarrollo
JWT_SECRET=coloca_un_secreto_fuerte_aqui
DEMO_ADMIN_EMAIL=admin@demo.com
DEMO_ADMIN_PASSWORD=Admin1234
DEMO_USER_EMAIL=user@demo.com
DEMO_USER_PASSWORD=User12345
PORT=3000
```

## Ejecucion local

Instala dependencias:

```bash
npm install
```

Inicia backend:

```bash
npm run dev:server
```

Inicia frontend (en otra terminal):

```bash
npm run dev
```

Si el frontend necesita otra URL de backend, crea `.env` en la raiz:

```env
VITE_API_URL=http://localhost:3000/api
```

## Verificacion rapida de API y base de datos

- Salud general: `GET http://localhost:3000/api/health`
- Carta Pokemon normal: `GET http://localhost:3000/api/pokemon/card`
- Falla simulada Pokemon: `GET http://localhost:3000/api/pokemon/card?fail=1`

La interfaz incluye un switch para simular el fallo de carga de API y validar el estado visual de error/fallback.

## Acceso desde otro equipo en red local

1. Obtiene la IP local del equipo servidor (ejemplo: `192.168.1.45`).
2. Arranca Vite permitiendo host externo:

```bash
npm run dev -- --host 0.0.0.0
```

3. Desde otro equipo abre:
   - `http://192.168.1.45:5173` (frontend)
   - `http://192.168.1.45:3000/api/posts` (API de prueba)

## Auditoria de red (Nmap o Angry IP Scanner)

Comando base sugerido:

```bash
nmap -sV -Pn 192.168.1.45
```

Registrar en el reporte:

- Puertos abiertos detectados
- Servicios detectados por puerto
- Riesgos identificados
- Puertos innecesarios
- Recomendaciones de endurecimiento

## Reporte final

La plantilla completa del reporte del examen se encuentra en `REPORTE_FINAL.md`.
