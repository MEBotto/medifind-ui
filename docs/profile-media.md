# Mi cuenta: perfil y avatar

- GET /api/auth/me devuelve los datos reales de sesión, rol, permisos, avatar y farmacia asignada.
- PUT /api/users/me/avatar envía un Blob de imagen, no multipart. DELETE elimina el avatar.
- GET /api/media/:id requiere Bearer. Se usa el baseQuery de RTK Query con refresh y aislamiento de sesión; los Blob y sus URLs temporales no se persisten. Las URLs se revocan al cambiar la sesión, imagen o desmontar.
- ImageEditor usa Canvas y presets reutilizables. Avatar 512×512, JPEG/PNG/WebP hasta 5 MiB, previsualización, zoom y desplazamiento. Sharp sigue validando y normalizando en servidor.
- El backend todavía no ofrece edición de datos personales propios, cobertura médica, cambio de contraseña autenticado ni eliminación de cuenta propia. La interfaz no simula esas operaciones ni presenta datos ficticios.
- Sin nuevas dependencias ni variables de entorno. El frontend usa VITE_API_URL o el proxy /api existente.
