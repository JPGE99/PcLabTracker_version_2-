import { fixture } from "./fixture.js";
import test from "node:test";
import assert from "node:assert/strict";
import { detail, add } from "./data.js";

test("I01 I02 I03 inventario único, inmutable y proyección", async (t) => {
  const { login, db } = await fixture(t);
  const a = await login("admin"),
    s = await login("solicitante"),
    tech = await login("tecnico");
  const id = await add(a);
  await a("equipment", { ...detail, code: "pc-01" }, 409);
  await a("equipment", { ...detail, code: "B", brand: " " }, 400);
  await tech("equipment", { ...detail, code: "B" }, 403);
  await s("equipment/" + id, detail, 403);
  await a("equipment/" + id, { ...detail, code: "C" }, 400);
  db.prepare("UPDATE equipment SET updated='2000-01-01' WHERE id=?").run(id);
  const before = (await a("equipment")).items[0];
  await a("equipment/" + id, { ...detail, model: "Nuevo" });
  const item = (
    await tech("equipment?type=Port&location=aula&code=pc&available=1")
  ).items[0];
  assert.equal(item.model, "Nuevo");
  assert.equal(item.code, before.code);
  assert.ok(item.updated > before.updated);
  const publicItem = (await s("equipment")).items[0];
  assert.ok(!("code" in publicItem) && !("serial" in publicItem));
  await s("equipment?code=PC", undefined, 400);
  await s("equipment?page=0", undefined, 400);
  assert.equal((await s("equipment?available=0")).total, 0);
  db.prepare("UPDATE equipment SET retired=1 WHERE id=?").run(id);
  assert.equal((await s("equipment")).total, 0);
  assert.equal((await tech("equipment")).total, 1);
});
