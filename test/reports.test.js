import test from "node:test";
import assert from "node:assert/strict";
import { fixture } from "./fixture.js";
import { add, lend } from "./data.js";
import { today, plus } from "../server/time.js";

test("R10 conteos y rango inclusivo solo administrativo", async (t) => {
  const { login, db } = await fixture(t);
  const a = await login("admin"),
    s = await login("solicitante"),
    tech = await login("tecnico");
  await s("reports", undefined, 403);
  await tech("reports", undefined, 403);
  await add(a);
  const id = await lend(a, s, await add(a, "B"));
  await lend(a, s, await add(a, "C"));
  await a("equipment/" + (await add(a, "D")) + "/service", { note: "Prueba" });
  await a("equipment/" + (await add(a, "E")) + "/retire", { note: "Prueba" });
  const day = today(),
    yesterday = plus(day, -1);
  db.prepare("UPDATE loans SET deadline=? WHERE id=?").run(yesterday, id);
  const report = await a("reports?from=" + day + "&to=" + day);
  assert.deepEqual(report.counts, {
    disponible: 1,
    prestado: 2,
    mantenimiento: 1,
    baja: 1,
  });
  assert.equal(report.active.length, 2);
  assert.equal(report.overdue, 1);
  assert.equal(report.active[0].id, id);
  assert.equal(report.events.length, 15);
  assert.equal(
    (await a("reports?from=" + yesterday + "&to=" + yesterday)).events.length,
    0,
  );
  await a("reports?from=" + day + "&to=" + yesterday, undefined, 400);
  await a("reports?to=2025-02-29", undefined, 400);
});
