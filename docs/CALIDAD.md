# Plan y registro de calidad

Entorno y atribución en [plantilla](fases/PLANTILLA.md). Casos y resultados de cada incremento en sus informes y tests homónimos. Aceptación interna de funcionalidad, seguridad e integridad exige que pasen todos los casos críticos definidos, incluidos rechazos de rol y propiedad y carreras sin duplicados. La mantenibilidad se inspecciona con pruebas, diff e informe por incremento crítico. Se usa ISO/IEC 25010 como referencia de características según §7 del plan. QA comprende criterios previos, revisión de contratos y CI. QC comprende pruebas, inspección y reprueba de defectos. Trazabilidad, gestión de configuración, medición y corrección se inspiran en CMMI y MoProSoft, sin certificación.

## Protocolos definidos antes de medir

- B05. Con archivo real temporal, cuatro usuarios sintéticos y equipo prestado, producir snapshot, añadir otro equipo, recuperar en carpeta nueva y comprobar sesión nueva, inventario original, préstamo e integridad. Cronometrar restauración hasta lectura por HTTP con límite 4 h. Verificar rechazo de sobreescritura y copia ajena, dos disparos rápidos de prueba y periodo configurado ≤24 h. B06 retiene escritor externo y espera 503 sin cambios.
- UI11. Chrome sin interfaz en loopback, datos ficticios. Recorrer alta, catálogo, solicitud, decisión, entrega, ampliación, recepción, taller, informes, cierre y recarga. Comprobar teclado y desborde móvil. Analizar WCAG A y AA con axe, corregir hallazgos reproducibles. No equivale a evaluación con personas.
- P02. Archivo temporal y 2,000 equipos, 20 cuentas distintas con sesiones iniciadas antes de medir. Cinco rondas sincronizadas de 20 consultas tras calentar, alternando filtros con resultados distintos, 100 muestras por canal. API desde fetch hasta JSON y UI desde activación de filtro hasta resultado nuevo en DOM y dos cuadros de animación. Percentil 95 por rango más próximo, contabilizar errores como incumplimientos y registrar duración, entorno y procesos medidos. Meta visible ≥95 de 100 en ≤3 s. Sin extrapolar a otra red.
- P03. Acordar calendario y zona con responsable. Monitor externo cada minuto durante un mes institucional, registrar inicio, fin, causa y evidencia de exclusiones comunicadas. Disponibilidad = 100 × (minutos previstos netos − caída en ventana) / minutos previstos netos. Investigar lagunas sin contar como éxito. Meta ≥99%. Sin ventana, no evaluado.
- P04. Con autorización y consentimiento institucional, muestra propuesta de diez solicitantes representativos, instrucción idéntica breve, consultar disponibilidad y enviar una solicitud de práctica sin ayuda. Registrar código anónimo, duración, ayuda y éxito. Al menos ocho de diez en ≤5 min. Sin participantes, no evaluado.

## Resultados F11B

Windows 11 Pro, Ryzen 5 5600, 16 GiB, Node 26.13.0, SQLite 3.54.0, Chrome 159.0.8154.108 sin interfaz. Código identificado por el commit que añade test/ui.js. Pasos reproducibles en README. Archivos de prueba temporales, bucle local sin tráfico externo de aplicación.

| ID | Comando y precondiciones | Resultado observado frente al protocolo |
|---|---|---|
| Regresión H03 a R10, A02 y B05/B06 | npm run check con dependencias instaladas | 14/14, salida 0, incluidas todas las denegaciones esperadas, persistencia y dos carreras. A02 verifica cuerpo malformado y grande, tipo, origen, entradas anómalas, cabeceras y DB inaccesible. B05 79,03 ms en esta repetición, B06 627 ms |
| UI11 | npm run ui tras compilar, un equipo, tres usuarios de prueba | Salida 0. Tab y Enter en acceso, alta por UI, solicitud a 390 px, recarga, tres perfiles y ciclo hasta reportes, siete análisis sin infracciones detectadas ni desborde. Ver [registro](evidencias/ui.json) y PNG. Sin garantía global WCAG |
| P02 | npm run load con Chrome y backend temporal en el mismo equipo | Salida 0. API 100/100 en meta, p95 159,5 ms en 871 ms totales. UI 100/100 en meta, p95 269,9 ms en 1430 ms totales. Cero errores en ambos. [Muestras](evidencias/carga.json) |
| P03, P04 | Faltan entorno institucional y participantes | No evaluados. Tampoco se observó periodicidad de copias durante un día completo |

P02 utiliza vista calentada y filtros alternos de ubicación con 1.000 coincidencias, primera página de 24. La preparación de cuentas y el login se excluyen. Registro del proceso Node que comparte servidor y controlador de prueba durante ambos canales, 984.000 µs CPU de usuario y 344.000 µs de sistema, RSS final 136.409.088 bytes, p95 del retraso del bucle 178,52 ms. Existe bloqueo síncrono medible, especialmente con escritor externo B06. Evitar alargar transacciones y repetir antes de ampliar el volumen. Datos de entorno sintético, sin medición energética ni de disponibilidad mensual.

## Registro de defectos y repruebas

- F06, grave, alta 404 por pérdida de montaje de inventario al integrar solicitudes. Corregido y cubierto por I01/S05 y regresiones posteriores.
- F11B, medio, crear usuario abandonaba Cuentas y se perdía el aviso. Reproducido por UI11, salida 1. Restaurada navegación y aviso comprobado en alta de dos perfiles. Dos fallos de localizador de prueba (selector Perfil y Tipo duplicado entre formulario y filtro, salida 1) se corrigieron usando rol y formulario exactos.
- P02, instrumentación. Las ejecuciones exploratorias obtuvieron p95 visible 321,8 y 284 ms. Una coincidencia en la primera tarjeta podía preceder al filtro inicial. Se exigió además el total filtrado antes de cronometrar el final. Solo la repetición con ambos controles respalda el resultado de la tabla. Corrección preventiva del dato inicial para evitar depender de la resolución del reloj en I02.
- Revisión preventiva de acceso concurrente en F11A, véase informe. No se han identificado fallos críticos abiertos en la suite. Esto no sustituye una revisión independiente.
