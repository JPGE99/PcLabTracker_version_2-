# PcLabTracker — Plan maestro de desarrollo autónomo

**Naturaleza:** línea base inicial para un nuevo repositorio. No es evidencia de implementación ni aprobación de resultados. El avance real se registra en `ESTADO.md`, `TRAZABILIDAD.md`, los informes y Git. Las reglas operativas se establecen en `../AGENTS.md`.

## 1. Propósito y contexto

PcLabTracker (PLT) es un sistema web de inventario y préstamo de equipos de cómputo para un laboratorio educativo. La gestión dispersa en papel, hojas de cálculo o registros independientes dificulta conocer disponibilidad, responsables, plazos e intervenciones de mantenimiento y puede provocar asignaciones duplicadas, retrasos y reportes inconsistentes.

**Objetivo general:** centralizar y controlar los equipos, solicitudes, autorizaciones, entregas, devoluciones, mantenimiento e historial mediante un sistema accesible desde el navegador.

**Objetivos específicos:** identificar cada equipo sin duplicados; ofrecer disponibilidad y seguimiento; aplicar permisos diferenciados; conservar trazabilidad de movimientos; proteger la integridad de los préstamos; facilitar mantenimiento y reportes; comprobar calidad mediante pruebas reproducibles.

**Alcance:** un laboratorio o institución, aplicación web adaptable, red interna, almacenamiento centralizado en el servidor. Se pretende operar sin Internet una vez instaladas las dependencias. La entrega, recepción y reparación física siguen siendo responsabilidad del personal. No incluye compras, facturación, reparación física, integración automática con terceros, IA dentro del producto, aplicaciones nativas, microservicios ni despliegue obligatorio en producción.

Es un escenario académico sin institución receptora confirmada. No se realizaron entrevistas ni encuestas reales en el Avance 1; sus necesidades y políticas son hipótesis académicas pendientes de validación institucional. Los beneficios son esperados, no resultados medidos. La reconstrucción en otro repositorio conserva la continuidad del mismo sistema y de los tres avances, en cumplimiento de las instrucciones de entrega.

### Actores

| Actor | Responsabilidades y necesidades |
|---|---|
| Administrador o encargado | Gestionar usuarios e inventario, decidir solicitudes, registrar entregas y devoluciones, controlar cambios administrativos y consultar reportes e historial. |
| Técnico de soporte | Consultar equipos, registrar incidencias e intervenciones y actualizar condición operativa al concluir mantenimiento. |
| Solicitante (estudiante o docente) | Consultar catálogo y disponibilidad, solicitar equipos y consultar únicamente sus propias solicitudes, préstamos y fechas límite. |

El responsable del entorno realiza la provisión inicial y la operación técnica. No constituye un cuarto perfil de negocio obligatorio.

## 2. Fuentes y reglas de interpretación

Esta línea base permite comenzar aunque los documentos complementarios todavía no estén copiados al nuevo repositorio. Durante F00/F01, crear `academico/` con los resúmenes e índice de fuentes, consultar los originales disponibles y registrar los faltantes. No copiar automáticamente documentos con nombres u otros datos personales al repositorio público.

| Fuente | Contenido que debe conservarse |
|---|---|
| Avance 1, Producto 2 (08/11/2026), pp. 2–10 | Contexto, actores, instrumentos hipotéticos, RF-01…10, RNF-01…05 y RN-01…03. |
| Avance 2, Producto 4 (22/11/2026), pp. 2–6 | Plan de actividades A-01…09, Scrum, historias HU-01…08, dos Sprints, riesgos y organización. |
| Avance 3, Producto 6 (04/12/2026), pp. 2–8 | Monolito modular, tres capas, cliente-servidor, componentes C-01…05, entorno, diagramas, móvil, nube y distribución. |
| Foros de unidades I, III y V, y retroalimentación disponible | Procesos, diseño, QA/QC, métricas, accesibilidad, revisión, mantenimiento y DevOps. Usar solo lo pertinente a PLT; ejemplos de chatbot, taller o control escolar no son requisitos del sistema. |
| Producto 7 (13/12/2026), pp. 3–6 | Responsabilidad profesional, perfiles, capacitación, IA responsable, eficiencia computacional, Green IT y medición. |
| Instrucciones finales (capturas 1–9, consideraciones generales) y rúbrica | Apartados, mínimos, formato, evidencias y criterios de evaluación. Los ejemplos RF/métricas de las capturas son ilustrativos. |
| Repositorio histórico `JPGE99/PcLabTracker`, documentación `main` | D-01…16, reglas consolidadas de F01, diseño F02 y experiencia de inicialización F03. Referencia histórica: no importar estados, pruebas ni código como trabajo del nuevo repositorio. |

