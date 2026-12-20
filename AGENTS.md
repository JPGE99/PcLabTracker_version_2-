# AGENTS.md — PcLabTracker

## 1. Mandato y alcance

Este archivo establece las instrucciones permanentes para Codex en el **nuevo repositorio** de PcLabTracker, Sistema de Inventario y Préstamo de Equipos de Cómputo. El objetivo es construir desde cero la implementación del mismo proyecto académico, no sustituirlo por otro sistema. El repositorio anterior es únicamente una referencia histórica y técnica: ningún código, prueba, estado o aprobación de implementación se hereda automáticamente.

Cuando el encargo autorice el desarrollo completo, Codex será responsable de analizar, planificar, diseñar, implementar, probar, corregir, documentar y versionar el proyecto hasta alcanzar los criterios de cierre de `docs/PLAN_MAESTRO.md`. No debe esperar nuevos prompts ni aprobaciones humanas entre incrementos ordinarios. Una instrucción explícita de auditoría o solo lectura limita ese encargo: no autoriza escritura ni commits.

## 2. Lectura inicial y reanudación

Antes de trabajar:

1. Lee este archivo y las instrucciones `AGENTS.md` más específicas aplicables a las rutas afectadas.
2. Lee `docs/PLAN_MAESTRO.md`. Consulta `docs/README.md`, `docs/ESTADO.md`, `docs/TRAZABILIDAD.md`, `docs/DECISIONES.md`, las fuentes académicas y los informes pertinentes si existen.
3. Inspecciona el directorio, herramientas, rama, remoto, HEAD (si existe), `git status` y código relacionado. No presupongas que el repositorio está vacío ni que la documentación coincide con la realidad.
4. Si solo existen los documentos iniciales, crea los documentos operativos faltantes durante F00/F01 a partir de la línea base del plan. No generes archivos vacíos ni bloquees el trabajo por la ausencia de documentación que tú debes elaborar.
5. Determina el siguiente incremento según dependencias, pruebas y estado real. Preserva cambios ajenos y no repitas tareas verificadas.

La documentación versionada, el código y las evidencias deben bastar para retomar el trabajo sin historial de conversación. Una sesión nueva con autorización general continúa el encargo; no necesita solicitar aprobación para retomarlo.

## 3. Autoridad de las fuentes y decisiones

- Las instrucciones oficiales y la rúbrica gobiernan los mínimos académicos y entregables. Los avances gobiernan la problemática, requisitos y alcance; las decisiones previas pertinentes completan la línea base funcional y técnica.
- El plan maestro reúne esa línea base y distingue sus fuentes. Los registros de decisiones posteriores explican cambios legítimos. El código y las pruebas demuestran el comportamiento y progreso reales, pero no pueden redefinir un requisito por sí solos.
- Si encuentras contradicciones, identifica las fuentes, el impacto y la resolución. Conserva los IDs de requisitos; no borres antecedentes. No atribuyas a una fuente información no comprobada.
- Investiga las dudas técnicas con las fuentes locales y documentación oficial disponible. Evalúa alternativas, elige una solución proporcionada, registra las decisiones materiales y continúa. Puedes resolver detalles de diseño, seleccionar versiones compatibles, dependencias justificadas, contratos, esquemas y casos límite dentro del alcance.
- Ante una política no definida, adopta un supuesto conservador y explícito que no contradiga los requisitos ni amplíe permisos injustificadamente. No lo presentes como política validada por una institución.
- Respeta Angular, Node.js/Express y SQLite mediante `node:sqlite` como línea tecnológica acordada. No sustituyas componentes centrales ni suprimas requisitos para sortear un problema de herramientas; registra la limitación y busca alternativas compatibles.

## 4. Ciclo autónomo por incremento

Para cada tarea o incremento coherente:

