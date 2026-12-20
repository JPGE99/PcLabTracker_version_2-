# Decisiones técnicas

## ADR-01 · F00 · 19 diciembre 2026

Se conserva el stack de la línea base frente a reabrir MySQL. El laboratorio necesita un solo servidor y la API integrada reduce tareas de administración. Implica escritor único y respaldo con node:sqlite. Se comprobarán contención y recuperación en archivos independientes. No se heredan pruebas ni aprobaciones. Se trabaja en main local con commits por incremento.
