# TP OAuth 2.0 - Google Drive

Aplicacion web construida con React y Vite para demostrar como funciona un flujo OAuth 2.0 basado en Google Identity Services (GIS). El usuario se autentica con Google, la app recibe un access token con permisos de solo lectura y, con ese token, consulta la API de Userinfo y la API de Google Drive para mostrar datos reales en la interfaz.

## Objetivos del trabajo
- Explicar los componentes necesarios para implementar OAuth 2.0 en un frontend moderno.
- Visualizar las diferentes vistas del sistema (usuario anonimo vs autenticado).
- Mostrar que el alcance solicitado al proveedor (scopes) limita lo que la app puede hacer: solo se pide perfil/email y `drive.readonly`.
- Servir como base para futuras ampliaciones (subir archivos, refrescar tokens con un backend, auditoria, etc.).

## Tecnologias y dependencias
- **React 19 + Vite 7**: renderizado declarativo y tooling moderno con hot reload (`src/main.jsx`).
- **Google Identity Services**: se carga dinamicamente el script `https://accounts.google.com/gsi/client` y se usa `google.accounts.oauth2.initTokenClient` para obtener el token (ver `useEffect` y `handleGoogleLogin` en `src/GoogleOAuthApp.jsx`).
- **APIs de Google**: `https://www.googleapis.com/oauth2/v2/userinfo` para datos basicos y `https://www.googleapis.com/drive/v3/files` para la lista de archivos.
- **lucide-react**: iconografia ligera para la UI.
- **CSS custom**: estilos definidos en `src/index.css`, con enfasis en transmitir seguridad y feedback visual.

## Flujo OAuth implementado
1. **Carga del script de GIS**: el `useEffect` agrega el script en `document.body`. Sin esta libreria global no existe el objeto `google`.
2. **Inicializacion del Token Client**: al hacer click en "Continuar con Google" se llama a `handleGoogleLogin`, que instancia `google.accounts.oauth2.initTokenClient` con `CLIENT_ID`, `SCOPES` y un callback.
3. **Consentimiento y token**: Google muestra su UI de consentimiento (solo la primera vez) y devuelve un `access_token` con los scopes solicitados.
4. **Consumo de APIs**: `fetchUserInfo` usa el token para leer perfil/email y `fetchDriveFiles` consulta Drive (solo lectura de metadatos). Ambos llamados usan `Authorization: Bearer <token>`.
5. **Manejo de estado**: la informacion se almacena en memoria (`user`, `driveFiles`, `loading`, `error`). No se persiste en storage ni se envian datos a un backend, lo cual simplifica la demo y evita riesgos.
6. **Cierre de sesion**: `handleLogout` limpia los estados para volver a la vista inicial.

## Componentes y vistas clave
- `GoogleOAuthApp` (raiz importada en `src/main.jsx`): concentra toda la logica y el render.
  - **Estados**: `user`, `driveFiles`, `loading`, `error` controlan las distintas ramas de UI.
  - **Helpers**: `formatDate` da formato legible a las fechas de Drive, `getFileIcon` asigna iconos segun `mimeType`.
- **Vista sin autenticar**: tarjeta con CTA hacia Google, lista de beneficios e indicacion de que los datos se tratan de forma segura.
- **Vista autenticada**:
  - Panel de perfil con foto, nombre y email verificado.
  - Estadisticas rapidas (cantidad de archivos recibidos, estado de conexion y seguridad).
  - Listado de archivos: spinner mientras `loading` es `true`, tarjetas con animaciones y fallback si el Drive esta vacio.
- **Footer**: resume que se trata de un TP de OAuth 2.0 y recalca los pilares de seguridad.

## Scopes utilizados
Declarados en `src/GoogleOAuthApp.jsx`:
```
https://www.googleapis.com/auth/userinfo.profile
https://www.googleapis.com/auth/userinfo.email
https://www.googleapis.com/auth/drive.readonly
```
- Los dos primeros permiten identificar al usuario en la UI.
- `drive.readonly` limita el acceso a solo lectura de metadatos. No se solicitan scopes sensibles o de escritura, lo cual facilita la aprobacion de la pantalla de consentimiento.

## Configuracion de credenciales en Google Cloud
1. Crear (o elegir) un proyecto en [Google Cloud Console](https://console.cloud.google.com/).
2. Activar **OAuth consent screen** (tipo "External"), definir un nombre de producto y agregar los scopes anteriores como "scopes no sensibles".
3. En **Credentials > Create Credentials > OAuth client ID**, elegir tipo "Web application".
4. En *Authorized JavaScript origins* agregar `http://localhost:5173` (puerto por defecto de Vite) y, si se va a desplegar, la URL de produccion.
5. Copiar el `Client ID` generado y reemplazar el valor de `CLIENT_ID` dentro de `src/GoogleOAuthApp.jsx`.
6. Si se publica, registrar tambien la URL en la pantalla de consentimiento y, si aplica, verificar el dominio.

## Ejecucion local
Requisitos: Node.js >= 18.18 y npm.

```bash
# Instalar dependencias
npm install

# Ambiente de desarrollo (http://localhost:5173)
npm run dev

# Build de produccion
npm run build

# Previsualizar el build
npm run preview
```

> Importante: el flujo solo funcionara si `CLIENT_ID` corresponde a un OAuth client configurado con el mismo origen que la app (localhost o dominio desplegado).

## Buenas practicas y posibles mejoras
- Guardar el token en memoria evita exponerlo en storage, pero impide operaciones en background. Una mejora posible es crear un backend para intercambiar un authorization code por tokens y manejarlos de forma segura (PKCE + refresh tokens).
- Agregar paginacion/ordenamiento a la lista de Drive o permitir descargar cada archivo via `files/{fileId}?alt=media`.
- Incluir pruebas unitarias para `formatDate`, `getFileIcon` y la logica de manejo de errores.
- Añadir un modo "auditoria" que registre cuando se solicitan scopes adicionales.

Con estos puntos deberias poder explicar el alcance del TP, los roles de cada archivo y como se aplica OAuth 2.0 en el proyecto.
