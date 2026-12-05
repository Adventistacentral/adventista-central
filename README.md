# Adventista Central — paquete para GitHub y Render

Este ZIP conserva el código y los recursos del proyecto recibido. Se agregó un comando `npm run build` para generar la web antes de iniciar Express. No contiene contraseñas ni la carpeta `dist` (Render la genera durante el Build).

## 1. Subir a GitHub

1. Abre el repositorio de GitHub conectado a tu servicio de Render.
2. En la pestaña **Code**, confirma que estás en la rama configurada en Render (normalmente `main`).
3. Descomprime este ZIP en tu computadora.
4. Sube el CONTENIDO de la carpeta descomprimida a la raíz del repositorio: `package.json`, `app.json`, `App.js`, `server/`, `src/` y `assets/`.
5. No subas el ZIP como un solo archivo ni metas todos los archivos dentro de una carpeta extra.
6. Confirma el cambio con un commit en GitHub.

## 2. Configurar el servicio existente en Render

En Render abre el servicio web existente y entra a **Settings**:

- **Root Directory:** vacío (si los archivos están en la raíz del repositorio).
- **Build Command:** `npm install && npm run build`
- **Start Command:** `npm start`

En **Environment**, agrega o conserva:

- `NODE_VERSION` = `22.13.0`
- `ADMIN_PASSWORD` = contraseña privada del administrador
- `CENTRAL_PASSWORD` = contraseña privada general

No escribas contraseñas en el código ni las compartas. Si ya existen las variables de contraseña, no las reemplaces.

## 3. Desplegar

1. Guarda los cambios de Settings.
2. Entra a **Deploys**.
3. Elige **Manual Deploy** → **Deploy latest commit**.
4. Espera a que el despliegue termine en estado **Live**.

## 4. Comprobar

- Abre la URL principal del servicio: debe cargar la interfaz de Adventista Central.
- Abre `/api/health` al final de la misma URL: debe responder `{"ok":true,"service":"Adventista Central"}`.

Si el servicio queda Live pero la página sigue igual, confirma en **Deploys** que el commit desplegado sea el último commit que subiste a GitHub. También prueba la URL en una ventana privada o recarga sin caché.

## Desarrollo local

```bash
npm install
npm run build
npm start
```
