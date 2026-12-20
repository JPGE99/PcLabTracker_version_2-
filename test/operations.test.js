import test from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import { readdirSync, statSync } from "node:fs";
import { setTimeout as wait } from "node:timers/promises";
import { fixture } from "./fixture.js";
import { add, lend } from "./data.js";
import { snapshot, restore, schedule, interval } from "../server/backup.js";
import { open } from "../server/db.js";
import { create } from "../server/app.js";
import { once } from "node:events";

test("B05 copia consistente, programación y recuperación aislada", async (t) => {
  const { db, login, dir, password } = await fixture(t);
  const a = await login("admin"),
    s = await login("solicitante");
  await lend(a, s, await add(a));
  const out = join(dir, "copies"),
    target = join(dir, "recovered");
  const file = await snapshot(db, out);
  await add(a, "POSTERIOR");
  const start = performance.now();
  await restore(file, target);
  const lab = create({ dir: target, origin: "https://lab.test" });
  const server = lab.app.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => {
    server.close();
    lab.close();
  });
  const url = "http://127.0.0.1:" + server.address().port + "/api/v1/";
  const res = await fetch(url + "login", {
    method: "POST",
    headers: { "content-type": "application/json", origin: "https://lab.test" },
    body: JSON.stringify({ username: "admin", password }),
  });
  const headers = { cookie: res.headers.get("set-cookie").split(";")[0] };
  const loans = await (await fetch(url + "loans", { headers })).json();
  assert.equal(loans.length, 1);
  assert.equal(
    (await (await fetch(url + "equipment", { headers })).json()).total,
    1,
  );
  const ms = performance.now() - start;
  console.log("B05", statSync(file).size, "bytes", ms.toFixed(2), "ms");
  assert.ok(ms < 14400000);
  await assert.rejects(restore(file, target));
  await assert.rejects(restore(join(dir, "sessions.sqlite"), join(dir, "bad")));
  assert.ok(interval <= 86400000);
  const stop = schedule(db, out, 80);
  for (
    let n = 0;
    n < 60 && readdirSync(out).filter((s) => s.endsWith(".sqlite")).length < 3;
    n++
  )
    await wait(50);
  await stop();
  assert.ok(readdirSync(out).filter((s) => s.endsWith(".sqlite")).length >= 3);
});

test("B06 contención acotada sin cambios parciales", async (t) => {
  const { dir, login } = await fixture(t);
  const other = open(dir);
  const a = await login("admin");
  other.exec("BEGIN IMMEDIATE");
  const start = performance.now();
  try {
    await a(
      "equipment",
      {
        type: "PC",
        code: "Z",
        brand: "A",
        model: "1",
        serial: "B",
        location: "Sala",
      },
      503,
    );
    console.log("B06 espera", Math.round(performance.now() - start), "ms");
  } finally {
    other.exec("ROLLBACK");
    other.close();
  }
  assert.equal((await a("equipment")).total, 0);
});
