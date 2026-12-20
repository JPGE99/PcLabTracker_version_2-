# Operación, mantenimiento y responsabilidad

## Entorno

Seguir [instalación y alta local](../README.md). Node queda en 127.0.0.1. En red institucional se requiere proxy local administrado con TLS válido y ORIGIN igual al origen HTTPS externo, sin barra final. Restringir host, tamaño y tasa en el proxy, anonimizar logs y nunca registrar cuerpos o cookies. No activar confianza general en cabeceras reenviadas. Los clientes detrás del proxy comparten el límite del servidor de diez fallos o accesos en curso por minuto. Validar el acceso simultáneo al implantar. Configurar TZ antes de iniciar y mantenerla estable. Por defecto America/Mazatlan, entrega como día 1. Sin Internet tras instalar. Ctrl+C permite terminar el respaldo pendiente.

Aislar cuenta de servicio y rutas data y backups con ACL exclusivas, cifrado del volumen y copia secundaria en almacenamiento protegido independiente. Fuera de Git, de la raíz estática y de carpetas sincronizadas. SQLite solo en disco local. Respaldar antes de cambiar de versión. Aplicar migraciones nuevas numeradas sin editar aplicadas. Comprobar GET /api/v1/health y acceso con cuenta de prueba autorizada. Para retroceder conservar código y copia compatibles y ensayar fuera del servicio.

## Respaldo y respuesta

1. Con el proceso activo hay copia al inicio y cada 12 h. El operador verifica diariamente mensajes de éxito, espacio y antigüedad de la última copia íntegra. Alertar si falta un ciclo, repetir con npm run backup y escalar antes de 24 h. No usar copias .partial. Establecer retención y traslado cifrado bajo política institucional. No hay purga automática. La programación se detiene con el proceso.
2. Ante incidente anotar hora, síntoma, alcance, última operación válida y responsable. Aislar acceso, parar escrituras y preservar originales. Para fuga revocar sesiones retirando del servicio el almacén de sesiones con el proceso detenido y resolver la causa antes de reabrir. No publicar evidencia con datos personales.
3. En equipo protegido y ruta local ejecutar `npm run restore -- "ruta/copia.sqlite" "recuperado"`. El directorio destino no debe existir. Verifica integridad y claves foráneas y recupera solo negocio. Arrancar instancia aislada con DATA_DIR apuntando al nuevo directorio, otro puerto y ORIGIN de loopback correspondiente. No provisionar sobre la copia. Comprobar login, conteos, folios activos, última fecha, permisos e historial. No reutilizar sesiones. El tiempo se mide desde la falla hasta servicio probado y autorizado, meta 4 h. B05 mide solo un ensayo técnico pequeño.
4. Conciliar movimientos faltantes desde la última copia con el encargado. Con autorización de operación cambiar configuración al directorio validado, observar salud, accesos y tiempos, comunicar recuperación y escribir causa, impacto y prevención. Nunca sobrescribir la base original durante el ensayo.

## Control de cambios

Reproducir con datos ficticios, asignar gravedad por pérdida de datos, acceso o bloqueo, crear caso que falla, cambiar un módulo, repetir controles y revisar diff y matriz. Priorizar fallas de autorización o integridad antes de liberar. Revisión por equipo y liberación manual desde versión identificada, sin despliegue automático. El workflow usa checkout, Node fijado, npm ci, compilación y node:test con humo HTTP. Ejecución local en informes. Ejecución alojada pendiente de publicación autorizada. Añadir navegador en entorno controlado antes de liberar.

Mantenimiento correctivo aplicado a rutas en F06 y navegación de cuentas en F11. Adaptativo al fijar entorno Node, dependencias y CLI local y usar npm.cmd en Windows. Perfectivo al paginar, ajustar etiquetas y visibilidad de avisos. Preventivo mediante copias, auditoría npm, transacciones, pruebas y documentación. Revaluar versión de Actions, bloqueo SQLite y accesibilidad ante cambios. No se ha realizado mantenimiento institucional.

## Protección y sostenibilidad

Solicitar solo el motivo académico pertinente, evitar datos sensibles en notas, restringir consulta al propietario o personal autorizado y definir retención antes de implantar. El encargado verifica identidad en la entrega y daños al recibir, atiende rectificaciones y revisa asignaciones erróneas con el historial. Los nombres de prueba son ficticios. Codex generó código, pruebas e informes bajo revisión automatizada. El equipo debe comprenderlos, revisar sesgos, autoría, fuentes y resultados, y declarar asistencia según las reglas académicas. No se incorporó IA al producto.

Competencias propuestas. Análisis valida instrumentos y políticas, frontend practica teclado, Angular y WCAG, backend estudia SQL, sesiones y concurrencia, full stack integra contratos, QA reproduce escenarios y operación ensaya recuperación. Formación sugerida en OWASP, accesibilidad y restauración, con ISTQB Foundation como opción para QA. No se atribuyen credenciales.

Green IT se aborda limitando a 24 equipos por página, reutilizando índices y conexiones, sin sondeos permanentes del cliente ni servicios separados. La carga registra CPU y memoria del proceso de prueba compartido con el servidor y latencia del bucle. No mide energía del equipo ni navegador. Comparar en futuras versiones con el mismo conjunto, duración y hardware, instrumentar consumo eléctrico total e inactivo antes de inferir ahorro. Revisar retención de respaldos y paginación del historial si aumenta el volumen.