**Resoluciones de partida:** MySQL y `mysqldump` del Avance 3 fueron sustituidos previamente por SQLite/`node:sqlite` y su mecanismo de respaldo (D-16 histórica). La omisión de RF-02 en la priorización del Avance 2 no elimina ese requisito; RF-10 conserva prioridad media y se incorpora al plan. El uso de Observer en los foros no obliga a implementar eventos ni sustituye las transacciones. El cambio a ejecución autónoma sustituye las puertas humanas del antiguo plan sin modificar requisitos académicos. Las fuentes externas se distinguen de las decisiones adoptadas para este proyecto.

## 3. Línea base de requisitos

Conservar los identificadores y prioridades. En F01 trasladar estas tablas a la matriz operativa `TRAZABILIDAD.md`, desarrollar casos de uso y criterios detallados y enlazar las evidencias. No mantener dos matrices de estados: este apartado es el origen inicial, la matriz operativa registra el progreso.

### 3.1 Funcionales

| ID | Requisito | Prioridad | Historia | Fase |
|---|---|---|---|---|
| RF-01 | El administrador registra equipos con identificador único de inventario, tipo, marca, modelo, número de serie, ubicación y estado. | Alta | HU-01 | F05 |
| RF-02 | El administrador actualiza los datos del equipo sin cambiar su identificador único, conservando la fecha de última modificación. | Alta | HU-09 | F05 |
| RF-03 | Los tres perfiles consultan y filtran por identificador, tipo, ubicación y disponibilidad según sus permisos; el catálogo del solicitante ofrece estimación cuando no haya disponibilidad, conforme al refinamiento previo. | Alta | HU-02, HU-12 | F05/F08/F09 |
| RF-04 | El administrador registra usuarios y asigna perfil de administrador, técnico o solicitante. | Alta | HU-03 | F04 |
| RF-05 | El solicitante registrado envía una solicitud con equipo, motivo académico y fecha prevista de devolución. | Alta | HU-04 | F06 |
| RF-06 | El administrador aprueba o rechaza solicitudes y registra decisión, fecha y responsable. | Alta | HU-05 | F07 |
| RF-07 | El administrador registra la entrega con folio, solicitante, dispositivo, fecha de entrega y fecha límite, actualizando el estado a prestado. | Alta | HU-06, HU-11 | F08 |
| RF-08 | El administrador registra devolución y condición física, cierra el préstamo y actualiza estado a disponible o mantenimiento. | Alta | HU-07 | F09 |
| RF-09 | El técnico registra incidencias e intervenciones de mantenimiento, fecha de inicio, descripción, resultado y estado final. | Media | HU-08 | F10A |
| RF-10 | El administrador consulta inventario por estado, préstamos activos/vencidos e historial de movimientos por periodo. | Media | HU-10 | F10B |

HU-01…08 conservan su asociación original. HU-09, HU-10, HU-11 y HU-12 provienen de la consolidación histórica de F01 (edición, reportes, ampliación y disponibilidad estimada). Redactar las historias completas en F01, sin renumerar. La autenticación se deriva de RNF-01, no sustituye RF-01.

### 3.2 Reglas de negocio

| ID | Regla académica | Comprobación mínima |
|---|---|---|
| RN-01 | Un equipo no puede tener más de un préstamo activo al mismo tiempo. | Entregas competidoras sobre el mismo equipo; como máximo un préstamo activo, sin estado incoherente. |
| RN-02 | Duración inicial máxima de siete días naturales; ampliación autorizada por administrador. | Límites de calendario, ampliaciones válidas e inválidas, permisos e historial. |
| RN-03 | Un equipo en mantenimiento o dado de baja no puede ser autorizado para préstamo. | Rechazo al solicitar/autorizar cuando proceda y revalidación al entregar; transiciones consistentes. |

### 3.3 Refinamientos funcionales previos que se conservan

Los siguientes acuerdos proceden de las decisiones históricas D-04…07 y D-11. Son línea base académica del nuevo diseño, no políticas confirmadas por una institución. Codex podrá concretar validaciones, esquemas y transiciones compatibles; documentará cualquier ajuste justificado.

