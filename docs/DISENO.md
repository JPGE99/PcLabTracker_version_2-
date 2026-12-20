# Diseño técnico

## Casos de uso

```mermaid
flowchart LR
 A[Administración] --> U([Altas de usuarios])
 A --> I([Alta, edición, baja y reactivación])
 A --> P([Decidir, entregar, ampliar y recibir])
 A --> R([Consultar reportes])
 T[Soporte] --> M([Incidencia e intervención])
 A --> M
 S[Solicitante] --> Q([Solicitar y consultar lo propio])
 S --> C([Cancelar según estado])
 A --> C
 A & T & S --> V([Autenticarse y filtrar catálogo por perfil])
```

## Contexto

```mermaid
flowchart LR
 A[Encargado] <-->|Autorizaciones y reportes| PLT[PcLabTracker]
 S[Docente o estudiante] <-->|Peticiones y plazos propios| PLT
 T[Soporte] <-->|Condición y registro de trabajo| PLT
 O[Operador local] -->|Provisión y recuperación| PLT
 PLT -->|Copia consistente| B[Directorio protegido]
```

## Arquitectura

```mermaid
flowchart TB
 UI[Angular y TypeScript] -->|JSON mismo origen| API[Express y Node.js]
 API --> C1[C-01 Acceso]
 C1 --> C2[C-02 Equipos]
 C1 --> C3[C-03 Circulación]
 C1 --> C4[C-04 Taller]
 C1 --> C5[C-05 Informes]
 C1 --> S[(SQLite sesiones)]
 C1 & C2 & C3 & C4 & C5 --> D[SQL con parámetros y transacciones]
 D --> B[(SQLite negocio)]
```

Un servidor local y navegador adaptable evitan sincronización de nodos y funcionan desconectados de Internet. Monolito de tres capas con funciones de persistencia explícita, composición de módulos Express y vista SQL reutilizable. Evitar duplicar disponibilidad, controlador global con todas las reglas y eventos como sustitutos de integridad. En móvil se reorganizan tarjetas y formularios, con etiquetas y foco visible. En nube futura se exigirían conectividad, volumen persistente, TLS, control de jurisdicción y medición de latencia. Antes de replicar escritores se revisaría el motor.

## Relaciones y diccionario

```mermaid
erDiagram
 users ||--o{ requests : solicita
 equipment ||--o{ requests : recibe
 requests ||--o| loans : genera
 equipment ||--o{ loans : identifica
 equipment ||--o{ maintenance : requiere
 users ||--o{ events : ejecuta
 equipment ||--o{ events : registra
 users ||--o{ account_changes : afecta
 users ||--o{ account_changes : administra
 users ||..o{ sessions : autentica
```

- users. Clave numérica, nombre de acceso único, hash bcrypt, rol admin, tecnico o solicitante. active indica acceso habilitado y version permite revocación. sessions en fichero independiente con digest del identificador, usuario lógico, versión, CSRF y tiempos en ms.
- account_changes. Clave numérica, cuenta afectada (target), administrador (actor), estado resultante (active) e instante (at). Ver [migración 003](../server/migrations/003.sql).
- equipment. UUID opaco, inventario único, tipo, marca, modelo, serie, ubicación, estado base operativo o baja y modificación. El estado visible incorpora mantenimiento y préstamo derivados.
- requests. Clave, equipo, usuario, motivo, fecha civil prevista, estado y alta. Actores y fechas de las decisiones en events.
- loans. Folio entero, solicitud única y equipo concordante, entrega, límite inicial, días extra, retorno y condición. Límite vigente calculado. Sin retorno significa activo.
- maintenance. Clave, equipo, descripción, inicio, resultado y cierre opcional. Historial de trabajo en events.
- events. Secuencia, equipo, actor, acción, referencia, nota e instante con desplazamiento. Claves foráneas sin cascada destructiva. Ver migraciones para tipos y restricciones físicas.

## Contrato implementado

Prefijo /api/v1. GET sin cuerpo. POST y PUT JSON, origen exacto, cookie y cabecera X-CSRF-Token salvo login con origen y JSON. Enviar {} para acciones sin campos. Contenido no JSON devuelve 415 y cuerpo mayor de 16 KiB devuelve 413. Respuesta objeto o lista, éxito 2xx. Errores con error legible, 400 entrada, 401 sesión, 403 acceso, 404 ausencia, 409 conflicto, 429 límite y 503 contención. Fechas civiles AAAA-MM-DD y eventos ISO con offset.

