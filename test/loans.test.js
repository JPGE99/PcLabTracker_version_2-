import test from "node:test";
import assert from "node:assert/strict";
import { fixture } from "./fixture.js";
import { add, ask, reserve, lend } from "./data.js";
import { race } from "./race.js";
import { today, plus } from "../server/time.js";

test("L01 L07 L08 entrega concurrente, préstamo propio y estimación", async (t) => {
  const { login, db, dir } = await fixture(t);
  const a = await login("admin"),
    s = await login("solicitante"),
    o = await login("otro");
  const e = await add(a);
  const id = await ask(s, e),
    path = "requests/" + id;
  await a(path + "/deliver", { days: 7 }, 409);
  await a(path + "/approve", {});
  await s(path + "/deliver", { days: 7 }, 403);
  for (const days of [0, 8, 1.5, "7"])
    await a(path + "/deliver", { days }, 400);
  assert.equal((await s("equipment")).estimate, null);
  const req = { params: { id }, user: { id: 1 }, body: { days: 7 } };
  assert.deepEqual(await race(dir, [req, req]), [201, 409]);
  assert.equal(
    db.prepare("SELECT count(*) n FROM loans WHERE returned IS NULL").get().n,
    1,
  );
  assert.equal((await s("requests"))[0].status, "entregada");
  assert.equal((await o("loans")).length, 0);
  const l = (await s("loans"))[0];
  assert.ok(!("username" in l) && !("code" in l));
  assert.equal(l.due, plus(today(), 6));
  assert.equal((await s("equipment")).estimate, l.due);
  await a(path + "/cancel", {}, 409);
  await a("loans/" + l.id + "/extend", { days: 1 });
  assert.equal((await o("equipment")).estimate, plus(today(), 7));
  const e2 = await add(a, "PC-2");
  assert.equal((await o("equipment")).estimate, null);
  await lend(a, s, e2, 2);
  assert.equal((await o("equipment")).estimate, plus(today(), 1));
});

test("L02 calendario, máximo, vencimiento y ampliación única", async (t) => {
  assert.equal(plus("2028-02-28", 1), "2028-02-29");
  assert.equal(plus("2026-12-31", 1), "2027-01-01");
  const { login, db } = await fixture(t);
  const a = await login("admin"),
    s = await login("solicitante");
  const id = await lend(a, s, await add(a), 1);
  assert.equal((await s("loans"))[0].due, today());
  assert.equal((await s("equipment")).estimate, null);
  const path = "loans/" + id + "/extend";
  await s(path, { days: 1 }, 403);
  for (const days of [0, 8, 1.5, null]) await a(path, { days }, 400);
  db.prepare("UPDATE loans SET deadline=? WHERE id=?").run(
    plus(today(), -2),
    id,
  );
  assert.equal((await s("loans"))[0].overdue, 1);
  assert.equal((await a(path, { days: 7 })).due, plus(today(), 5));
  await a(path, { days: 1 }, 409);
  assert.equal((await s("loans"))[0].due, plus(today(), 5));
});