- Solo el responsable del entorno provisiona la cuenta administrativa inicial; el administrador gestiona las altas posteriores. No hay autorregistro público. Administración y soporte consultan inventario completo. El catálogo del solicitante omite ID de inventario, serie y equipos dados de baja; sus filtros se ajustan a la proyección autorizada. Documentar la distinción con RF-03 original.
- Una sola solicitud abierta (pendiente o aprobada) por equipo, incluso entre solicitantes diferentes. La aprobación reserva exclusivamente el equipo hasta entrega o cancelación. Una reserva no equivale a préstamo activo ni exige añadir un estado físico; derivar disponibilidad efectiva de los datos vigentes.
- El solicitante puede cancelar su solicitud pendiente; el administrador puede cancelar pendientes o aprobadas antes de entregar. Las decisiones y cancelaciones deben quedar trazadas.
- La fecha solicitada sirve como referencia; la entrega real cuenta como día 1 en la zona horaria del laboratorio. Conservar instante y desplazamiento UTC. Una ampliación de 1 a 7 días naturales, una sola vez por préstamo activo, autorizada por administrador, se suma al vencimiento original incluso si ya venció. F01/F02 precisarán calendario, límites y almacenamiento sin alterar la regla.
- El administrador puede dar de baja o reactivar equipos sin préstamo activo, respetando consistencia de solicitudes y mantenimiento. Para enviar un equipo a mantenimiento cancela solicitudes pendientes/aprobadas y libera reservas. Con préstamo activo, el ingreso a mantenimiento se tramita en la devolución. El técnico registra intervención y puede volver a disponible tras concluir satisfactoriamente. No permitir transiciones incompatibles ni pérdida de historial.
- Si no hay equipos solicitables, presentar la devolución prevista futura más próxima como estimación, no garantía; si no hay fecha futura, mostrar que no hay estimación. Recalcular con ampliaciones, devoluciones y cambios relevantes. No exponer al solicitante identidad de prestatarios ajenos.
- RF-09 y RF-10 se desarrollan después del núcleo, sin omitirlos silenciosamente por su prioridad media.

Estados operativos originales del equipo: disponible, prestado, en mantenimiento y dado de baja. El modelo F01/F02 especificará los estados de solicitud, préstamo y mantenimiento, transiciones, permisos, restricciones y efectos atómicos. Los vencimientos se determinan mediante fechas y estado activo; no duplicar información derivable sin necesidad.

### 3.4 No funcionales

| ID | Meta original | Verificación prevista |
|---|---|---|
| RNF-01 | Autenticación y acceso restringido según perfil; un solicitante no ejecuta operaciones administrativas. | Casos de acceso sin sesión, permisos/propiedad, manipulación de entrada, expiración y logout; rechazo del 100% de intentos no autorizados definidos en la suite como indicador propuesto. |
| RNF-02 | Con hasta 2,000 equipos y 20 usuarios concurrentes, al menos 95% de las consultas de inventario muestran resultados en ≤3 s. | Carga sintética reproducible, 2,000 equipos, 20 usuarios, muestra/duración/errores/percentil 95 y entorno. Medir tiempo hasta mostrar resultados; distinguir mediciones API de mediciones UI, no acreditar el requisito completo solo con API. |
| RNF-03 | Disponibilidad mensual ≥99% en horario institucional, excluyendo mantenimiento programado comunicado. | Protocolo de observación con ventana y registro de indisponibilidad; no acreditar sin periodo y horario definidos. |
| RNF-04 | ≥80% de participantes representativos consultan disponibilidad y solicitan sin ayuda en ≤5 min tras instrucción breve. | Protocolo de usabilidad con usuarios reales, datos anónimos, tiempos y resultados; no sustituir por bots ni inventar participantes. |
| RNF-05 | Copia automática al menos cada 24 h; procedimiento de restauración del servicio en ≤4 h ante falla recuperable. | Programación verificable, respaldo consistente y restauración aislada con tiempo e integridad medidos; distinguir prueba de ejecución de observación de periodicidad real. |

### 3.5 Instrumentos de recolección (no aplicados)

Entrevista semiestructurada al encargado/técnico: (1) qué información identifica de manera única a cada equipo; (2) cuáles son los pasos y responsables de autorizar, entregar y recibir; (3) cómo tratar daños y devoluciones tardías. Objetivo: definir campos, permisos y casos especiales.

Encuesta a estudiantes/docentes: (1) qué información requieren antes de solicitar (disponibilidad, características, ubicación, plazo); (2) qué dificultades encuentran o anticipan en solicitud/devolución; (3) si necesitan consultar estado y fecha límite. Objetivo: priorizar catálogo y seguimiento. Estos instrumentos se documentan como propuestas; sin aplicación no existen estadísticas, entrevistas ni validación de usuarios.

## 4. Arquitectura y tecnología

Arquitectura monolítica modular en tres capas, cliente-servidor, una aplicación backend y almacenamiento relacional centralizado local. Angular presenta una interfaz adaptable; Express expone la API y aplica reglas, autenticación y permisos; la persistencia usa SQL parametrizado con SQLite mediante `node:sqlite`. No convertir los módulos en servicios independientes.

| Componente | Responsabilidad | Requisitos |
|---|---|---|
| C-01 Acceso y usuarios | Autenticación, sesiones, gestión de cuentas y roles. | RF-04, RNF-01 |
| C-02 Inventario | Registro, edición, consulta y disponibilidad. | RF-01…03 |
| C-03 Solicitudes/préstamos/devoluciones | Decisiones, reservas, entregas, ampliaciones, devoluciones y trazabilidad. | RF-05…08, RN-01…03 |
| C-04 Mantenimiento | Incidencias, intervenciones y condición final. | RF-09 |
| C-05 Reportes | Consultas administrativas e historial, reutilizando estados y fechas vigentes. | RF-10 |

