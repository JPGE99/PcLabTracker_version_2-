# Entrega de revisión

El prototipo y documento público usan NombreEquipo como marcador exigido por la convención. El equipo debe confirmar nombre, programa, asignatura, integrantes, docente, grupo y fecha y completar la portada en copia privada. No se han transmitido artefactos. El original de la actividad y las fuentes académicas completas no estaban en el clon. La ruta histórica docs/academico/README.md devolvió 404. Cotejar las referencias antes de entregar.

## Reproducción

Partir del commit de entrega en un clon limpio. Python 3.12 con las versiones de tools/requirements.txt y las fuentes Arial de Windows. En otra instalación definir ARIAL_DIR con arial.ttf, arialbd.ttf, ariali.ttf y arialbi.ttf con licencia. La generación lee capturas y conserva los valores de la ejecución de referencia de F11B. Repetir mediciones en otra copia si se desea preservar esa evidencia.

```sh
python -m pip install -r tools/requirements.txt
python tools/informe.py
git archive --format=zip --output=output/Prototipo_NombreEquipo.zip HEAD
python tools/verificar.py
```

El PDF se escribe en output/pdf/ProyectoIntegrador_NombreEquipo.pdf. Para completar la copia privada crear antes de generarla un objeto JSON en output/portada.json con cadenas en las claves Programa educativo, Asignatura, Integrantes, Docente, Grupo y Fecha de entrega. La carpeta output está excluida de Git. Sustituir NombreEquipo en los nombres de ambos archivos después de verificar. El ZIP se limita al contenido del commit, incluidas migraciones, lockfile, documentación y evidencias ficticias. Comprobarlo en carpeta nueva con las instrucciones del README.

## Revisión de los diez criterios

| Criterio | Apartados, páginas y evidencia | Brecha o control humano |
|---|---|---|
| Contexto | 4, p. 4, problema, alcance y tres actores | Confirmar necesidades del laboratorio |
| Requisitos | 5, pp. 5–7, dos técnicas con tres preguntas, 10 RF, 5 RNF, 3 RN, figura 1 | Instrumentos sin aplicar |
| Gestión | 6, pp. 8–9, nueve actividades, dos periodos, seis historias resumidas, seis riesgos y roles | Sin reuniones ni esfuerzo humano acreditado |
| Diseño | 7, pp. 10–12, cinco componentes, tecnologías, figuras 2–4, datos y decisiones | Revisar política de despliegue antes de adoptar |
| Prototipo | 8, pp. 13–15, matriz RF, instalación, seguridad, recorrido y código en ZIP | El nuevo historial permanece local |
| Calidad | 9, pp. 16–18, seis características, ejecución, defectos y métricas | RNF-03/04 y periodicidad sostenida de RNF-05 pendientes |
| Mantenimiento y DevOps | 10, p. 19, cuatro tipos, copias, CI local y workflow | Ejecución alojada pendiente |
| Ética y sostenibilidad | 11, p. 20, responsabilidad, IA, formación, recursos y Green IT | Sin medición energética ni certificaciones atribuidas |
| Introducción y conclusiones | 3 y 12, pp. 3 y 21 | Añadir reflexión del equipo cuando corresponda |
| Presentación | 1, 2, 13 y 14, pp. 1–2 y 22–26, índice, referencias y anexos | Portada privada y contraste de fuentes originales pendientes |

Documento único A4, texto en Arial 12 con interlineado 18 puntos, márgenes del cuerpo de 2,5 cm y prosa justificada. Títulos, figuras, cabeceras y referencias tienen tratamiento diferenciado. Las referencias se prepararon con criterios APA 7 según información disponible. Sin calificación propia. Los informes y ESTADO identifican el cierre local y límites.
