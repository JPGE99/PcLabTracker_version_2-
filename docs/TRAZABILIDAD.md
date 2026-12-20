# Matriz operativa

Fuente [plan §3](PLAN_MAESTRO.md). Casos y evidencias por código en [informes](fases/). Las metas de campo requieren observación independiente.

| ID | Criterio y alcance | Origen y prioridad / control | Caso | Implementación | Verificación | Evidencia |
|---|---|---|---|---|---|---|
| RF-01 | El administrador registra equipos con identificador único de inventario, tipo, marca, modelo, número de serie, ubicación y estado. | Alta  ·  HU-01  ·  F05 | I01 | pendiente | no evaluado | — |
| RF-02 | El administrador actualiza los datos del equipo sin cambiar su identificador único, conservando la fecha de última modificación. | Alta  ·  HU-09  ·  F05 | I02 | pendiente | no evaluado | — |
| RF-03 | Los tres perfiles consultan y filtran por identificador, tipo, ubicación y disponibilidad según sus permisos; el catálogo del solicitante ofrece estimación cuando no haya disponibilidad, conforme al refinamiento previo. | Alta  ·  HU-02, HU-12  ·  F05/F08/F09 | I03 L08 D09 | pendiente | no evaluado | — |
| RF-04 | El administrador registra usuarios y asigna perfil de administrador, técnico o solicitante. | Alta  ·  HU-03  ·  F04 | A04 | implementado | verificado técnicamente | F04 · auth.test.js |
| RF-05 | El solicitante registrado envía una solicitud con equipo, motivo académico y fecha prevista de devolución. | Alta  ·  HU-04  ·  F06 | S05 | pendiente | no evaluado | — |
| RF-06 | El administrador aprueba o rechaza solicitudes y registra decisión, fecha y responsable. | Alta  ·  HU-05  ·  F07 | S06 | pendiente | no evaluado | — |
| RF-07 | El administrador registra la entrega con folio, solicitante, dispositivo, fecha de entrega y fecha límite, actualizando el estado a prestado. | Alta  ·  HU-06, HU-11  ·  F08 | L07 | pendiente | no evaluado | — |
| RF-08 | El administrador registra devolución y condición física, cierra el préstamo y actualiza estado a disponible o mantenimiento. | Alta  ·  HU-07  ·  F09 | D08 | pendiente | no evaluado | — |
| RF-09 | El técnico registra incidencias e intervenciones de mantenimiento, fecha de inicio, descripción, resultado y estado final. | Media  ·  HU-08  ·  F10A | M09 | pendiente | no evaluado | — |
| RF-10 | El administrador consulta inventario por estado, préstamos activos/vencidos e historial de movimientos por periodo. | Media  ·  HU-10  ·  F10B | R10 | pendiente | no evaluado | — |
| RN-01 | Un equipo no puede tener más de un préstamo activo al mismo tiempo. | Entregas competidoras sobre el mismo equipo; como máximo un préstamo activo, sin estado incoherente. | L01 | pendiente | no evaluado | — |
| RN-02 | Duración inicial máxima de siete días naturales; ampliación autorizada por administrador. | Límites de calendario, ampliaciones válidas e inválidas, permisos e historial. | L02 | pendiente | no evaluado | — |
| RN-03 | Un equipo en mantenimiento o dado de baja no puede ser autorizado para préstamo. | Rechazo al solicitar/autorizar cuando proceda y revalidación al entregar; transiciones consistentes. | M03 | pendiente | no evaluado | — |
| RNF-01 | Autenticación y acceso restringido según perfil; un solicitante no ejecuta operaciones administrativas. | Casos de acceso sin sesión, permisos/propiedad, manipulación de entrada, expiración y logout; rechazo del 100% de intentos no autorizados definidos en la suite como indicador propuesto. | A01 | implementado | verificado técnicamente | F04 · auth.test.js |
| RNF-02 | Con hasta 2,000 equipos y 20 usuarios concurrentes, al menos 95% de las consultas de inventario muestran resultados en ≤3 s. | Carga sintética reproducible, 2,000 equipos, 20 usuarios, muestra/duración/errores/percentil 95 y entorno. Medir tiempo hasta mostrar resultados; distinguir mediciones API de mediciones UI, no acreditar el requisito completo solo con API. | P02 | pendiente | no evaluado | — |
| RNF-03 | Disponibilidad mensual ≥99% en horario institucional, excluyendo mantenimiento programado comunicado. | Protocolo de observación con ventana y registro de indisponibilidad; no acreditar sin periodo y horario definidos. | P03 | pendiente | no evaluado | — |
| RNF-04 | ≥80% de participantes representativos consultan disponibilidad y solicitan sin ayuda en ≤5 min tras instrucción breve. | Protocolo de usabilidad con usuarios reales, datos anónimos, tiempos y resultados; no sustituir por bots ni inventar participantes. | P04 | pendiente | no evaluado | — |
| RNF-05 | Copia automática al menos cada 24 h; procedimiento de restauración del servicio en ≤4 h ante falla recuperable. | Programación verificable, respaldo consistente y restauración aislada con tiempo e integridad medidos; distinguir prueba de ejecución de observación de periodicidad real. | B05 | pendiente | no evaluado | — |
