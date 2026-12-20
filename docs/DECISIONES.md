# Decisiones técnicas

## ADR-01 · F00 · 19 diciembre 2026

Se conserva el stack de la línea base frente a reabrir MySQL. El laboratorio necesita un solo servidor y la API integrada reduce tareas de administración. Implica escritor único y respaldo con node:sqlite. Se comprobarán contención y recuperación en archivos independientes. No se heredan pruebas ni aprobaciones. Se trabaja en main local con commits por incremento.

## ADR-02 · F01 · Contratos de negocio

En ausencia de política institucional, alta disponible, identificador normalizado sin distinguir mayúsculas y referencia solicitada desde hoy hasta hoy +6. Frente a adoptar el vencimiento solicitado directamente, el encargado elige duración real de 1 a 7 días desde entrega. Calendario America/Mazatlan, fechas civiles y eventos con offset. Soporte abre incidencia solo sin solicitudes, para preservar la competencia de administración. Las bajas cierran incidencias con causa. Catálogo público al perfil solicitante con clave técnica opaca, nunca inventario, serie ni filtro por esos datos. Validación prevista en la matriz.

## ADR-03 · F02 · Arquitectura y controles

En vez de mantener banderas de préstamo y reserva en tres sitios, una vista calcula la proyección desde filas vigentes. WAL y BEGIN IMMEDIATE acotan carreras, a cambio de serializar escritores. Ver [transacciones SQLite](https://www.sqlite.org/lang_transaction.html) y [API Node](https://nodejs.org/api/sqlite.html). Frente a JWT se eligen sesiones revocables según [OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html). bcryptjs asíncrono evita binarios externos, exige limitar bytes. Usar CLI Angular con compilación AOT, Express 5, un lockfile y node:test. Versiones de F00 verificadas en npm, sin CLI global. Playwright Core usará navegador local para recorridos y accesibilidad.

## ADR-04 · F11 · Recuperación

Temporizador integrado cada 12 h además del arranque frente a tarea externa obligatoria. Simplifica el prototipo pero requiere proceso activo, espacio vigilado y copias protegidas independientes. Verificar antes de publicar la copia, conservar archivos existentes y restaurar solo a carpeta nueva. No transferir sesiones. Revalidar horario real y RTO con volumen institucional.

## ADR-05 · F12 · Portabilidad y privacidad

Empaquetar con git archive para incluir únicamente archivos versionados. PDF separado con fuente Python, Arial del entorno y datos privados opcionales bajo output excluido. Frente a versionar una portada nominal, conservar marcadores hasta tener datos confirmados. La consola de aprovisionamiento mantiene entrada oculta. Si Windows aislado deniega restaurar el modo de consola después de completar la operación, se avisa y se termina con el código resultante sin repetir la escritura. Ensayo C12 y controles de ZIP y PDF en el informe de cierre.

## ADR-06 · M01 · Baja reversible de cuentas

La solicitud de gestión de Cuentas amplía RF-04. La baja lógica preserva las referencias de usuarios, folios y decisiones. Se mantiene único el nombre y se permite reactivar con el perfil anterior. Solo administración puede cambiar otra cuenta. Prohibir la baja propia y revalidar al actor dentro de la transacción conserva al menos un administrador activo. El cambio y su registro de auditoría comparten transacción.

Cada transición incrementa la versión de acceso. La sesión conserva la versión al entrar, comprobada en cada petición frente al usuario activo. Así se invalidan todas las sesiones anteriores aunque se reactive la cuenta. Las operaciones previas permanecen registradas. Las solicitudes abiertas se mantienen hasta decisión explícita, sin aprobar ni entregar a cuentas inactivas. Se permiten cancelación y devolución administrativa. Este criterio evita cancelar o cerrar operaciones por el solo cambio de acceso. Ver casos A05–A07 y UI11.
