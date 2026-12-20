import { requireThat } from "./core.js";
process.env.TZ = process.env.TZ || "America/Mazatlan";
const pad = (n) => String(n).padStart(2, "0");
export function stamp(now = new Date()) {
  const minutes = -now.getTimezoneOffset();
  const local = new Date(now.valueOf() + minutes * 60000)
    .toISOString()
    .slice(0, -1);
  return (
    local +
    (minutes < 0 ? "-" : "+") +
    pad(Math.floor(Math.abs(minutes) / 60)) +
    ":" +
    pad(Math.abs(minutes) % 60)
  );
}
export const today = () => stamp().slice(0, 10);
export function plus(day, count) {
  const d = new Date(day + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + count);
  return d.toISOString().slice(0, 10);
}
export function civil(day) {
  requireThat(
    typeof day === "string" &&
      /^[1-9]\d{3}-\d\d-\d\d$/.test(day) &&
      Number.isFinite(Date.parse(day)) &&
      plus(day, 0) === day,
    400,
    "Fecha inválida.",
  );
  return day;
}
export function event(db, req, equipment, action, ref = null, note = null) {
  const at = stamp();
  db.prepare(
    "INSERT INTO events(equipment,actor,action,ref,note,at) VALUES(?,?,?,?,?,?)",
  ).run(equipment, req.user.id, action, ref, note, at);
  db.prepare("UPDATE equipment SET updated=? WHERE id=?").run(at, equipment);
}