**Diseño de referencia:** TypeScript en Angular; JavaScript con módulos ES en backend; Node.js en versión compatible, preferentemente LTS; Angular y Express estables compatibles con el runtime; npm con lockfile; Git/GitHub; GitHub Actions; navegador actualizado; herramientas de desarrollo y pruebas documentadas; HTTPS de mismo origen en el entorno institucional, HTTP aislado en loopback para desarrollo cuando corresponda. F00/F02 verifican versiones reales, no fijan versiones históricas sin comprobación.

**Persistencia:** SQLite local, migraciones versionadas, WAL si resulta apropiado, claves foráneas, restricciones e índices, transacciones breves (evaluar `BEGIN IMMEDIATE`, espera acotada y manejo de `SQLITE_BUSY`). Validar reglas dentro de la transacción y reforzarlas con restricciones, incluido índice único parcial para préstamos activos y solicitudes abiertas cuando el modelo lo permita. SQLite admite un escritor a la vez: medir contención y bloqueo del bucle de eventos antes de introducir workers o complejidad. Usar la API de backup de `node:sqlite` para copias consistentes, programadas y protegidas, no copiar un archivo activo ingenuamente.

**Seguridad de referencia:** sesiones de servidor (preferentemente almacén SQLite separado del negocio), bcrypt, cookies HttpOnly y Secure en HTTPS, SameSite apropiado, regeneración al autenticar, invalidación al salir, protección CSRF y origen, controles por rol y propiedad en servidor, limitación de intentos y mensajes de error genéricos. Mantener como referencia histórica expiración por inactividad de 30 min y límite absoluto de 8 h; justificar ajustes de implementación. Provisión inicial interactiva/local o mecanismo seguro equivalente, sin contraseña predeterminada publicada. No guardar credenciales de autenticación en almacenamiento web del navegador ni en Git; los tokens CSRF necesarios para las solicitudes podrán mantenerse en memoria del cliente, conforme al diseño de sesión. En F02 documentar amenaza, mitigación, estrategia de secretos y pruebas negativas.

**Contratos y UI:** API HTTP versionada (referencia `/api/v1`), JSON, errores consistentes y formatos de fecha explícitos; definir endpoints y esquemas en F02, ajustar y documentar cambios con implementación. UI por perfil con navegación clara, formularios validados, mensajes útiles, estados de carga/error, contraste, teclado y etiquetas accesibles. No usar ocultamiento visual como control de permisos.

**Contextos especializados:** red local inicialmente; nube/PaaS solo como evolución futura justificada; acceso móvil mediante web adaptable; sin app nativa ni distribución adicional. Justificar ventajas, límites, seguridad, disponibilidad, mantenimiento y escalabilidad. Repository o funciones de persistencia explícitas si aportan valor; no imponer patrones por cumplir una lista. Evitar God Object, Spaghetti Code y duplicación de reglas.

**Productos de diseño:** diagrama de casos de uso, contexto, arquitectura y modelo relacional (legibles, concordantes con el código final), diccionario de datos, matriz de permisos, diagramas/tabla de estados, contratos API, diseño de interfaces y ADR. Conservar fuentes editables de diagramas y exportaciones para la entrega cuando sea posible.

## 5. Gestión y planificación

Modelo ágil, iterativo e incremental con Scrum como marco académico del Avance 2. El equipo de dos integrantes conserva Product Owner, Scrum Master y Developers según su asignación original: un integrante ejerce Product Owner, el otro Scrum Master y ambos Developers. Las tareas técnicas se ejecutarán con apoyo autónomo de Codex. No atribuir a humanos tareas, revisiones o reuniones que no ocurrieron. Conservar la asignación nominal en fuentes privadas cuando corresponda y completar portada fuera de artefactos públicos.

### 5.1 Estimación original (referencia, no cronograma real)

| Actividad | Días hábiles | Dependencia |
|---|---:|---|
| A-01 Validación de requisitos y criterios | 2 | — |
| A-02 Arquitectura y modelo de datos | 3 | A-01 |
| A-03 Interfaces y flujo de préstamo | 3 | A-01 |
| A-04 Acceso, usuarios e inventario | 5 | A-02, A-03 |
| A-05 Consultas y solicitudes | 5 | A-02, A-03 |
| A-06 Autorización y entrega | 4 | A-04, A-05 |
| A-07 Devoluciones y mantenimiento básico | 4 | A-04, A-05 |
| A-08 Integración y pruebas | 4 | A-06, A-07 |
| A-09 Documentación y demostración | 2 | A-08 |

