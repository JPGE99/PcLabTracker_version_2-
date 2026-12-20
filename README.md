# PcLabTracker

Inventario y préstamos para un laboratorio educativo. [Documentación](docs/README.md) · [Diseño](docs/DISENO.md).

## Instalación

Con Git, Node 26.13.0 y npm 11.20.0, en la raíz del clon o ZIP descomprimido, usar una carpeta local privada. En PowerShell se puede sustituir npm por npm.cmd.

```sh
npm ci --ignore-scripts
npm run check
npm run admin -- encargado
npm start
```

El primer comando requiere acceso a npm o caché completa. El segundo compila Angular y prueba API y persistencia aislada. Express sirve la compilación en http://127.0.0.1:3000. Detener con Ctrl+C. Recompilar tras cambiar el cliente. Se puede copiar .env.example a .env para ajustar rutas y origen. Nunca publicar data ni usar volúmenes de red. Migraciones ordenadas en server/migrations aplicadas al abrir.

Ejecutar el alta inicial solo en una instalación vacía desde terminal interactiva. Elegir una contraseña privada de 12 caracteres o más y hasta 72 bytes. No hay credenciales incluidas. Desde Cuentas, el administrador crea los demás perfiles.

## Demostración y calidad

Con cuentas de prueba creadas por administración, registrar una portátil ficticia, entrar como solicitante para pedirla y volver como administrador a Solicitudes para aprobar y entregar. En Préstamos ampliar y recibir con daño. En Taller resolver como técnico y contrastar Reportes como administrador. La primera fecha es orientativa. El día real de entrega ya cuenta en el plazo.

Para repetir automáticamente con bases temporales ejecutar `npm run check` y después `npm run ui` y `npm run load` con Chrome instalado (o CHANNEL=msedge). Los dos últimos regeneran capturas y JSON en docs/evidencias usando datos sintéticos. El segundo abre 20 contextos sin interfaz. No requieren un servidor activo ni una cuenta real. [Calidad](docs/CALIDAD.md) · [Copias y operación](docs/OPERACION.md) · [Repositorio de referencia de esta versión](https://github.com/JPGE99/PcLabTracker_version_2-). Los commits locales requieren autorización de publicación para aparecer en GitHub.

Usa una consola interactiva privada para la provisión. Si Windows muestra un aviso de que no se pudo restaurar la entrada tras confirmar el alta, cierra esa consola y continúa en otra. No repitas el alta si ya se confirmó. Los comandos de copia y recuperación se detallan en [operación](docs/OPERACION.md).

Para reproducir los artefactos de entrega consultar [ENTREGA.md](docs/ENTREGA.md).
