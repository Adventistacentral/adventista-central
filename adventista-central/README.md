# Adventista Central (React + HTML + CSS + JavaScript)

## Render
- **Build command:** `npm install && npm run build`
- **Start command:** `npm start`
- **Variables de entorno** (los nombres distinguen mayúsculas):

| Variable | Perfil |
|---|---|
| `SESSION_SECRET` | Texto largo y aleatorio para firmar la sesión |
| `Password_admin` | Administrador |
| `Password_iglesia` | Iglesia (solo ver) |
| `Password_admin_Clubes` | Administrador de clubes |
| `Password_aventurero` / `Password_conquistador` / `Password_guia` | Miembros de cada club (solo ver) |
| `Password_director_aventurero` / `Password_director_conquistador` / `Password_director_guia` | Directores |

Cada contraseña debe ser distinta. Las que no definas simplemente no funcionan.

## Variables para datos y notificaciones
| Variable | Qué es |
|---|---|
| `MONGODB_URI` | Cadena de conexión de MongoDB Atlas (con la contraseña real y el nombre de la base, por ejemplo `/adventista`) |
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` | Se generan con `npx web-push generate-vapid-keys` |
| `VAPID_SUBJECT` | `mailto:tucorreo@ejemplo.com` |
| `CRON_SECRET` | Texto aleatorio para el recordatorio diario |

## MongoDB Atlas
1. Database Access: crea un usuario con contraseña.
2. Network Access: Add IP Address → Allow access from anywhere (0.0.0.0/0).
3. Database → Connect → Drivers: copia la cadena `mongodb+srv://…`, cambia `<password>` por la contraseña real y agrega el nombre de la base antes del `?`.
4. Pégala en Render como `MONGODB_URI`. Las colecciones se crean solas.

## Recordatorio 7 días antes
Render gratis se duerme, así que crea un cron gratis (cron-job.org) que abra una vez al día:
`https://TU-APP.onrender.com/api/cron/recordatorios?key=TU_CRON_SECRET`

## Desarrollo local
`npm install`, luego en una terminal `npm run build && npm start` (puerto 3000), o `npm run dev` con el servidor corriendo.

## Conexión Bíblica (solo clubes)
- **Libros:** `public/apocalipsis.json` y `public/patriarcas.json` (mismo formato). El script `scripts/convertir-libro-biblico.py` convierte el Word de un libro bíblico.
- **Audio real (opcional):** copia los MP3 en `public/audio/` con el nombre `apocalipsis-01.mp3` … `apocalipsis-22.mp3` (y `patriarcas-01.mp3`…). Si un capítulo no tiene MP3, la app lo lee con la voz del teléfono.
- **Película:** crea en Render la variable `VIDEO_APOCALIPSIS_URL` con el enlace de YouTube (video «no listado»).

### Patriarcas y profetas
El botón abre el sitio oficial (egwwritings.org). El PDF del Estate solo permite uso personal; para guardar el texto dentro de la app hace falta permiso por escrito. Si lo conceden, se agrega `public/patriarcas.json` y el botón vuelve a abrir el lector de la app.

## Cómo ejecutarlo
**En tu computadora (para probar)**
1. Instala Node.js 18 o más nuevo (nodejs.org, versión LTS).
2. Abre una terminal dentro de la carpeta del proyecto.
3. `npm install` y luego `npm run build`.
4. Inicia con alguna contraseña de prueba:
   - Mac/Linux: `SESSION_SECRET=prueba Password_admin=1234 npm start`
   - Windows (PowerShell): `$env:SESSION_SECRET="prueba"; $env:Password_admin="1234"; npm start`
5. Abre http://localhost:3000 y entra con `1234`.
Sin `MONGODB_URI` la app entra, pero Ruta, Juntas y Avisos mostrarán «Falta configurar MONGODB_URI».

**En Render**
1. Sube los archivos del proyecto a tu repositorio de GitHub, reemplazando los de la versión anterior.
2. Render → tu servicio → Settings: Build Command `npm install && npm run build`, Start Command `npm start`.
3. Environment: agrega las variables de `.env.example`.
4. Manual Deploy → Deploy latest commit.