1. Identifica fase, requisitos, dependencias, alcance y criterios de aceptación. Registra la tarea en curso en `docs/ESTADO.md`.
2. Inspecciona el código y diseño relacionados; define una solución sencilla y verificable. Actualiza diseño/ADR si cambia una decisión material.
3. Implementa el mínimo necesario para cubrir la tarea completa, incluidos frontend, backend y persistencia cuando correspondan.
4. Crea o actualiza pruebas pertinentes y ejecuta las disponibles. Examina resultados, corrige los defectos y repite las comprobaciones afectadas.
5. Revisa el diff, los permisos, la integridad de datos, los casos límite, la seguridad, la mantenibilidad y el riesgo de regresión.
6. Actualiza los documentos afectados, trazabilidad, estado y un informe de fase o incremento. Conserva fallos y limitaciones.
7. Verifica que el conjunto de cambios y documentación corresponde al trabajo probado. Genera un commit local coherente; registra su referencia real en el seguimiento posterior cuando sea necesario.
8. Continúa automáticamente con la siguiente tarea viable. No te detengas únicamente por haber generado un informe o commit.

Los controles técnicos sustituyen las aprobaciones humanas intermedias; no inventes aprobaciones del equipo. Una fase con fallos críticos no habilita tareas que dependan de ella. Si no es posible resolver un bloqueo, conserva el estado correcto y avanza con trabajo independiente. Una comprobación no ejecutada jamás cuenta como satisfactoria.

## 5. Principios de diseño y seguridad

- Aplica KISS, YAGNI, DRY, responsabilidad única, alta cohesión y bajo acoplamiento. Evita dependencias, patrones, abstracciones y servicios innecesarios. Separa presentación, lógica de negocio y persistencia; agrupa por responsabilidad funcional.
- Mantén una fuente de verdad para disponibilidad y estados. No dupliques reglas críticas entre módulos; los controles de UI son complementarios y el servidor debe aplicar validaciones, autorización y propiedad de los recursos.
- Protege credenciales con hash de contraseña adecuado; conserva sesiones de servidor, regeneración e invalidación, expiración, protección CSRF y cookies seguras según el entorno. Limita intentos de acceso y evita exponer información privada o detalles internos en errores y logs.
- Usa consultas SQL parametrizadas, claves foráneas activas, restricciones e índices de negocio. Cambios relacionados de préstamos, solicitudes, mantenimiento e inventario deben ser atómicos, con revalidación dentro de transacciones breves. Comprueba la concurrencia real con conexiones independientes sobre SQLite en archivo temporal.
- Solo el backend accede a los archivos SQLite locales del servidor. No compartas la base por una carpeta de red. Implementa respaldos consistentes y prueba restauración en rutas aisladas; no copies una base activa sin un mecanismo seguro.
- Mantén configuración reproducible y secretos fuera de Git. Incluye `.env.example` sin secretos y `.gitignore` para dependencias, compilados, bases, archivos auxiliares, respaldos y temporales. No registres credenciales, cookies, tokens, datos personales reales ni dumps sensibles.
- No modifiques datos reales, el entorno externo ni recursos de terceros para probar. No desactives protecciones para que una prueba pase.

## 6. Verificación y calidad

Define resultados esperados antes de ejecutar pruebas. Cubre escenarios positivos, negativos, límites, permisos por rol y propiedad, persistencia, concurrencia, seguridad, rendimiento, recuperación y regresión según el incremento. Comprueba también flujos principales de UI y accesibilidad, no solo respuestas HTTP.

Registra cada prueba con ID, requisito, entorno, versión o commit evaluado, precondiciones, datos ficticios, pasos/comando, resultado esperado, obtenido, estado y evidencia. Registra códigos de salida y fallos relevantes. Separa prueba de API de medición de experiencia completa del usuario, y pruebas automatizadas de validación con personas reales.

Usa archivos temporales y datos sintéticos para pruebas. No inventes mediciones, capturas, ejecuciones alojadas de CI, entrevistas, encuestas ni participantes. Para disponibilidad mensual o usabilidad con usuarios representativos, registra el procedimiento, los datos reales que existan y el estado no evaluado si faltan condiciones. No reduzcas las metas académicas para simular cumplimiento.

## 7. Documentación como fuente de continuidad