Estimación histórica: 32 días de actividad, 20 días hábiles de calendario con paralelismo y dos Sprints de 10 días. Sprint 1: días 1–10, acceso, inventario y preparación de solicitudes; Sprint 2: días 11–20, ciclo de préstamo, integración y cierre. La autonomía de Codex no implica que se hayan ejecutado esos días o reuniones. F01 actualizará backlog, cronograma, estimaciones y correspondencia con fases del nuevo repositorio; registrar fechas, esfuerzo y desviaciones reales cuando se conozcan. Separar al menos dos periodos/incrementos de desarrollo: F00–F05 y F06–F12. Llevar tablero o equivalente versionado, coordinación, revisión y retrospectiva documentadas solo cuando ocurran.

### 5.2 Riesgos iniciales

| ID | Riesgo | Prob./impacto inicial | Mitigación |
|---|---|---|---|
| R-01 | Requisitos hipotéticos no coinciden con necesidades reales | Alta/alto | Documentar supuestos; validación futura con usuarios; trazabilidad. |
| R-02 | Préstamos duplicados o estados incoherentes | Media/alto | Restricciones y transacciones; concurrencia y regresión. |
| R-03 | Retrasos o pérdida de contexto | Media/medio | Incrementos pequeños, estado persistente y Git. |
| R-04 | Pérdida de datos o accesos indebidos | Baja/alto | Permisos en servidor, respaldos, restauración y pruebas. |
| R-05 | Herramientas o CI no disponibles en el entorno de Codex | Por evaluar/alto | Comprobar versiones y permisos en F00; ejecutar localmente lo viable; registrar límites. |
| R-06 | Evidencias académicas o resultados de IA no comprobados | Por evaluar/alto | Contrastar fuentes, pruebas reales, revisión humana final y registro de uso de IA. |

R-01…04 proceden de Avance 2; R-05 y R-06 son ampliaciones propuestas para el nuevo flujo. Revaluar durante el desarrollo, con responsables y acciones.

## 6. Ruta de ejecución autónoma

Cada fase produce entregables concretos y comprobables. Todas parten sin evidencia del nuevo repositorio hasta que F00 inspeccione Git. Los criterios de salida son controles técnicos, no autorizaciones humanas. Divide fases en incrementos cuando reduzca riesgos; actualiza la documentación y crea commits locales por incremento. Si una dependencia está bloqueada, continúa trabajo independiente sin declarar verificada la fase bloqueada.

| Fase | Objetivo y entregables | Criterios de salida técnicos |
|---|---|---|
| F00 — Preparación | Inspeccionar nuevo repo y entorno; confirmar stack; preparar `README`, `.gitignore`, índice, estado, trazabilidad, decisiones, plantilla e informes y fuentes académicas disponibles. | Estado inicial real registrado, documentos básicos útiles, comandos/versiones comprobados o bloqueos identificados. |
| F01 — Requisitos y gestión | Consolidar RF/RNF/RN, historias, instrumentos, casos de uso, permisos, estados, criterios, backlog, riesgos y cronograma. | IDs y metas conservados; ambigüedades resueltas o supuestos explícitos; criterios comprobables y dependencias identificadas. |
| F02 — Diseño | Arquitectura, cuatro diagramas obligatorios (casos de uso referenciado desde F01), datos, API, UI, ADR, seguridad, transacciones y estrategia de pruebas. | Diseño consistente con requisitos; dependencias y versiones compatibles comprobadas en lo posible; reglas críticas con mecanismos verificables. |
| F03 — Inicialización | Crear Angular/Express/SQLite, configuración, migraciones, scripts, prueba de humo, CI inicial e instrucciones reproducibles. | Instalación limpia, compilación, arranque, persistencia al reabrir y humo HTTP comprobados; CI local y alojada diferenciadas. |
| F04 — Acceso y usuarios | RF-04/RNF-01: provisión inicial, login/logout, gestión de cuentas, roles, sesión y controles. | Tres perfiles pueden autenticarse; accesos no autorizados y sesiones inválidas se rechazan; secretos/contraseñas protegidos; UI de gestión operativa. |
| F05 — Inventario | RF-01…03: alta, edición, consultas y filtros por perfil. Cierre técnico del primer periodo. | ID único e inmutable, fecha de edición, validaciones, persistencia, proyecciones y permisos correctos; regresión de acceso. |
| F06 — Solicitudes | RF-05: solicitud, seguimiento propio y cancelación pendiente. | Campos y fechas válidos, propiedad y permisos, exclusión de equipos no solicitables; concurrencia mantiene máximo una solicitud abierta. |
| F07 — Decisiones | RF-06/RN-03: aprobación/rechazo, reserva y cancelación administrativa, historial. | Registro de actor/fecha, transiciones válidas; reserva exclusiva y liberación; no autorizar estado incompatible. |
| F08 — Entrega y ampliación | RF-07/RN-01…03, HU-11 y HU-12: folio, préstamo, fecha límite y estimación. | Entrega contra reserva con cambio atómico; máximo un préstamo activo bajo concurrencia; límites y ampliación única verificados; estimación correcta. |
| F09 — Devoluciones | RF-08: retorno, cierre, condición física, disponibilidad o mantenimiento. | Retorno normal/dañado, devolución duplicada rechazada, cambios atómicos e historial; estimación recalculada; regresión ciclo completo. |
| F10A — Mantenimiento | RF-09: incidencias, intervenciones, entrada/salida y baja/reactivación según reglas. | Permisos y transiciones, bloqueo de préstamos incompatibles, cancelación de solicitudes cuando corresponde, historial y retorno válido. |
| F10B — Reportes | RF-10: inventario por estado, activos, vencidos e historial por periodo. | Totales contrastados con datos de prueba; filtros y fechas correctos, acceso administrativo, sin exposición innecesaria. |
| F11 — Calidad y operación | Pruebas integrales, concurrencia, seguridad, rendimiento, accesibilidad, respaldo/restauración, CI, defectos y métricas. Documentar mantenimiento y estrategia de entrega. | Casos reales y evidencias; críticos corregidos; resultados RNF separados de metas pendientes; procedimientos reproducibles. |
| F12 — Consolidación y entrega | Reconciliar código, diagramas y trazabilidad; documento técnico, anexos, artefacto reproducible y revisión de rúbrica. | Lista de cierre evaluada; PDF/ZIP generados si las herramientas y datos de entrega lo permiten; evidencia y limitaciones explícitas; revisión/presentación reservadas al equipo. |

