import { admin, requireThat } from "./core.js";
import { civil, today } from "./time.js";

export function reports(api, db) {
  api.get("/reports", admin, (req, res) => {
    const date = today(),
      from = civil(req.query.from ?? date),
      to = civil(req.query.to ?? date);
    requireThat(
      from <= to,
      400,
      "El inicio debe ser anterior o igual al final.",
    );
    const counts = { disponible: 0, prestado: 0, mantenimiento: 0, baja: 0 };
    for (const row of db
      .prepare("SELECT state,count(*) total FROM catalog GROUP BY state")
      .all())
      counts[row.state] = row.total;
    const active = db
      .prepare(
        `SELECT l.id,e.code,u.username,l.due,l.due<? overdue FROM loans l
 JOIN requests r ON l.request=r.id JOIN users u ON u.id=r.user JOIN equipment e ON l.equipment=e.id
 WHERE l.returned IS NULL ORDER BY l.due,l.id`,
      )
      .all(date);
    const events = db
      .prepare(
        `SELECT v.id,v.action,v.at,v.note,v.ref,u.username,e.code FROM events v
 JOIN users u ON v.actor=u.id JOIN equipment e ON e.id=v.equipment
 WHERE v.at>=? AND v.at<? ORDER BY v.id DESC`,
      )
      .all(from, to + "T24");
    res.json({
      from,
      to,
      counts,
      active,
      overdue: active.filter((l) => l.overdue).length,
      events,
    });
  });
}
