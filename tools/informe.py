"""Documento de revisión público. Generar con Python 3.12, ReportLab y Arial."""
from pathlib import Path
from xml.sax.saxutils import escape
from io import BytesIO
import json
import os
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import cm
from reportlab.lib.colors import HexColor
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_JUSTIFY, TA_LEFT
from reportlab.pdfgen.canvas import Canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Paragraph
from reportlab.lib.utils import ImageReader
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[1]
out = ROOT / "output/pdf"
out.mkdir(exist_ok=True, parents=True)
file = out / "ProyectoIntegrador_NombreEquipo.pdf"
facts = ROOT / "docs/evidencias"
perf = json.loads((facts / "carga.json").read_text())
fonts = Path(os.getenv("ARIAL_DIR", "C:/Windows/Fonts"))
for key, suffix in (("A", ""), ("B", "bd"), ("I", "i"), ("BI", "bi")):
    pdfmetrics.registerFont(TTFont(key, str(fonts / ("arial" + suffix + ".ttf"))))
pdfmetrics.registerFontFamily("A", normal="A", bold="B", italic="I", boldItalic="BI")
W, H = A4
M = 2.5 * cm
w = W - 2*M
ink, green, pale, rule = map(HexColor, ["#113444", "#006855", "#EAF5F2", "#B6D3CE"])
titles = ["Portada", "Índice", "Introducción", "Contextualización y descripción",
          "Ingeniería de requisitos", "Gestión y planificación", "Diseño y arquitectura",
          "Prototipo funcional", "Calidad", "Mantenimiento y DevOps",
          "Ética, aspectos profesionales y sostenibilidad", "Conclusiones",
          "Referencias", "Anexos"]
starts = {1:1, 2:2}
private = ROOT / "output/portada.json"
cover = json.loads(private.read_text(encoding="utf-8-sig")) if private.exists() else {}

def text(x, yy, s, size=12, font="A", color=ink, align="left"):
    c.setFillColor(color)
    c.setFont(font, size)
    fn = {"left":c.drawString, "right":c.drawRightString, "center":c.drawCentredString}[align]
    fn(x, yy, s)

def para(s, gap=10, width=w, indent=0, bib=False):
    global y
    style = ParagraphStyle("p", fontName="A", fontSize=12, leading=18, textColor=ink,
        leftIndent=18 if bib else 0, firstLineIndent=-18 if bib else 0,
        alignment=TA_LEFT if bib else TA_JUSTIFY)
    block = Paragraph(s, style)
    height = block.wrap(width, 800)[1]
    y -= height
    block.drawOn(c, M+indent, y)
    y -= gap

def head(s):
    global y
    text(M, y-15, s, 14, "B", green)
    assert pdfmetrics.stringWidth(s,"B",14)<w, s
    y -= 25

def page(section, title):
    global y, n
    if n:
        if y < M-12:
            errors.append((n,round(M-y)))
        c.showPage()
    n += 1
    starts.setdefault(section,n)
    c.bookmarkPage("p"+str(n))
    c.addOutlineEntry(title,"p"+str(n),level=0 if starts[section]==n else 1)
    y = H-M
    if n==1:
        return
    text(M,H-43,"PcLabTracker",12,"B",green)
    text(W-M,H-43,"PROYECTO INTEGRADOR   /   "+str(section).zfill(2),10,"B",ink,"right")
    c.setStrokeColor(rule)
    c.line(M,H-53,W-M,H-53)
    c.line(M,52,W-M,52)
    text(M,34,"Facultad de Informática Culiacán",10)
    text(W-M,34,str(n).zfill(2),11,"B",green,"right")
    size = min(22, w*22/pdfmetrics.stringWidth(title,"B",22))
    text(M,y-23,title,size,"B")
    y -= 43

def table(rows, widths):
    global y
    assert abs(sum(widths)-100)<.1
    for i,row in enumerate(rows):
        assert len(row)==len(widths)
        style = ParagraphStyle("cell",fontName="B" if i==0 else "A",fontSize=12,
            leading=18,textColor=HexColor("#ffffff") if i==0 else ink)
        cells = [Paragraph(escape(str(v)),style) for v in row]
        dims = [z*w/100 for z in widths]
        sizes = [p.wrap(a-14,1000)[1] for p,a in zip(cells,dims)]
        height=max(sizes)+9
        c.setFillColor(ink if not i else pale if i%2 else HexColor("#f6f9f9"))
        c.rect(M,y-height,w,height,fill=1,stroke=0)
        x=M
        for p,a,h in zip(cells,dims,sizes):
            p.drawOn(c,x+7,y-h-4)
            x+=a
        y-=height
    y-=13

def photo(name, height, width=w, dx=0):
    global y
    source=ImageReader(str(facts/(name+".png")))
    a,b = source.getSize()
    factor=min(width/a,height/b)
    x=M+dx+(width-a*factor)/2
    y-=factor*b
    c.drawImage(source,x,y,a*factor,b*factor)
    c.setStrokeColor(rule)
    c.rect(x,y,a*factor,b*factor)
    y-=10

def diagram(height,boxes,edges):
    global y
    c.saveState()
    c.translate(M,y)
    for source,target,caption in edges:
        x1,y1,a,s = boxes[source]
        x2,y2,b,t = boxes[target]
        if abs(y1-y2)>=45:
            sign=1 if y2>y1 else -1
            x1+=a/2
            x2+=b/2
            y1+=sign*17
            y2-=sign*17
        elif x2>x1:
            x1+=a
        else:
            x2+=b
        c.setStrokeColor(green)
        c.setLineWidth(1.25)
        c.line(x1,-y1,x2,-y2)
        from math import degrees,atan2
        c.saveState()
        c.translate(x2,-y2)
        c.rotate(degrees(atan2(y1-y2,x2-x1)))
        c.setFillColor(green)
        p=c.beginPath()
        p.moveTo(0,0)
        p.lineTo(-7,3)
        p.lineTo(-7,-3)
        p.close()
        c.drawPath(p,stroke=0,fill=1)
        c.restoreState()
        if caption:
            text((x1+x2)/2,4-(y1+y2)/2,caption,11,"B",green,"center")
    for x,yy,a,label in boxes:
        c.setFillColor(pale)
        c.setStrokeColor(rule)
        c.roundRect(x,-yy-17,a,34,6,fill=1,stroke=1)
        assert pdfmetrics.stringWidth(label,"B",12)<a-5,label
        text(x+a/2,-yy-4,label,12,"B",ink,"center")
    c.restoreState()
    y-=height+10

