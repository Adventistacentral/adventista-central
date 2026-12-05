# Adventista Central — proyecto listo para desplegar

Este proyecto conserva la interfaz, animaciones, imágenes y menús del ZIP original.
Se organiza como **un solo Web Service en Render**: Express sirve la web compilada por Expo y también la API `/login`.

## 1) GitHub
1. Crea un repositorio nuevo llamado `adventista-central`.
2. Sube el CONTENIDO de esta carpeta a la raíz del repositorio (package.json, app.json, App.js, src/, assets/, server/).
3. No subas la carpeta contenedora `adventista-central-ready` como una carpeta adicional.

## 2) Render
Crea un solo servicio de tipo **Web Service** y conecta el repositorio.
- Root Directory: dejar vacío
- Build Command: `npm install && npx expo install --fix && npx expo export --platform web`
- Start Command: `npm start`
- Environment: `NODE_VERSION` = `22.13.0` o una versión Node 22 compatible.

En Environment agrega:
- `ADMIN_PASSWORD` = contraseña de administrador elegida por el responsable del proyecto
- `CENTRAL_PASSWORD` = contraseña general elegida por el responsable del proyecto

No escribas contraseñas en el código ni las compartas en chats.

## 3) Comprobación
Al terminar el deploy, abre la URL del Web Service. Debe aparecer la interfaz, no el texto `ok`.
La ruta `/api/health` debe responder JSON con `ok: true`.

## Desarrollo local
`npm install`
`npx expo install --fix`
`npx expo start --web`

## Nota
El frontend usa `API_URL = ''` en web, por lo que `/login` se envía al mismo dominio que sirve la aplicación.