F10A y F10B son dos incrementos de F10. F11 debe preparar los controles y pruebas desde fases anteriores, no introducir toda la calidad al final. El plan puede ajustarse por motivos técnicos documentados sin cambiar los requisitos obligatorios. En cada fase aplica `AGENTS.md`.

## 7. Estrategia de calidad

Usar ISO/IEC 25010 como referencia de características de calidad. QA previene defectos mediante requisitos claros, diseño, estándares, revisión, CI y trazabilidad. QC comprueba producto mediante pruebas y análisis de defectos. Aplicar prácticas proporcionadas de CMMI/MoProSoft: gestión de requisitos, control de versiones, revisión, medición y mejora; no reclamar certificación.

| Característica | Indicador y meta de referencia | Evidencia |
|---|---|---|
| Adecuación funcional | 100% de casos críticos definidos satisfactorios (meta interna). | Casos RF/RN y resultados. |
| Seguridad | RNF-01; 100% de rechazos esperados en escenarios negativos definidos (meta interna). | Pruebas de roles, propiedad, sesión e inputs. |
| Eficiencia de desempeño | RNF-02: ≥95% en ≤3 s. | Carga documentada, p95, errores y tiempos UI. |
| Fiabilidad | RNF-03 y RNF-05; 100% de escenarios de integridad evaluados sin duplicidad o inconsistencias (meta interna). | Concurrencia, recuperación, observación de disponibilidad. |
| Capacidad de interacción/usabilidad | RNF-04: ≥80% en ≤5 min; comprobaciones de accesibilidad. | Protocolo real, resultados anónimos, revisión UI. |
| Mantenibilidad | Cambios críticos con pruebas y documentación actualizadas (objetivo interno: 100% de incrementos críticos revisados). | Historial de cambios, revisión de módulos y regresión. |

Las metas internas complementan, no sustituyen, las metas de Avance 1 ni garantizan ausencia universal de defectos.

**Casos mínimos planificados:** login válido e inválido (RNF-01); alta de usuario y acceso prohibido (RF-04); equipo duplicado/edición ID (RF-01/02); filtros por perfil (RF-03); solicitud válida y ajena (RF-05); aprobación/rechazo (RF-06); entrega concurrente y ampliación (RF-07, RN-01/02); devolución normal, dañada y duplicada (RF-08); mantenimiento y exclusión (RF-09, RN-03); reportes contrastados (RF-10); carga RNF-02; respaldo y restauración RNF-05. Ampliar con casos límite, pruebas UI, CSRF, sesión, integridad y regresión. La actividad exige al menos cinco casos funcionales y dos no funcionales **diseñados y ejecutados**, no únicamente descritos.

Antes de medir, fijar protocolo, muestra, datos, tiempo y entorno; registrar resultados favorables y fallidos, defectos, severidad, reproducción, corrección y reprueba. Evitar pruebas contra datos reales. Usar archivo temporal y conexiones independientes para concurrencia/persistencia/recuperación; memoria para casos aislados apropiados. No equiparar una prueba unitaria con una demostración end-to-end. Para RNF-03 y RNF-04 sin condiciones reales, dejar no evaluado y preparar procedimientos para el equipo.

