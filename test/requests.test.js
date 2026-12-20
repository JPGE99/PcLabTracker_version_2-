import test from "node:test";
import assert from "node:assert/strict";
import { fixture } from "./fixture.js";
import { add } from "./data.js";
import { race } from "./race.js";
import { today, plus } from "../server/time.js";

test("S05 solicitudes, propiedad, calendario y dos escritores", async (t) => {
  const { login, db, dir } = await fixture(t);
  const a = await login("admin"),
    s = await login("solicitante"),
    o = await login("otro");
  const equipment = await add(a);
  const input = {
    equipment,
    reason: "Proyecto académico",
    expected: plus(today(), 6),
  };
  for (const expected of ["2026-02-30", plus(today(), -1), plus(today(), 7)])
    await s("requests", { ...input, expected }, 400);
  await a("requests", input, 403);
  await s("requests", { ...input, user: 4 }, 400);
  await s("requests", { ...input, reason: "  " }, 400);
  const { id } = await s("requests", input, 201);
  assert.equal((await s("requests")).length, 1);
  assert.equal((await o("requests")).length, 0);
  await o("requests", input, 409);
  await o("requests/" + id + "/cancel", {}, 404);
  await s("requests/" + id + "/cancel", {});
  assert.equal((await s("equipment")).available, 1);
  const results = await race(
    dir,
    [2, 4].map((id) => ({ user: { id }, body: input })),
  );
  assert.deepEqual(results, [201, 409]);
  assert.equal(
    db.prepare("SELECT count(*) n FROM requests WHERE status='pendiente'").get()
      .n,
    1,
  );
});