def content():
    global y
    page(1,"Portada")
    text(M,y-19,"Universidad Autónoma de Sinaloa",18,"B")
    text(M,y-44,"Facultad de Informática Culiacán",15,"A",green)
    c.setFillColor(green)
    c.rect(M,y-105,60,5,fill=1,stroke=0)
    text(M,y-160,"PcLabTracker",40,"B")
    text(M,y-199,"Sistema de inventario y préstamo",20)
    text(M,y-226,"de equipos de cómputo",20)
    text(M,y-282,"PROYECTO INTEGRADOR    /    DOCUMENTO TÉCNICO",12,"B",green)
    y-=325
    for label in ("Programa educativo","Asignatura","Integrantes","Docente","Grupo","Fecha de entrega"):
        para("<b>"+label+"</b>   ·   "+escape(cover.get(label,"Pendiente de confirmación")),12)
    if not cover:
        y-=35
        para("Copia de revisión sin datos personales. El equipo completará la portada en la versión privada antes de presentar el trabajo.")
    page(2,"Índice")
    para("La numeración incluye la portada. Las figuras, tablas y capturas se integran en el apartado correspondiente o en los anexos.")
    y-=16
    for i,title in enumerate(titles,1):
        dest=starts.get(i,1)
        text(M,y-14,str(i).zfill(2),12,"B",green)
        text(M+38,y-14,title)
        text(W-M,y-14,str(dest),12,"B",ink,"right")
        if final:
            c.linkRect("", "p"+str(dest),(M,y-21,W-M,y+2),relative=0,thickness=0)
        c.setStrokeColor(rule)
        c.line(M,y-25,W-M,y-25)
        y-=36
    y-=12
    para("<b>Alcance de la evidencia.</b> Se distingue la comprobación técnica local de las verificaciones institucionales y de la evaluación docente.")

    page(3,"Introducción")
    para("Un equipo puede seguir en el estante y estar comprometido para una clase. Si el inventario describe solo su ubicación física, dos personas pueden interpretar que está libre. PcLabTracker parte de esa diferencia entre ubicación, condición y posibilidad de solicitar un dispositivo.")
    para("Este proyecto académico reúne en una aplicación web los registros que un laboratorio educativo podría mantener en papel y hojas de cálculo. La propuesta vincula la solicitud, la decisión del encargado, el préstamo y las intervenciones de soporte. El propósito es que cada actor consulte información acorde con su responsabilidad.")
    head("Pregunta de diseño")
    para("¿Cómo mantener un inventario compartido en el que dos operaciones concurrentes sobre el mismo equipo produzcan un resultado inequívoco y comprobable? Se aborda la pregunta con una vista de disponibilidad, restricciones de unicidad y transacciones que vuelven a comprobar el estado al escribir.")
    head("Conocimientos aplicados")
    para("El trabajo combina análisis de requisitos, gestión incremental, diseño de software, programación de interfaces, bases de datos relacionales, control de acceso y evaluación de calidad. Los criterios se enlazan con pruebas para distinguir una regla formulada de un comportamiento observado.")
    para("El caso se reconstruyó en un repositorio nuevo a partir de la línea base de PcLabTracker (2026). Se preservaron los identificadores y las decisiones funcionales pertinentes. La ejecución descrita aquí corresponde a este prototipo local. Las mejoras en el servicio de una institución continúan como beneficios esperados.")
    head("Lectura de resultados")
    para("La demostración cubre tres perfiles con información ficticia. El rendimiento se midió en un entorno local conocido. La disponibilidad mensual y la facilidad de uso con población representativa requieren otro tipo de observación.")

    page(4,"Contextualización y descripción")
    head("Problema y justificación")
    para("El escenario supone un laboratorio con estudiantes y docentes que comparten computadoras, un responsable que autoriza salidas y personal que atiende fallas. Registros independientes dificultan saber si un dispositivo está reservado, quién debe devolverlo y qué ocurrió durante su reparación. Un historial central permite revisar esas preguntas sin exponer a cada solicitante los movimientos de otras personas.")
    head("Objetivos")
    para("<b>General.</b> Centralizar el inventario y controlar el ciclo de préstamo mediante una aplicación accesible desde el navegador en la red interna.")
    para("<b>Específicos.</b> Identificar equipos sin duplicados, separar permisos, consultar disponibilidad, evitar asignaciones simultáneas y registrar decisiones, plazos, devoluciones y reparaciones. Contrastar reportes con datos conocidos y ensayar recuperación ante fallas.")
    table([["Actor","Necesidad y proceso"],
           ["Administrador","Registra usuarios y equipos, decide solicitudes, entrega, amplía y recibe. Revisa bajas, inventario e historial."],
           ["Técnico","Consulta fichas, abre incidencias en equipos libres y documenta intervenciones y resultados."],
           ["Solicitante","Consulta opciones, envía una petición por motivo académico y revisa sus propios plazos."]],[29,71])
    head("Delimitación")
    para("Un laboratorio, un servidor y varias sesiones de navegador. La identificación física, el intercambio del equipo y la reparación corresponden al personal. Quedan fuera compras, facturación, integraciones, producción y aplicaciones nativas. La persona que provisiona la primera cuenta realiza una labor operativa.")
    para("La institución receptora y sus políticas están por confirmar. La universidad de la portada identifica el contexto académico. No se atribuyen entrevistas ni adopción del sistema a su personal.")

    page(5,"Ingeniería de requisitos")
    para("Los instrumentos del Avance 1 se recuperan mediante la línea base de PcLabTracker (2026, apartados 2 y 3). Son propuestas sin aplicar. No existen respuestas, muestras ni estadísticas de levantamiento.")
    head("Entrevista semiestructurada al encargado y soporte")
    para("Objetivo. Identificar atributos obligatorios, responsabilidades y excepciones que afectan al préstamo.")
    para("1. ¿Qué información distingue de forma inequívoca cada equipo?<br/>2. ¿Qué pasos siguen y quién autoriza, entrega y recibe?<br/>3. ¿Cómo se atienden daños y devoluciones tardías?")
    head("Encuesta a estudiantes y docentes")
    para("Objetivo. Priorizar información del catálogo y seguimiento de plazos.")
    para("1. ¿Qué datos de disponibilidad, características, ubicación o plazo requiere antes de solicitar?<br/>2. ¿Qué dificultades encuentra o prevé al solicitar o devolver?<br/>3. ¿Necesita consultar el estado de la solicitud y su fecha límite?")
    head("Reglas de negocio y aceptación")
    table([["ID","Invariante","Prueba observable"],
           ["RN-01","Máximo un préstamo activo por equipo.","Dos entregas en conexiones independientes dejan un folio activo."],
           ["RN-02","Hasta siete días naturales iniciales, contando la entrega.","Una ampliación administrativa de 1 a 7 días desde el límite original, incluso vencido."],
           ["RN-03","No autorizar equipo en mantenimiento o baja.","Se bloquea la solicitud incompatible, se comprueba al decidir y de nuevo al entregar."]],[16,40,44])
    para("Las políticas refinadas se tratan como supuestos del caso. El encargado deberá contrastarlas con el reglamento aplicable antes de adoptar el prototipo.")

    page(5,"Requisitos funcionales")
    table([["ID","Necesidad verificable","Historia"],
    ["RF-01","Alta administrativa con inventario único, tipo, marca, modelo, serie, ubicación y estado.","HU-01"],
    ["RF-02","Actualizar descripción, conservar identificador y registrar fecha de modificación.","HU-09"],
    ["RF-03","Consultar por tipo, ubicación y disponibilidad, con filtro de inventario para personal y estimación para solicitantes.","HU-02 y HU-12"],
    ["RF-04","Crear usuarios y asignar uno de los tres perfiles desde administración.","HU-03"],
    ["RF-05","Solicitar equipo con motivo académico y fecha de devolución prevista.","HU-04"],
    ["RF-06","Aprobar o rechazar y conservar responsable y fecha de decisión.","HU-05"],
    ["RF-07","Registrar entrega con folio, equipo, responsable del préstamo, fecha y límite. Autorizar ampliación.","HU-06 y HU-11"],
    ["RF-08","Recibir, registrar condición y cerrar préstamo dejando disponible o en mantenimiento.","HU-07"],
    ["RF-09","Registrar incidencia, inicio, descripción, intervención técnica, resultado y condición final.","HU-08"],
    ["RF-10","Consultar inventario por estado, préstamos activos y vencidos e historial por periodo.","HU-10"]],[15,65,20])
    para("Prioridad alta de RF-01 a RF-08 y media para RF-09 y RF-10. Se conserva RF-02 pese a su ausencia en la priorización del segundo avance. La consulta del solicitante utiliza una clave opaca y omite serie, inventario y bajas, conforme al refinamiento de privacidad de RF-03.")

    page(5,"Metas de calidad y casos de uso")
    table([["ID","Meta original y criterio de verificación"],
           ["RNF-01","Autenticar y restringir por perfil y propiedad. Rechazar todos los intentos indebidos definidos en la suite."],
           ["RNF-02","Con 2.000 equipos y 20 usuarios concurrentes, mostrar resultados en hasta 3 s en al menos 95 % de consultas."],
           ["RNF-03","Disponibilidad mensual mínima de 99 % en horario institucional, excluido el mantenimiento comunicado."],
           ["RNF-04","Al menos 80 % de participantes consultan y solicitan sin ayuda en hasta 5 min tras instrucción breve."],
           ["RNF-05","Copia automática al menos cada 24 h y restauración del servicio ante falla recuperable en hasta 4 h."]],[18,82])
    head("Figura 1. Casos de uso por perfil")
    diagram(230,[(0,24,115,"Administrador"),(162,24,288,"Gestionar, decidir, prestar y reportar"),
       (0,85,115,"Técnico"),(162,85,288,"Registrar y resolver incidencias"),
       (0,146,115,"Solicitante"),(162,146,288,"Solicitar, cancelar y ver plazos propios"),
       (0,207,115,"Tres perfiles"),(162,207,288,"Autenticarse y filtrar inventario")],
       [(0,1,""),(2,3,""),(4,5,""),(6,7,"")])
    para("La administración también puede abrir incidencias y cancelar pendientes o reservas. La apertura por soporte exige que el equipo esté libre. El servidor verifica autenticación y permisos en cada operación. Fuente de las figuras 1 a 4: elaboración para el prototipo a partir de su diseño versionado.")

    page(6,"Gestión y planificación")
    para("La entrega incremental permite validar primero cuentas y equipos y usar esa base en el préstamo. Scrum aporta una referencia para priorizar un backlog e inspeccionar incrementos (Schwaber y Sutherland, 2020). Se preserva la organización académica de dos integrantes. Uno ejerce Product Owner y otro Scrum Master. Ambos son Developers.")
    head("Cronograma de referencia")
    table([["ID","Actividad","Días","Dependencia"],
    ["A-01","Aclarar requisitos y criterios","2","Inicio"],
    ["A-02","Diseñar arquitectura y datos","3","A-01"],
    ["A-03","Proyectar interfaces y flujo","3","A-01"],
    ["A-04","Construir acceso e inventario","5","A-02 y A-03"],
    ["A-05","Preparar catálogo y solicitudes","5","A-02 y A-03"],
    ["A-06","Decidir y registrar entregas","4","A-04 y A-05"],
    ["A-07","Recibir, mantener y reportar","4","A-04 y A-05"],
    ["A-08","Integrar y probar","4","A-06 y A-07"],
    ["A-09","Documentar y demostrar","2","A-08"]],[15,47,14,24])
    para("Estimación heredada de 32 días de actividad, 20 hábiles de calendario con paralelismo. Primer Sprint propuesto, días 1 a 10, A-01 a A-05. Segundo, días 11 a 20, A-06 a A-09. La evidencia real es una secuencia de incrementos locales durante el 19 de diciembre de 2026, hora de Sinaloa.")
    para("Periodo 1, F00 a F05, hasta inventario. Periodo 2, F06 a F12, desde la petición hasta la entrega documental. En la ejecución secuencial se completó A-05 al inicio del segundo periodo. Ni el esfuerzo humano en días ni las reuniones pueden deducirse de la velocidad de automatización.")

    page(6,"Historias y gestión de riesgos")
    para("Una historia se acepta al comprobar la acción del perfil, el resultado y el rechazo de alternativas inválidas. El backlog completo y sus doce criterios figuran en docs/REQUISITOS.md.")
    table([["Historia","Necesidad del actor y beneficio"],
    ["HU-01","Como administrador quiero identificar cada equipo para evitar duplicados."],
    ["HU-04","Como solicitante quiero pedir un equipo para realizar una actividad académica."],
    ["HU-05","Como administrador quiero resolver peticiones para ordenar el uso del laboratorio."],
    ["HU-07","Como administrador quiero registrar la condición al recibir para canalizar daños."],
    ["HU-08","Como técnico quiero documentar el trabajo para justificar la vuelta a servicio."],
    ["HU-12","Como solicitante quiero conocer la próxima devolución para planear mi práctica."]],[21,79])
    head("Riesgos revisados")
    table([["Riesgo","Prob. / impacto","Mitigación y rol propuesto"],
    ["R-01 Supuestos","Alta / alto","Validar reglas con usuarios. PO."],
    ["R-02 Duplicidad","Media / alto","Índices y carreras. Desarrollo."],
    ["R-03 Contexto","Media / medio","Estado y Git. Scrum Master."],
    ["R-04 Pérdida","Baja / alto","Copias y permisos. Desarrollo."],
    ["R-05 Entorno","Media / alto","Lockfile y CI local. Scrum Master."],
    ["R-06 Evidencia","Alta / alto","Contrastar fuentes y revisar IA. PO."]],[31,23,46])
    para("El tablero ESTADO y los informes por commit permiten revisar decisiones y repruebas. La integración reveló una ruta perdida y la interfaz un fallo de navegación. Ambos se incorporaron a la regresión técnica.")

    page(7,"Diseño y arquitectura")
    para("El diseño cliente-servidor mantiene una sola autoridad para escribir. El monolito modular reduce la coordinación entre procesos en un laboratorio con un servidor. La vista SQL calcula el estado efectivo para que inventario, circulación y reportes consulten los mismos hechos.")
    head("Figura 2. Contexto del laboratorio")
    diagram(177,[(0,24,135,"Administración"),(158,24,135,"Soporte"),(315,24,135,"Solicitante"),
       (152,90,148,"PcLabTracker"),(0,153,140,"Operador local"),(290,153,160,"Copias protegidas")],
       [(0,3,""),(1,3,""),(2,3,""),(4,3,""),(3,5,"")])
    para("Los tres actores usan el navegador para iniciar operaciones. El operador configura, recupera y provisiona localmente. Las copias se guardan en rutas protegidas del servidor.")
    head("Figura 3. Capas y distribución")
    diagram(190,[(61,22,330,"Presentación · Angular y TypeScript"),
          (10,103,430,"Aplicación · Express y Node.js · módulos C-01 a C-05"),
          (0,167,210,"SQLite · datos de negocio"),(239,167,212,"SQLite · sesiones")],
          [(0,1,""),(1,2,""),(1,3,"")])
    para("El navegador envía JSON por HTTPS de mismo origen en red institucional. La prueba local usa HTTP en loopback. El servidor abre los dos archivos con node:sqlite. Solo el de negocio participa en la copia recuperable.")

    page(7,"Módulos, tecnología e interfaces")
    table([["Módulo","Responsabilidad","Implementación"],
      ["C-01","Sesiones, credenciales y altas","access.js y admin.js"],
      ["C-02","Fichas, filtros y disponibilidad","inventory.js"],
      ["C-03","Peticiones, entregas y retornos","requests.js y loans.js"],
      ["C-04","Incidencias e intervenciones","service.js"],
      ["C-05","Totales e historial","reports.js"]],[19,45,36])
    para("El cliente utiliza TypeScript 6.0.3 y Angular 22.3.4 con compilación AOT. Node.js 26.13.0 ejecuta módulos ES y Express 5.3.0. SQLite 3.54.0 persiste datos mediante consultas parametrizadas. npm 11.20.0 bloquea dependencias. Git conserva cambios y GitHub Actions define integración continua. Playwright y axe automatizan flujos y revisión de accesibilidad.")
    head("Principios y decisiones")
    para("La composición de módulos y la responsabilidad única separan acceso, reglas y persistencia. Se comparte la transacción y se evita duplicar estados. La vista catalog y funciones explícitas de acceso a datos mantienen el diseño simple, sin un controlador que gestione todo ni eventos que sustituyan la atomicidad.")
    para("La pantalla de acceso permite continuar con teclado. El catálogo dispone de filtros y tarjetas, con etiquetas visibles, foco contrastado y avisos en una región viva. Los menús se adaptan al perfil y al ancho. El servicio comprueba el permiso aunque el control no esté en pantalla.")
    head("Móvil, nube y límites")
    para("La web adaptable aprovecha el navegador móvil sin depender de una tienda. Una futura plataforma en nube exigiría red estable, volumen persistente, control de residencia de datos y reevaluación de costos. La distribución actual evita sincronizar varias bases, pero concentra fallas en el servidor. Antes de introducir múltiples escritores se deberá volver a medir contención.")

    page(7,"Integridad y modelo relacional")
    head("Figura 4. Relaciones principales")
    diagram(295,[(0,24,119,"users"),(166,24,119,"requests"),(332,24,119,"loans"),
           (0,146,119,"events"),(166,146,119,"equipment"),(332,146,119,"maintenance"),
           (0,267,119,"sessions")],
           [(0,1,"1:N"),(1,2,"0..1"),(0,3,""),(4,1,""),(4,5,"1:N"),(4,2,""),(4,3,"")])
    c.saveState()
    c.translate(M, y+305)
    c.setDash(4,3)
    c.setStrokeColor(green)
    c.line(12,-41,12,-103)
    c.line(12,-103,-8,-103)
    c.line(-8,-103,-8,-218)
    c.line(-8,-218,12,-218)
    c.line(12,-218,12,-250)
    text(26,-210,"Vínculo lógico",11,"B",green)
    c.restoreState()
    para("Cada solicitud enlaza un usuario y un equipo. Puede generar un único préstamo. El par solicitud y equipo se comprueba con una clave foránea. Los movimientos enlazan actor y equipo. sessions reside en otro archivo y conserva el identificador lógico del usuario. La API valida esa asociación en cada petición.")
    head("Exclusión y calendario")
    para("Un índice único parcial por equipo protege cada conjunto abierto de solicitudes, préstamos y mantenimientos. BEGIN IMMEDIATE adquiere la escritura antes de releer la situación (SQLite, s. f.). Un fallo revierte todas las modificaciones. WAL permite lecturas mientras SQLite serializa escritores, con espera configurada de 500 ms.")
    para("Las marcas de evento conservan desplazamiento UTC. El límite inicial es la fecha civil de entrega más la duración menos uno. Una columna generada suma la ampliación. El préstamo está vencido cuando sigue abierto y su límite es anterior al día local. La fecha solicitada es una referencia. Se usa America/Mazatlan como zona del escenario.")

    page(8,"Prototipo funcional")
    head("Instalación y ejecución reproducibles")
    para("Descomprimir el ZIP en una ruta privada local. Instalar Node.js 26.13.0 con npm 11.20.0. Ejecutar desde la raíz los comandos siguientes, uno por uno. En PowerShell se puede usar npm.cmd. La instalación inicial requiere Internet o una caché completa.")
    table([["Comando","Efecto esperado"],
       ["npm ci --ignore-scripts","Reconstituir las dependencias del lockfile."],
       ["npm run check","Compilar el navegador y ejecutar pruebas aisladas."],
       ["npm run admin -- encargado","Crear la primera cuenta por consola con contraseña oculta. Solo con instalación vacía."],
       ["npm start","Iniciar Express, migraciones y copias. Abrir http://127.0.0.1:3000 y detener con Ctrl+C."]],[41,59])
    para("Las rutas DATA_DIR y BACKUP_DIR y las opciones de puerto, zona y origen están en .env.example. Conservar la configuración real fuera del control de versiones. Los activos compilados se sirven desde el mismo proceso que la API /api/v1.")
    head("Demostración reproducible")
    para("Registrar dos cuentas de prueba, una solicitante y una técnica. Crear un equipo en Inventario. Desde el catálogo de la primera cuenta, indicar motivo y fecha. Aprobar y entregar desde administración. Ampliar por un día y registrar la recepción con daño. Resolver desde Taller y contrastar la secuencia en Reportes. El guion test/ui.js ejecuta estas operaciones con contraseñas efímeras.")
    para("El código y las migraciones se entregan en Prototipo_NombreEquipo.zip. El destino Git configurado es github.com/JPGE99/PcLabTracker_version_2-. El historial nuevo permanece local y el ZIP contiene la implementación evaluada.")

    page(8,"Matriz de construcción y evidencia")
    para("En la tabla, verificado indica que se ejecutaron las pruebas definidas en el entorno descrito. La matriz ampliada conserva prioridad, reglas y metas no funcionales en docs/TRAZABILIDAD.md.")
    table([["ID","Estado técnico","Evidencia reproducible"],
    ["RF-01","Implementado y verificado","I01 · inventory.test.js y captura de inventario."],
    ["RF-02","Implementado y verificado","I02 · edición, fecha y bloqueo del identificador."],
    ["RF-03","Implementado y verificado","I03, L08 y D09 · proyección de catálogo y próxima devolución."],
    ["RF-04","Implementado y verificado","A04 · auth.test.js y creación de cuentas en UI11."],
    ["RF-05","Implementado y verificado","S05 · requests.test.js y captura móvil."],
    ["RF-06","Implementado y verificado","S06 · decisions.test.js y reserva en UI11."],
    ["RF-07","Implementado y verificado","L01, L02 y L07 · loans.test.js y captura de préstamo."],
    ["RF-08","Implementado y verificado","D08 · returns.test.js y recepción con daño."],
    ["RF-09","Implementado y verificado","M09 y M03 · service.test.js y captura de taller."],
    ["RF-10","Implementado y verificado","R10 · reports.test.js y movimientos observados en UI11."]],[16,35,49])
    para("La decisión, la cancelación y los cambios de estado registran actor, acción, referencia e instante. En el catálogo de solicitantes se omiten identificadores internos de inventario y serie. Las estimaciones son orientativas y nunca incluyen nombres de prestatarios.")

    page(8,"Recorrido y controles de acceso")
    head("Figura 5. Petición desde una pantalla móvil")
    initial=y
    photo("movil",488,168)
    bottom=y
    y=initial
    para("La vista de 390 píxeles ofrece filtros de tipo, ubicación y disponibilidad. La tarjeta permite indicar un motivo académico y elegir una devolución entre hoy y seis días después. El ejemplo utiliza exclusivamente datos de prueba.",12,w-187,187)
    para("Una petición pendiente impide otra. Aprobar crea una reserva exclusiva. El solicitante puede cancelar su pendiente. Administración puede cancelar también una reserva antes de entregar. La entrega consume la aprobación y crea el folio en una operación atómica.",12,w-187,187)
    para("La contraseña se procesa con bcrypt y coste 12. Las sesiones de servidor se rotan al autenticar, vencen tras 30 minutos inactivas o 8 horas totales y se invalidan al salir. La cookie es HttpOnly y SameSite Strict, con Secure bajo HTTPS. Se valida origen y token CSRF en cambios autenticados (OWASP Foundation, s. f.).",12,w-187,187)
    y=min(y,bottom)
    para("Una entrada inválida no modifica el equipo. Las consultas de solicitantes se limitan a su propio historial. El cliente guarda el token CSRF solo en memoria. El servidor limita los intentos de inicio de sesión y omite detalles internos en sus respuestas de error.")

    page(9,"Calidad")
    para("La evaluación toma como referencia el modelo de calidad del producto de ISO/IEC 25010:2023 (International Organization for Standardization, 2023). Los umbrales proceden de la línea base y de controles de ingeniería del proyecto. No se reclama certificación.")
    table([["Característica","Indicador y resultado"],
      ["Adecuación funcional","Meta de 100 % de casos críticos definidos. Las 14 pruebas automatizadas pasaron, incluido el ciclo y las variantes negativas."],
      ["Seguridad","Todos los rechazos previstos en la suite ocurrieron. Se verificaron perfil, propiedad, sesión, entrada y CSRF."],
      ["Eficiencia de desempeño","P02 comparó el tiempo de consulta y el tiempo hasta presentación. La meta se alcanzó en el entorno local."],
      ["Fiabilidad","Sin duplicados en las carreras y con recuperación aislada. Falta observación mensual del servicio."],
      ["Capacidad de interacción","Se probaron navegación por teclado y recorrido móvil. No se dispone de participantes para RNF-04."],
      ["Mantenibilidad","Se inspeccionaron cambios, regresión e informes por incremento técnico. Queda revisión independiente del equipo."]],[35,65])
    head("Prevención y comprobación")
    para("QA anticipó defectos mediante criterios de aceptación, perfiles, transacciones y revisión del contrato. QC contrastó resultados, registró fallos y repitió pruebas. La gestión de requisitos, control de versiones, indicadores y corrección documentada aplican prácticas de mejora inspiradas en CMMI y MoProSoft.")
    para("Las versiones probadas se identifican por el commit de cada informe. La última ejecución integrada de F11B corresponde a 9665dcb. Las pruebas utilizaron archivos temporales y datos ficticios.")

    page(9,"Casos ejecutados y defectos")
    para("Comando local npm run check con lockfile instalado. Resultado final de F11B, salida 0 y 14 de 14 pruebas satisfactorias. Esta selección muestra la entrada, el comportamiento esperado y la observación de casos críticos.")
    table([["Caso","Preparación y resultado esperado","Observado"],
    ["I01–03","Crear PC-01, repetir en minúsculas e intentar cambiar la clave.","Conflicto 409 y edición de ID rechazada. Serie oculta."],
    ["A04","Crear usuario, repetir provisión y probar alta desde soporte.","Solo se aceptaron las altas autorizadas."],
    ["S05","Dos conexiones solicitan el mismo equipo libre al mismo tiempo.","Una creación 201 y un conflicto 409."],
    ["S06","Reservar y pedir cancelación como solicitante tras aprobación.","Rechazo y liberación posterior por el administrador."],
    ["L01–02","Competir por entregar y ampliar una vez tras vencer.","Un único préstamo. Se conservó la base original del plazo."],
    ["D08","Provocar un fallo al ingresar al taller durante la devolución.","Se revirtieron recepción y evento. Retorno posterior válido."],
    ["M09","Resolver incidencia y dar de baja durante otro préstamo activo.","Se liberó al resolver y se rechazó la baja incompatible."],
    ["R10","Preparar cinco fichas, dos activos, un vencido y quince movimientos.","Conteos coincidentes. Cero movimientos el día anterior."]],[17,43,40])
    para("En F06 se perdió una ruta de inventario al integrar solicitudes. El alta devolvía 404. Se recuperó el registro de ambos módulos. En F11 el alta de cuentas desviaba a Inventario. Se conservó la vista y su confirmación. Se repitieron la regresión y el recorrido con éxito.")

    page(9,"Rendimiento y pruebas no funcionales")
    para("Windows 11 Pro, AMD Ryzen 5 5600, 16 GiB, Chrome 159.0.8154.108 y Node 26.13.0. P02 utilizó 2.000 equipos y veinte contextos de navegador con cuentas diferentes. Tras iniciar sesión y cargar el catálogo, se realizaron cinco rondas concurrentes por canal. Cada filtro devolvió 1.000 coincidencias en páginas de 24 equipos.")
    table([["Canal","Muestras","p95","En ≤3 s","Errores","Duración"],
      ["API","100","159,5 ms","100 %","0","871 ms"],
      ["Pantalla","100","269,9 ms","100 %","0","1.430 ms"]],[20,17,18,15,13,17])
    para("Se calculó el percentil por rango más próximo. La API se midió hasta leer el JSON. La interfaz se cronometró desde el envío del filtro hasta observar el nuevo total y la primera tarjeta de la ubicación correcta, más dos cuadros de animación. Se corrigió la medición preliminar para exigir el cambio del total. Se alcanzó RNF-02 en loopback, sin extrapolar a la red institucional.")
    head("Seguridad, recuperación y accesibilidad")
    para("A01 y A02 comprobaron rotación, expiraciones, origen, token, rechazo de cuerpos incorrectos y limitación de intentos. B05 restauró una copia de 77.824 bytes en una carpeta nueva y recuperó la lectura autenticada en 79,03 ms en F11B. B06 devolvió un error controlado 503 a los 627 ms con otro escritor activo. El acceso requirió una sesión nueva.")
    para("UI11 recorrió las tres cuentas y examinó siete vistas con axe frente a reglas automatizables de WCAG 2.1 A y AA (World Wide Web Consortium, 2025). No se detectaron infracciones en esas comprobaciones ni desbordamiento horizontal. El recorrido con teclado incluyó Tab y Enter en el acceso.")
    para("El ensayo técnico de RNF-05 no acredita la periodicidad sostenida. Para RNF-03 falta un mes de horario definido. RNF-04 requiere participantes representativos. Sus protocolos se incluyen en anexos.")

    page(10,"Mantenimiento y DevOps")
    head("Flujo de cambio y liberación")
    para("Cada incremento parte de un criterio, introduce una modificación y ejecuta pruebas. El informe enlaza defectos, resultados y tareas pendientes. Git conserva el historial sin publicar. El flujo de GitHub Actions instala con npm ci --ignore-scripts y ejecuta npm run check con Node fijado. La cadena equivalente se ejecutó localmente. El proveedor alojado sigue pendiente.")
    table([["Tipo","Aplicación en esta versión"],
       ["Correctivo","Restituir la ruta perdida en F06 y corregir la navegación observada en UI11."],
       ["Adaptativo","Fijar versiones compatibles, usar la CLI local y ajustar el flujo a PowerShell y Node disponibles."],
       ["Perfectivo","Paginar el catálogo, ordenar la navegación y conservar avisos visibles al desplazarse."],
       ["Preventivo","Introducir regresión, revisión de dependencias, transacciones y recuperación automatizada."]],[28,72])
    head("Continuidad del servicio")
    para("La API de copia de node:sqlite genera una instantánea consistente (Node.js, s. f.). Se ejecuta al arrancar y cada doce horas mientras el proceso esté activo. Se verifica integridad y claves foráneas antes de publicar la copia. El operador debe comprobar antigüedad y espacio y preservar una copia independiente cifrada.")
    para("Ante un incidente, aislar el servicio, conservar originales y ejecutar npm run restore -- ruta/copia.sqlite recuperado en un directorio nuevo. Verificar identidad, conteos, préstamos e historial en otra instancia. Conciliar los cambios posteriores al respaldo y autorizar el retorno a servicio. Las sesiones quedan fuera de la restauración.")
    para("La liberación requiere revisión manual de evidencia, versión y compatibilidad. Se conserva una copia anterior coherente antes de migrar. No se realizó despliegue ni se intervino el laboratorio de terceros.")

    page(11,"Ética, profesión y sostenibilidad")
    head("Responsabilidad sobre las decisiones")
    para("Registrar una entrega errónea puede atribuir daños o retrasos a otra persona. El encargado debe verificar identidad y dispositivo antes de confirmar, documentar el estado al recibir y permitir la revisión de desacuerdos. Las cuentas distinguen responsabilidades. La disponibilidad estimada no garantiza una nueva asignación.")
    para("Conviene pedir el mínimo detalle académico necesario, omitir datos personales en observaciones, proteger discos y copias con permisos exclusivos y acordar una política de retención antes de trabajar con estudiantes reales.")
    head("Perfiles y formación")
    para("Análisis requiere entrevistar sin inducir respuestas y convertir excepciones en criterios. Frontend debe probar teclado, etiquetas y diseño adaptable. Backend necesita dominar transacciones, autorización y sesiones. El perfil full stack integra contratos. QA reproduce escenarios con evidencia y operación ensaya incidentes y restauración.")
    para("Se propone formación práctica en controles OWASP, WCAG y recuperación de SQLite. Una certificación de fundamentos de pruebas como ISTQB Foundation puede complementar la práctica de QA. No se atribuyen credenciales al equipo.")
    head("Asistencia de IA y Green IT")
    para("Codex participó en planificación, implementación, pruebas y redacción. El equipo conserva la responsabilidad de contrastar fuentes, explicar el código, reconocer el uso de IA y corregir errores. Los resultados automáticos no sustituyen la revisión por las personas responsables.")
    para("Se limitan las transferencias mediante paginación y se evita la consulta automática continua. Durante P02, el proceso compartido de Node registró 984.000 µs de CPU de usuario y 344.000 µs de sistema. Su memoria residente final fue 136.409.088 bytes. Estas medidas no incluyen toda la energía del navegador ni del equipo. Para evaluar consumo se requiere comparar el mismo trabajo y medir energía total e inactiva con instrumental apropiado.")

    page(12,"Conclusiones")
    para("La distinción entre estado físico y posibilidad de solicitar permitió resolver el problema inicial. Una computadora reservada puede contarse entre las disponibles físicamente sin ofrecerse para otra petición. La misma proyección se usa al consultar y al validar el cambio dentro de una transacción.")
    para("La trazabilidad de la solicitud a la entrega, el retorno y la reparación quedó comprobada en el recorrido con tres perfiles. Las pruebas de escritores simultáneos mostraron por qué el control visual de un botón resulta insuficiente. La operación debe volver a evaluar las condiciones cuando le corresponde escribir.")
    head("Dificultades y aprendizaje técnico")
    para("Una ruta dejó de funcionar al añadir un módulo y una vista perdía la confirmación de alta. El primer defecto apareció en la regresión HTTP y el segundo en navegador. La combinación de niveles detectó fallos distintos. La propia medición de rendimiento necesitó una corrección para confirmar que la vista ya mostraba el subconjunto solicitado.")
    para("El ensayo alcanzó la meta de rendimiento con la carga definida. El percentil 95 de retraso del bucle de Node fue de aproximadamente 179 ms bajo la prueba. Conviene vigilar la contención y repetir las mediciones con historiales largos y tráfico de escritura antes de ampliar el servicio.")
    head("Alcance de la conclusión")
    para("Los diez requisitos funcionales tienen implementación y evidencia local. Quedan la validación de supuestos, el seguimiento mensual, la prueba con participantes, la periodicidad de las copias en operación y la ejecución alojada. Sin esas condiciones se desconoce el impacto real sobre pérdidas, tiempos o satisfacción.")
    para("La valoración corresponde al prototipo técnico. Las reflexiones personales, la revisión académica y la presentación siguen a cargo del equipo.")

    page(13,"Referencias")
    for ref in [
       'International Organization for Standardization. (2023). <i>Systems and software engineering — Systems and software Quality Requirements and Evaluation (SQuaRE) — Product quality model</i> (ISO/IEC 25010:2023). https://www.iso.org/standard/78176.html',
       'Node.js. (s. f.). <i>SQLite</i>. https://nodejs.org/api/sqlite.html',
       'OWASP Foundation. (s. f.). <i>Session management cheat sheet</i>. OWASP Cheat Sheet Series. https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html',
       'PcLabTracker. (2026). <i>Plan maestro de desarrollo autónomo</i> [Documento de proyecto]. Archivo docs/PLAN_MAESTRO.md del prototipo adjunto.',
       'Schwaber, K., &amp; Sutherland, J. (2020). <i>The Scrum Guide: The definitive guide to Scrum: The rules of the game</i>. https://scrumguides.org/docs/scrumguide/v2020/2020-Scrum-Guide-US.pdf',
       'SQLite. (s. f.). <i>Transaction</i>. https://www.sqlite.org/lang_transaction.html',
       'World Wide Web Consortium. (2025, 6 de mayo). <i>Web Content Accessibility Guidelines (WCAG) 2.1</i>. https://www.w3.org/TR/WCAG21/']:
        para(ref,15,bib=True)
    head("Procedencia académica")
    para("Los avances, el Producto 7 y las instrucciones finales se conocen a través del plan incluido. El índice docs/academico/README.md separa las fuentes directas e indirectas. Las decisiones históricas se consultaron para contrastar el alcance. No se heredaron resultados. Se requiere cotejar los originales antes de cerrar la bibliografía privada.")

    page(14,"Anexo A · Evidencia de la interfaz")
    head("Figura 6. Alta y ficha administrativa")
    photo("inventario",257)
    para("El personal accede al identificador y a la serie. La figura 5 muestra el catálogo restringido para el mismo ejemplo.")
    head("Figura 7. Reserva disponible para entrega")
    photo("reserva",246)
    para("La aprobación deja pendiente elegir la duración efectiva desde el día de entrega.")

    page(14,"Anexo B · Circulación y soporte")
    head("Figura 8. Folio, ampliación y recepción")
    photo("prestamo",243)
    para("La ampliación se registra una vez. El encargado indica la condición y el destino del equipo.")
    head("Figura 9. Resolución desde soporte")
    photo("taller",235)
    para("La incidencia abierta por el retorno da lugar al registro de trabajo. Se conserva su resultado al cerrar.")

    page(14,"Anexo C · Seguimiento y protocolos")
    head("Figura 10. Informe posterior al recorrido")
    photo("reportes",322)
    para("El historial conserva la secuencia de alta, solicitud, aprobación, entrega, ampliación, devolución e intervención. Las capturas completas proceden de test/ui.js y se incluyen en docs/evidencias.")
    head("Mediciones reservadas para campo")
    para("<b>P03.</b> Definir horario y zona, registrar cada minuto durante un mes desde un monitor externo y documentar exclusiones comunicadas. Calcular 100 × (minutos netos previstos menos caídas) / minutos netos previstos. Investigar lagunas y comparar con 99 %.")
    para("<b>P04.</b> Proponer diez participantes representativos con consentimiento, instrucción breve idéntica y tarea de consulta y solicitud. Registrar código anónimo, duración, ayuda y éxito. Ocho de diez deben lograrlo sin ayuda en cinco minutos o menos. Los instrumentos de consulta se encuentran en el apartado 5.")

    page(14,"Anexo D · Historial y reproducción")
    table([["Fase","Commit base de evidencia","Producto local"],
      ["F00","d0991ce","Entorno y seguimiento"],
      ["F01","ae47cce","Requisitos y planificación"],
      ["F02","bb64dbe","Diseño y contratos"],
      ["F03","5601a03","Inicialización y humo HTTP"],
      ["F04","38ca0ca","Acceso y usuarios"],
      ["F05","051018d","Inventario y filtros"],
      ["F06","c106739","Solicitudes y propiedad"],
      ["F07","5ebf1d4","Decisiones y reservas"],
      ["F08","8958da7","Entrega y ampliación"],
      ["F09","62b339c","Retorno atómico"],
      ["F10A","626d697","Taller y bajas"],
      ["F10B","9f02bf9","Reportes"],
      ["F11A","a519882","Copias y recuperación"],
      ["F11B","9665dcb","Regresión, navegador y carga"]],[18,31,51])
    para("El historial corresponde al clon local. F12 consolida el documento y los artefactos. El informe de cierre y los informes de cada versión se encuentran en docs/fases. La matriz relaciona casos con los requisitos.")
    para("Con Chrome instalado, ejecutar npm run ui y npm run load después de npm run check. Los resultados se regeneran con datos sintéticos. Las muestras de referencia están en docs/evidencias/carga.json. La recuperación y los incidentes se detallan en docs/OPERACION.md. Las fuentes de los diagramas se conservan en docs/DISENO.md y tools/informe.py.")

for final in (False,True):
    errors=[]
    n=0
    stream=BytesIO()
    c=Canvas(stream,pagesize=A4,invariant=1)
    c.setTitle("PcLabTracker | Proyecto integrador")
    c.setAuthor("PcLabTracker")
    content()
    if y<M-12:
        errors.append((n,round(M-y)))
    c.save()
if errors:
    raise ValueError(("Desbordamiento",errors))
pdf=PdfReader(stream)
assert len(pdf.pages)==n
for i,number in starts.items():
    assert len(pdf.pages[number-1].extract_text())>100
print("Páginas", n, "Índice", starts)
file.write_bytes(stream.getvalue())
