import { randomUUID } from "node:crypto";
import { atomic } from "./db.js";
import { admin, body, found, requireThat, string } from "./core.js";
import { stamp, today, plus, event } from "./time.js";

const fields = ["type", "brand", "model", "serial", "location"];
function values(req, create = false) {
  const b = body(req, ...fields, ...(create ? ["code"] : []));
  return fields.map((f) => string(b[f]));
}

export function inventory(api, db) {
  api.post("/equipment", admin, (req, res) => {
    const data = values(req, true);
    const code = string(req.body.code, 40).toUpperCase();
    requireThat(
      /^[A-Z0-9_-]+$/.test(code),
      400,
      "Identificador de hasta 40 letras, números, guiones o guiones bajos.",
    );
    const id = randomUUID();
    atomic(db, () => {
      db.prepare(
        "INSERT INTO equipment(id,code,type,brand,model,serial,location,updated) VALUES(?,?,?,?,?,?,?,?)",
      ).run(id, code, ...data, stamp());
      event(db, req, id, "Alta");
    });
    res.status(201).json({ id });
  });
  api.put("/equipment/:id", admin, (req, res) => {
    const data = values(req);
    atomic(db, () => {
      found(
        db
          .prepare(
            "UPDATE equipment SET type=?,brand=?,model=?,serial=?,location=?,updated=? WHERE id=?",
          )
          .run(...data, stamp(), req.params.id).changes,
      );
      event(db, req, req.params.id, "Edición");
    });
    res.json({ ok: true });
  });
  api.get("/equipment", (req, res) => {
    const limited = req.user.role === "solicitante";
    const q = req.query;
    const filters = limited
      ? ["type", "location"]
      : ["type", "location", "code"];
    requireThat(
      Object.keys(q).every((k) =>
        [...filters, "available", "page"].includes(k),
      ),
    );
    const parts = [limited ? "retired=0" : "1"],
      values = [];
    for (const f of filters)
      if (q[f] !== undefined) {
        parts.push("instr(lower(" + f + "),lower(?))>0");
        values.push(string(q[f]));
      }
    if (q.available !== undefined) {
      requireThat(["0", "1"].includes(q.available));
      parts.push("available=?");
      values.push(Number(q.available));
    }
    const page = q.page ?? "1";
    requireThat(typeof page === "string" && /^[1-9]\d{0,5}$/.test(page));
    const where = " FROM catalog WHERE " + parts.join(" AND ");
    const columns =
      "id,type,location,brand,model,state,available,occupation" +
      (limited ? "" : ",code,serial,updated");
    const date = today();
    const stats = db
      .prepare(
        "SELECT count(*) total,coalesce(sum(available),0) available,min(CASE WHEN due>? THEN due END) estimate" +
          where,
      )
      .get(date, ...values);
    const items = db
      .prepare(
        "SELECT " +
          columns +
          where +
          " ORDER BY type,brand,model,id LIMIT 24 OFFSET ?",
      )
      .all(...values, (Number(page) - 1) * 24);
    res.json({
      ...stats,
      estimate: stats.available ? null : stats.estimate,
      items,
      today: date,
      last: plus(date, 6),
    });
  });
}