## 8. Operación, mantenimiento y responsabilidad

Preparar README reproducible, configuración segura, guía de instalación, ejecución local, arranque/parada, migraciones, provisión inicial, respaldo programado y restauración aislada. Documentar gestión de incidentes, protección de archivos, monitoreo y recuperación. CI: instalación bloqueada por lockfile, pruebas, compilación y humo; revisar resultados y conservar evidencia de automatización local y alojada cuando disponible. Estrategia de entrega continua con liberación manual; no despliegue automático a producción.

Aplicar mantenimiento correctivo (defectos), adaptativo (compatibilidad de runtime/entorno), perfectivo (mejoras funcionales/rendimiento) y preventivo (regresión, revisión, dependencias y documentación). Distinguir acciones ejecutadas de propuestas. Mantener historial y procedimiento de cambios.

Ética: protección de datos de estudiantes/docentes, acceso mínimo necesario, responsabilidad sobre decisiones y prevención de asignaciones erróneas. IA: documentar uso de Codex/ChatGPT, validación y limitaciones; no inventar trabajo del equipo ni incorporar IA al producto sin requisito. Perfiles: desarrollo frontend/backend/full stack, QA, operación y análisis; identificar competencias y capacitación/certificaciones pertinentes sin afirmar credenciales inexistentes.

Sostenibilidad: optimizar consultas, evitar polling y transferencias innecesarias, paginar cuando sea útil, medir tiempos y consumo de recursos cuando sea posible, favorecer infraestructura proporcionada y mantenibilidad. No afirmar reducción energética o de emisiones sin método y mediciones; distinguir rendimiento de impacto ambiental. Vincular a Green IT y reflexiones de Producto 7.

## 9. Documentación y entrega académica

Durante F00 crear los documentos de seguimiento faltantes. Durante las fases generar progresivamente especificaciones, diseño, calidad, operación, evidencias y borrador final; usar los archivos principales de `AGENTS.md`. No duplicar informes ni estados. Mantener referencias a fuentes, decisiones, requisitos, pruebas y commits.

### 9.1 Estructura obligatoria del documento técnico

Según las instrucciones finales, consolidar un único documento técnico coherente; no adjuntar los tres avances como informes independientes en sustitución del documento:

| Apartado | Contenido y mínimo |
|---|---|
| 1. Portada | Universidad Autónoma de Sinaloa, Facultad de Informática Culiacán, programa educativo, asignatura, sistema, integrantes, docente, grupo y fecha de entrega. Completar datos personales y fecha confirmada con el equipo en copia de entrega no pública. |
| 2. Índice | Apartados y páginas reales. |
| 3. Introducción | Problema, importancia, beneficios esperados y aplicación de conocimientos. |
| 4. Contextualización y descripción | Antecedentes, justificación, objetivos, usuarios, procesos, alcance, limitaciones y contexto organizacional. |
| 5. Ingeniería de requisitos | Al menos 2 actores, 2 técnicas, 3 preguntas por técnica, 10 RF, 5 RNF, 3 RN y diagrama de casos de uso. Instrumentos y evidencia disponible, distinguiendo supuestos. |
| 6. Gestión y planificación | Modelo y marco justificados, ≥6 actividades con estimación, cronograma, ≥5 historias, ≥2 iteraciones, roles, ≥3 riesgos con probabilidad/impacto/mitigación, coordinación y seguimiento real. |
| 7. Diseño y arquitectura | Estilo justificado, ≥4 componentes, principios y patrones/antipatrones, ≥7 elementos tecnológicos, datos, interfaces, accesibilidad, nube/móvil/distribución. Diagramas de casos de uso (una vez), contexto, arquitectura y datos. |
| 8. Prototipo funcional | Módulos, tecnologías, evidencia UI y flujos, validación, seguridad, persistencia, instalación/configuración/ejecución, código accesible y matriz de todos los RF con estado y evidencia. |
| 9. Calidad | ≥5 características ISO/IEC 25010, métricas y criterios, QA/QC, ≥5 pruebas funcionales y ≥2 no funcionales ejecutadas, defectos, evidencias y mejora de procesos CMMI/MoProSoft. |
| 10. Mantenimiento y DevOps | Cuatro tipos aplicados, control de versiones, CI/CD, flujo, historial y evidencia real de automatización/CI. |
| 11. Ética, aspectos profesionales y sostenibilidad | Ética, privacidad, IA responsable, perfiles, capacitación/certificaciones, eficiencia energética y Green IT. |
| 12. Conclusiones | Reflexión sobre objetivos, requisitos, calidad, dificultades, aprendizajes, límites y mejoras; no atribuir reflexiones personales no aportadas al equipo. |
| 13. Referencias | Fuentes consultadas y citas APA 7; verificar datos bibliográficos, no inventarlos. |
| 14. Anexos | Instrumentos, diagramas adicionales, capturas, pruebas, historial y documentación técnica referenciada sin duplicación. |

