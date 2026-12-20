import test from "node:test";
import assert from "node:assert/strict";
import { fixture } from "./fixture.js";
import { add, ask, reserve } from "./data.js";

test("S06 decisiones auditadas y exclusión", async (t) => {
  const { login, db } = await fixture(t);
  const a = await login("admin"),
    s = await login("solicitante"),
    tech = await login("tecnico");
  const e = await add(a);
  const first = "requests/" + (await ask(s, e));
  await s(first + "/approve", {}, 403);
  await tech(first + "/reject", {}, 403);
  db.prepare("UPDATE equipment SET retired=1 WHERE id=?").run(e);
  await a(first + "/approve", {}, 409);
  db.prepare("UPDATE equipment SET retired=0 WHERE id=?").run(e);
  await a(first + "/reject", {});
  await a(first + "/approve", {}, 409);
  assert.equal((await s("requests"))[0].status, "rechazada");
  const second = "requests/" + (await reserve(a, s, e));
  const row = (await s("equipment")).items[0];
  assert.equal(row.available, 0);
  assert.equal(row.occupation, "reservado");
  await s(second + "/cancel", {}, 409);
  await a(second + "/cancel", {});
  await a(second + "/cancel", {}, 409);
  assert.equal((await s("equipment")).available, 1);
  const events = db
    .prepare("SELECT * FROM events WHERE action LIKE 'Solicitud %' ORDER BY id")
    .all();
  assert.deepEqual(
    events.map((r) => r.action),
    ["Solicitud rechazada", "Solicitud aprobada", "Solicitud cancelada"],
  );
  assert.ok(events.every((r) => r.actor === 1 && /[+-]\d\d:\d\d$/.test(r.at)));
});