| Ruta | Entrada y salida |
|---|---|
| GET /health, /session | Salud pública o sesión propia con token |
| POST /login, /logout | username y password devuelven sesión, salida la invalida |
| GET y POST /users | Administración lista id, username, role y active booleano o crea con username, password y role |
| POST /users/:id/deactivate y /users/:id/reactivate | Solo administración, cuerpo {}, devuelve ok. 404 si la cuenta no existe y 409 para operación propia o estado repetido. Una sesión revocada recibe 401 |
| GET y POST /equipment, PUT /equipment/:id | Filtros type, location, code, available y page devuelven catálogo. Administración registra code, type, brand, model, serial, location o reemplaza datos editables |
| GET y POST /requests | Lista autorizada o alta con equipment, reason, expected |
| POST /requests/:id/:action | approve, reject, cancel o deliver con days |
| GET /loans, POST /loans/:id/:action | Seguimiento, extend con days o return con condition y damaged |
| GET /maintenance, POST /equipment/:id/:action | Taller, acciones service, work, resolve, retire o activate con note |
| GET /reports | from y to civiles, resumen y movimientos |

## Interacción, amenazas y pruebas

Inicio de sesión → inventario filtrable → acciones según perfil → seguimiento, taller o reportes. Formularios muestran restricciones, errores y confirmación. Revalidar todo en servidor. Contra fijación y robo, cookie opaca HttpOnly SameSite Strict, Secure bajo TLS, rotación al entrar, revocación, 30 min inactiva y 8 h absolutas. Contra suplantación validar origen y CSRF, contra enumeración mensajes genéricos y límite por IP. Sin credenciales en navegador persistente ni logs. Confiar solo en proxy local controlado para HTTPS. Cifrado de disco y ACL a cargo del operador. Probar cuerpos y roles inválidos, propiedad, repetición, expiración y rollback.

Cada escritura de negocio comienza con BEGIN IMMEDIATE y relectura. Espera limitada y rollback ante error. Índices únicos parciales refuerzan exclusión. Probar conexiones independientes a un archivo, bloqueo, ciclo HTTP, recarga y navegador real. Medir latencia visible separada de API y ensayar restauración sin sesiones en directorio nuevo.

## Esquemas de detalle

El contrato ejecutable se encuentra en server y test. Las claves numéricas se serializan como números. Las altas de cuenta, equipo, solicitud y entrega devuelven 201, el resto de éxitos 200. Solo login y health son públicos. Respuestas de lectura sin caché. PUT de equipo excluye code, incluso con igual valor. Campos extra en cuerpos de negocio rechazados. Texto ordinario de 1 a 100 caracteres sin controles, motivos, condición y notas hasta 500. Código 1–40 caracteres A–Z, dígitos y guiones bajos o medios. Usuario 3–48 letras ASCII, números, punto y guiones, contraseña de al menos 12 caracteres y máximo 72 bytes. Roles admin, tecnico y solicitante.

| Recurso | Representación relevante |
|---|---|
| session | username, role, csrf en memoria. Login rota cookie de sesión |
| equipment | items, total, available, estimate, today y last. Cada ficha incluye id opaco, type, brand, model, location, state, available (0/1) y occupation. Personal recibe además code, serial y updated. Filtros parciales, available 0/1 y page desde 1 a 999999 de 24 elementos |
| requests | Lista con id, expected, created, status, reason y ficha breve. Administración recibe también username y code. Cancel solo pendiente propia o por administración según estado |
| loans | Lista con id de folio, request, delivered, deadline, due, extra, returned, overdue y descripción breve. Administración ve además condition, username y code. Entrega devuelve id y due. days entero 1–7, damaged booleano |
| maintenance | Para personal, incidencia con code, model, description, started, closed, result y work con at y note. service abre, work añade, resolve cierra, retire y activate exclusivos de administración |
| reports | from y to por defecto hoy, counts por estado físico, active con folio, code, username, due y overdue, total overdue y events con acción, referencia, nota, instante, código y actor |

El equipo base usa retired 0/1. Ver [migración](../server/migrations/002.sql). Las referencias events.ref se interpretan según acción (solicitud, folio o incidencia). sessions.user es vínculo lógico entre ficheros, validado en cada petición. Eventos visibles solo en informes administrativos, intervenciones visibles al personal. Taller solo permite cierre técnico satisfactorio, con cierre administrativo excepcional al dar de baja.