### 9.2 Rúbrica (10 puntos)

| Criterio | Máximo | Fases/evidencias principales |
|---|---:|---|
| Contextualización y descripción | 0.5 | F01, documento final |
| Ingeniería de requisitos | 1.5 | F01, trazabilidad, casos de uso |
| Gestión y planificación | 1.0 | F01, seguimiento de incrementos |
| Diseño y arquitectura | 1.5 | F02 y diseño final |
| Construcción del prototipo funcional | 2.0 | F03–F10B, código y demostración |
| Aseguramiento y evaluación de calidad | 1.5 | F04–F11, resultados reales |
| Mantenimiento y prácticas DevOps | 0.5 | F03–F11, CI e historial |
| Ética, aspectos profesionales y sostenibilidad | 0.5 | F11–F12, análisis aplicado |
| Introducción y conclusiones | 0.5 | F12 |
| Estructura, redacción y presentación | 0.5 | F12, APA 7 y formato |
| **Total** | **10.0** | |

Niveles de la rúbrica: logrado (100%), parcial (70%), no logrado (30%) del valor de cada criterio; calificación aprobatoria 7/10. La evaluación es del docente. Codex debe realizar una lista de comprobación con evidencia y brechas, no autoconcederse una calificación oficial.

### 9.3 Artefactos y formato

- `ProyectoIntegrador_NombreEquipo.pdf`: documento técnico completo con evaluación de calidad y anexos. Arial 12, interlineado 1.5, márgenes 2.5 cm, alineación justificada, extensión libre según apartados, citas y referencias APA 7. Nombre de equipo y datos de portada se completan con datos confirmados; no inventar información ni publicar datos personales.
- `Prototipo_NombreEquipo.zip`: código fuente, archivos requeridos, estructura de almacenamiento/migraciones e instrucciones para ejecutar; enlace al repositorio accesible con permisos cuando corresponda. Excluir dependencias reinstalables, secretos, datos personales y temporales. Probar instalación desde una copia limpia.
- La evaluación de calidad se integra en el PDF y anexos, no requiere duplicar archivos. Las capturas complementan, no reemplazan, el prototipo ejecutable.
- Medio de entrega: actividad institucional. Codex prepara los artefactos o su fuente reproducible si no dispone de herramientas; no accede a la plataforma ni declara entrega realizada sin autorización y evidencia. El equipo revisa, completa los datos privados y entrega.

## 10. Criterios de cierre

El objetivo interno es implementar RF-01…10 y verificar las tres reglas de negocio y RNF disponibles, aunque la actividad académica solo exige un prototipo funcional con procesos prioritarios. Si algo queda parcial, bloqueado o no evaluado, conservarlo en la matriz y explicar su impacto. No reducir el objetivo sin justificación ni representar un requisito pendiente como satisfecho.

- [ ] Nuevo repositorio inicializado y aplicación instalable, compilable y ejecutable con instrucciones reproducibles y datos ficticios.
- [ ] Tres perfiles, inventario, solicitud, autorización/rechazo, reserva, entrega, ampliación, devolución, mantenimiento y reportes funcionando según permisos y reglas documentados.
- [ ] Reglas de negocio y controles de seguridad verificados mediante pruebas positivas, negativas y de concurrencia pertinentes; sin defectos críticos conocidos abiertos.
- [ ] Suite de regresión y pruebas académicas mínimas ejecutadas; comandos, resultados, defectos y evidencias registrados con sus limitaciones.
- [ ] Rendimiento, persistencia y recuperación evaluados con protocolos; disponibilidad/usabilidad y cualquier meta no comprobada indicadas explícitamente.
- [ ] Documentación actualizada, trazabilidad completa y diagramas coherentes con la implementación.
- [ ] Planificación real, historial Git, CI y estrategia de mantenimiento/operación documentados; publicación solo si autorizada.
- [ ] Revisión de los 14 apartados y diez criterios de rúbrica, referencias y evidencias; PDF/ZIP preparados o bloqueo específico registrado.
- [ ] Limitaciones, tareas reservadas al equipo y siguiente acción explícitas; revisión humana final pendiente hasta que ocurra.

Distinguir **cierre técnico**, **cumplimiento académico documentado** y **aprobación/entrega humana**. Los dos primeros solo se declaran según evidencia disponible. Si no es viable continuar por permisos, recursos o falta de datos externos, dejar el estado real y los próximos pasos en `ESTADO.md`; no fingir finalización completa.
