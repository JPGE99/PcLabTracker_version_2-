# PcLabTracker

Inventario y préstamos para un laboratorio educativo. [Documentación](docs/README.md) · [Diseño](docs/DISENO.md).

## Instalación

Con Git, Node 26.13.0 y npm 11.20.0, en la raíz del clon o ZIP descomprimido, usar una carpeta local privada. En PowerShell se puede sustituir npm por npm.cmd.

```sh
npm ci --ignore-scripts
npm run check
npm start
```

El primer comando requiere acceso a npm o caché completa. El segundo compila Angular y prueba API y persistencia aislada. Express sirve la compilación en http://127.0.0.1:3000. Detener con Ctrl+C. Recompilar tras cambiar el cliente. Se puede copiar .env.example a .env para ajustar rutas y origen. Nunca publicar data ni usar volúmenes de red. Migraciones ordenadas en server/migrations aplicadas al abrir.
