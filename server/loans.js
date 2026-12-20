import { beginService } from "./service.js";
import { atomic } from "./db.js";
import {
  admin,
  body,
  circulation,
  found,
  string,
  requireThat,
  validState,
} from "./core.js";
import { event, plus, stamp, today } from "./time.js";
import { change, requireActiveRequester } from "./requests.js";

function duration(req) {
  const { days } = body(req, "days");
  requireThat(
    Number.isInteger(days) && days >= 1 && days <= 7,
    400,
    "El plazo debe ser de 1 a 7 días enteros.",
  );
  return days;
}

export function deliver(db, req) {
  return atomic(db, () => {
    const days = duration(req);
    const r = found(
      db.prepare("SELECT * FROM requests WHERE id=?").get(req.params.id),
    );
    validState(
      r.status === "aprobada" &&
        db.prepare("SELECT state FROM catalog WHERE id=?").get(r.equipment)
          .state === "disponible",
    );
    requireActiveRequester(db, r.user);
    const at = stamp(),
      due = plus(at.slice(0, 10), days - 1);
    change(db, req, r, "entregada");
    const id = db
      .prepare(
        "INSERT INTO loans(request,equipment,delivered,deadline) VALUES(?,?,?,?)",
      )
      .run(r.id, r.equipment, at, due).lastInsertRowid;
    event(db, req, r.equipment, "Entrega", id, due);
    return { id, due };
  });
}

export function active(db, id) {
  const loan = found(db.prepare("SELECT * FROM loans WHERE id=?").get(id));
  validState(!loan.returned);
  return loan;
}

export function loans(api, db) {
  api.post("/requests/:id/deliver", admin, (req, res) =>
    res.status(201).json(deliver(db, req)),
  );
  api.get("/loans", circulation, (req, res) => {
    const admin = req.user.role === "admin";
    res.json(
      db
        .prepare(
          `SELECT l.id,l.request,l.delivered,l.deadline,l.due,l.extra,l.returned,
 (l.returned IS NULL AND l.due<?) overdue,e.brand,e.model,e.type${admin ? ",e.code,u.username,l.condition" : ""}
 FROM loans l JOIN requests r ON r.id=l.request JOIN users u ON u.id=r.user JOIN equipment e ON e.id=l.equipment
 WHERE ? OR r.user=? ORDER BY l.returned IS NULL DESC,l.id DESC`,
        )
        .all(today(), Number(admin), req.user.id),
    );
  });
  api.post("/loans/:id/extend", admin, (req, res) => {
    const days = duration(req);
    const due = atomic(db, () => {
      const l = active(db, req.params.id);
      validState(!l.extra);
      db.prepare("UPDATE loans SET extra=? WHERE id=?").run(days, l.id);
      const limit = plus(l.deadline, days);
      event(db, req, l.equipment, "Ampliación", l.id, limit);
      return limit;
    });
    res.json({ due });
  });
  api.post("/loans/:id/return", admin, (req, res) => {
    const data = body(req, "condition", "damaged");
    const note = string(data.condition, 500);
    requireThat(typeof data.damaged === "boolean");
    atomic(db, () => {
      const l = active(db, req.params.id);
      db.prepare("UPDATE loans SET returned=?,condition=? WHERE id=?").run(
        stamp(),
        note,
        l.id,
      );
      event(db, req, l.equipment, "Devolución", l.id, note);
      if (data.damaged) beginService(db, req, l.equipment, note);
    });
    res.json({ ok: true });
  });
}
