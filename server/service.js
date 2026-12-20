import { body, found, staff, string, validState, requireThat } from "./core.js";
import { atomic } from "./db.js";
import { change } from "./requests.js";
import { event, stamp } from "./time.js";

export function beginService(db, req, equipment, note) {
  const id = db
    .prepare(
      "INSERT INTO maintenance(equipment,description,started) VALUES(?,?,?)",
    )
    .run(equipment, note, stamp()).lastInsertRowid;
  event(db, req, equipment, "Incidencia", id, note);
}
function transition(db, req, action, note) {
  const id = req.params.id;
  const item = found(db.prepare("SELECT * FROM catalog WHERE id=?").get(id));
  const tech = req.user.role === "tecnico";
  const incident = db
    .prepare("SELECT id FROM maintenance WHERE equipment=? AND closed IS NULL")
    .get(id);
  const close = (result) =>
    db
      .prepare("UPDATE maintenance SET closed=?,result=? WHERE id=?")
      .run(stamp(), result, incident.id);
  validState(item.state !== "prestado");
  if (action === "work" || action === "resolve") {
    requireThat(tech, 403, "Solo soporte documenta intervenciones.");
    validState(incident);
    if (action === "resolve") close(note);
    event(
      db,
      req,
      id,
      action === "work" ? "Intervención" : "Resolución",
      incident.id,
      note,
    );
    return;
  }
  requireThat(
    !tech || action === "service",
    403,
    "Se requiere administración.",
  );
  if (action === "activate") {
    validState(item.retired);
    db.prepare("UPDATE equipment SET retired=0 WHERE id=?").run(id);
    event(db, req, id, "Reactivación", null, note);
    return;
  }
  validState(!item.retired && (action === "retire" || !incident));
  if (item.occupation) {
    requireThat(!tech, 403, "Administración debe liberar el equipo.");
    const pending = db
      .prepare(
        "SELECT * FROM requests WHERE equipment=? AND status IN ('pendiente','aprobada')",
      )
      .get(id);
    change(db, req, pending, "cancelada");
  }
  if (action === "service") return beginService(db, req, id, note);
  if (incident) {
    close("Baja: " + note);
    event(db, req, id, "Cierre por baja", incident.id, note);
  }
  db.prepare("UPDATE equipment SET retired=1 WHERE id=?").run(id);
  event(db, req, id, "Baja", null, note);
}

export function service(api, db) {
  api.get("/maintenance", staff, (req, res) => {
    const rows = db
      .prepare(
        `SELECT m.*,e.code,e.model FROM maintenance m JOIN equipment e ON e.id=m.equipment ORDER BY m.closed IS NULL DESC,m.id DESC`,
      )
      .all();
    const work = db
      .prepare(
        "SELECT ref,at,note FROM events WHERE action='Intervención' ORDER BY id",
      )
      .all();
    const byId = Map.groupBy(work, (w) => w.ref);
    res.json(rows.map((row) => ({ ...row, work: byId.get(row.id) || [] })));
  });
  for (const action of ["service", "work", "resolve", "retire", "activate"]) {
    api.post("/equipment/:id/" + action, staff, (req, res) => {
      const note = string(body(req, "note").note, 500);
      atomic(db, () => transition(db, req, action, note));
      res.json({ ok: true });
    });
  }
}
