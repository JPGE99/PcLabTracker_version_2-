# Especificación y backlog

El laboratorio necesita saber qué dispositivo puede salir, quién lo recibió y cuándo debe volver. El alcance termina en el registro digital. Proceso hipotético y objetivos en [plan §1](PLAN_MAESTRO.md), instrumentos de tres preguntas por técnica en §3.5, sin aplicación. [Casos de uso](DISENO.md) y [matriz](TRAZABILIDAD.md).

## Historias y casos de aceptación

Cada fila es un caso de uso con el actor autenticado indicado. Los fallos conservan el estado anterior. Solo el operador local crea la primera cuenta. El resto de permisos se deniega por defecto.

| HU | Como actor quiero realizar una acción para obtener un beneficio | Precondición, flujo y variante |
|---|---|---|
| HU-01 | Como administrador quiero registrar equipos para controlar existencias. | Alta con todos los campos y estado disponible. Repetir código normalizado produce conflicto. |
| HU-02 | Como usuario quiero filtrar para localizar equipos. | Combinar tipo, ubicación y disponibilidad. Solo personal puede filtrar por inventario y ver series y bajas. |
| HU-03 | Como administrador quiero asignar perfiles para delimitar acceso. | Crear cuenta con rol válido y comprobar login. Rechazar duplicado y alta por terceros. M01 añade separación por perfil y bajas reversibles. |
| HU-04 | Como solicitante quiero pedir un equipo para una actividad académica. | Elegir disponible, motivo y fecha válida. Ver solo lo propio y cancelar pendiente. Dos peticiones simultáneas producen un éxito. |
| HU-05 | Como administrador quiero decidir solicitudes para ordenar el uso. | Pendiente pasa a aprobada o rechazada con responsable y fecha. Aprobada reserva hasta entrega o cancelación administrativa. |
| HU-06 | Como administrador quiero documentar la entrega para identificar al responsable. | Aprobada y equipo operativo generan un folio único ligado al solicitante. Una repetición falla. |
| HU-07 | Como administrador quiero recibir el equipo para liberar o reparar. | Préstamo activo más condición física cierran una vez. Daño abre mantenimiento en la misma operación. |
| HU-08 | Como técnico quiero registrar incidencias e intervenciones para recuperar equipos. | Abrir en equipo libre, documentar trabajo y resultado. Solo cierre satisfactorio lo libera. |
| HU-09 | Como administrador quiero corregir fichas para mantener exactitud. | Editar descripción y conservar clave. Rechazar mutación de inventario y mostrar marca temporal. |
| HU-10 | Como administrador quiero contrastar estados para planear disponibilidad. | Contrastar totales, préstamos activos, vencidos e historial con límites inclusivos. Rechazar periodo invertido. |
| HU-11 | Como administrador quiero ampliar el plazo para atender una necesidad. | Sumar una vez de 1 a 7 días al límite original aun vencido. Rechazar 0, 8, fracciones y segunda ampliación. |
| HU-12 | Como solicitante quiero una fecha estimada para planear una petición. | Sin opciones solicitables mostrar mínimo futuro del conjunto filtrado o ausencia explícita. Actualizar al ampliar y devolver. |

## Estados y efectos

Solicitud pendiente → aprobada → entregada, pendiente → rechazada, pendiente o aprobada → cancelada. Terminales sin reapertura. Desde pendiente se impide otra petición. Solo la aprobada es reserva. Solicitante cancela pendiente propia, administración ambas abiertas. Préstamo activo → devuelto. Vencido significa activo con límite anterior a hoy. Una ampliación no crea otro préstamo.

Equipo disponible → prestado al entregar → disponible o mantenimiento al recibir. Disponible → mantenimiento por incidencia, mantenimiento → disponible al resolver. Administración puede retirar disponible o en mantenimiento sin préstamo, cerrando intervención por baja. Baja → disponible por reactivación administrativa. Retiro e ingreso administrativo a taller cancelan solicitudes abiertas de forma trazable. Soporte no cancela ni interviene equipos ocupados o solicitados. No se borra historial.

## Gestión

Scrum organiza inspección y adaptación por entregas comprobables. Product Owner prioriza y Scrum Master facilita, ambos desarrollan según el esquema académico. La automatización documenta controles técnicos. No hay registro de ceremonias ni esfuerzo humano. Tablero real en ESTADO e informes por commit. Terminado implica pruebas, revisión y registro de límites. Desviaciones se registran frente al plan, no se equiparan commits con jornadas.

| Periodo propuesto | Días hábiles | Trabajo, estimación en días de actividad y antecedentes |
|---|---|---|
| 1 | 1–2 | F00–01 A-01 (2) |
| 1 | 3–5 | F02 A-02 y A-03 (3 cada una en paralelo tras A-01) |
| 1 | 6–10 | F03–05 A-04 y preparación A-05 (5 cada una tras diseño) |
| 2 | 11–14 | F06–10B A-06 y A-07 (4 cada una tras A-04/05, integración de entregas antes de devoluciones) |
| 2 | 15–18 | F11 A-08 (4 tras ambos flujos) |
| 2 | 19–20 | F12 A-09 (2 tras A-08) |

Referencia de 32 días de actividad. RF-02 se incorpora en A-04 y RF-10 en A-07. En ejecución secuencial la solicitud se completa al iniciar el segundo periodo. Riesgos R-01…06 de [§5.2](PLAN_MAESTRO.md). Product Owner debe validar supuestos y fuentes (R-01/06), Developers controlar concurrencia y recuperación (R-02/04), Scrum Master dar seguimiento a continuidad y herramientas (R-03/05). R-05 ahora medio/alto por DNS restringido y CI externa, R-06 alto/alto por falta de originales. Se mantienen los otros niveles.

## Extensión M01 de RF-04

El administrador consulta por separado Personal (administración y soporte) y Solicitantes. Puede cancelar la confirmación o dar de baja y reactivar cualquier cuenta distinta de la propia. Las cuentas de baja permanecen en su lista con una etiqueta y sin acceso. Cualquier sesión anterior deja de autorizar operaciones, incluso tras la reactivación. Se conserva el historial y se pueden recibir equipos ya prestados. Durante la baja se rechazan nuevas autorizaciones y entregas para ese solicitante. Las solicitudes previas se pueden cancelar desde Solicitudes para liberar el equipo.