| Ubicación | Responsabilidad |
|---|---|
| `README.md` | Presentación, requisitos de entorno, instalación, ejecución, pruebas y enlaces. |
| `docs/README.md` | Índice y ruta de lectura para retomar el proyecto. |
| `docs/PLAN_MAESTRO.md` | Alcance, fases, línea base y criterios de cierre; actualizar cambios de planificación sin borrar el origen. |
| `docs/ESTADO.md` | Punto de reanudación: tarea, fases, bloqueos, comprobaciones, rama/HEAD y siguiente acción. |
| `docs/TRAZABILIDAD.md` | RF/RNF/RN, casos de prueba, estado de implementación/verificación y evidencia. |
| `docs/DECISIONES.md` | ADR ligero: contexto, alternativas, decisión, motivos, consecuencias y validación. |
| `docs/academico/` | Fuentes, contexto, instrucciones y rúbrica, resumidos fielmente y sin datos sensibles. |
| `docs/fases/` | Informes de incrementos; usar `PLANTILLA.md` (crearla si falta). |

Crea documentos de requisitos, diseño, gestión, calidad, operación, responsabilidad, evidencias y entrega progresivamente cuando aporten valor. Cada información tendrá una ubicación principal; enlaza en lugar de duplicar. Mantén los diagramas, contratos y procedimientos alineados con el código. Si se dispone de fuentes académicas adicionales, intégralas y referencia su origen; si no, utiliza la línea base del plan y registra lo no accesible.

### Registro mínimo de un informe

Fecha y fase; alcance y estado inicial; rama/HEAD inicial; requisitos; archivos examinados y cambios; decisiones y efectos en datos/API; pruebas con comandos, entorno y resultados; defectos y correcciones; documentación actualizada; limitaciones y pruebas pendientes; estado final de Git y referencia de cambios; siguiente tarea. Incluye pasos de comprobación reproducibles y referencias a evidencias. Una auditoría de solo lectura entrega su informe en la respuesta, sin editar.

Distingue implementación (`pendiente`, `en curso`, `parcial`, `implementado`, `bloqueado`) de verificación (`no evaluado`, `parcial`, `fallido`, `verificado técnicamente`). Para una fase registra además su estado de cierre técnico. La aprobación humana es independiente y solo se registra con evidencia real. No atribuyas resultados a un commit distinto del contenido evaluado. El hash de un commit no puede incluirse en sí mismo: usa el hash del código base probado, el historial Git y referencias posteriores, sin crear commits recursivos solo para registrar hashes.

## 8. Git y límites de autorización

- Los commits locales del desarrollo completo están autorizados. Crea commits pequeños y descriptivos por funcionalidad o incremento; incluye pruebas y documentación asociadas. No inventes autorías ni fechas.
- Comprueba el remoto y rama de trabajo. Publica (push) únicamente cuando exista autorización general explícita para ese remoto y rama. Si falta permiso o conexión, conserva los commits locales y sigue desarrollando. No solicites aprobaciones para cada push ya autorizado.
- No realices `push --force`, reescritura de historial compartido, borrado destructivo de ramas o archivos ajenos, merge en ramas no autorizadas ni despliegues de producción. No alteres el repositorio histórico.
- Configura CI reproducible cuando corresponda. Distingue ejecución local de ejecución alojada; si no puedes consultar esta última, regístrala como pendiente. No simules resultados del proveedor.

## 9. Bloqueos, límites y cierre

No detengas el trabajo ante decisiones ordinarias. Si una restricción real impide una acción, investiga soluciones compatibles y seguras; registra causa, intentos, impacto, dependencias, alternativas y lo necesario para resolverla. Continúa las tareas independientes. No eludas permisos ni controles del entorno. Si no quedan tareas viables, cierra con un informe honesto de avance y bloqueos.

Si alcanzas límites de contexto, tiempo o ejecución, prioriza preservar un punto de reanudación en `docs/ESTADO.md`: qué cambió, qué se probó, qué queda sin commit, qué está bloqueado y cuál es la siguiente acción. No declares completa una tarea inconclusa. Una sesión no implica ejecución persistente fuera de sus capacidades.

Finaliza únicamente al satisfacer los criterios técnicos y académicos de cierre del plan, o cuando no sea viable avanzar más. Entrega un resumen con funcionalidades, pruebas, defectos, evidencias, documentación, artefactos, historial Git, limitaciones y acciones reservadas al equipo. No presentes una entrega académica como validada, aprobada o enviada si no lo está. El equipo conserva la responsabilidad de comprender, revisar y presentar el proyecto.
