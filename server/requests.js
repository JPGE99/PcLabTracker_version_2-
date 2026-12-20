import { atomic } from "./db.js";
import {
  body,
  circulation,
  found,
  requireThat,
  roles,
  string,
  validState,
} from "./core.js";
import { civil, event, plus, stamp, today } from "./time.js";

export function requireActiveRequester(db, id) {
  requireThat(
    db
      .prepare(
        "SELECT 1 FROM users WHERE id=? AND active=1 AND role='solicitante'",
      )
      .get(id),
    409,
    "Solicitante de baja. Puedes cancelar la solicitud o reactivar su cuenta.",
  );
}

export function submit(db, req) {
  return atomic(db, () => {
    requireActiveRequester(db, req.user.id);
    const data = body(req, "equipment", "reason", "expected");
    const equipment = string(data.equipment, 36),
      expected = civil(data.expected),
      date = today();
    requireThat(
      expected >= date && expected <= plus(date, 6),
      400,
      "Elige una fecha entre hoy y los siguientes seis días.",
    );
    const item = found(
      db
        .prepare("SELECT available FROM catalog WHERE id=? AND retired=0")
        .get(equipment),
    );
    validState(item.available);
    const id = db
      .prepare(
        "INSERT INTO requests(equipment,user,reason,expected,created) VALUES(?,?,?,?,?)",
      )
      .run(
        equipment,
        req.user.id,
        string(data.reason, 500),
        expected,
        stamp(),
      ).lastInsertRowid;
    event(db, req, equipment, "Solicitud", id);
    return { id };
  });
}
export function change(db, req, r, status) {
  db.prepare("UPDATE requests SET status=? WHERE id=?").run(status, r.id);
  event(db, req, r.equipment, "Solicitud " + status, r.id);
}
export function requests(api, db) {
  api.post("/requests", roles("solicitante"), (req, res) =>
    res.status(201).json(submit(db, req)),
  );
  api.get("/requests", circulation, (req, res) => {
    const admin = req.user.role === "admin";
    res.json(
      db
        .prepare(
          `SELECT r.id,r.expected,r.created,r.status,r.reason,e.type,e.brand,e.model,e.location${admin ? ",u.username,e.code" : ""}
 FROM requests r JOIN equipment e ON e.id=r.equipment JOIN users u ON u.id=r.user
 WHERE ? OR r.user=? ORDER BY r.id DESC`,
        )
        .all(Number(admin), req.user.id),
    );
  });
  for (const [action, status] of Object.entries({
    approve: "aprobada",
    reject: "rechazada",
    cancel: "cancelada",
  })) {
    api.post("/requests/:id/" + action, circulation, (req, res) => {
      const admin = req.user.role === "admin";
      requireThat(
        admin || action === "cancel",
        403,
        "Solo administración puede decidir.",
      );
      body(req);
      atomic(db, () => {
        const r = found(
          db
            .prepare("SELECT * FROM requests WHERE id=? AND (? OR user=?)")
            .get(req.params.id, Number(admin), req.user.id),
        );
        validState(
          r.status === "pendiente" ||
            (action === "cancel" && admin && r.status === "aprobada"),
        );
        if (action === "approve") {
          requireActiveRequester(db, r.user);
          validState(
            db.prepare("SELECT state FROM catalog WHERE id=?").get(r.equipment)
              .state === "disponible",
          );
        }
        change(db, req, r, status);
      });
      res.json({ ok: true });
    });
  }
}
