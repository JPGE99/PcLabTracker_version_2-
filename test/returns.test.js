import test from "node:test";
import assert from "node:assert/strict";
import { fixture } from "./fixture.js";
import { add, lend } from "./data.js";

test("D08 D09 recibir, liberar, revertir y derivar daños", async (t) => {
  const { login, db } = await fixture(t);
  const a = await login("admin"),
    s = await login("solicitante");
  const e = await add(a);
  for (const damaged of [false, true]) {
    const id = await lend(a, s, e);
    assert.ok((await s("equipment")).estimate);
    const path = "loans/" + id + "/return";
    const data = { condition: damaged ? "Carcasa rota" : "Sin daño", damaged };
    await s(path, data, 403);
    await a(path, { ...data, condition: " " }, 400);
    await a(path, { ...data, damaged: "false" }, 400);
    if (damaged) {
      db.exec(
        "CREATE TEMP TRIGGER fail BEFORE INSERT ON maintenance BEGIN SELECT RAISE(ABORT,'test'); END",
      );
      await a(path, data, 409);
      assert.equal((await s("loans"))[0].returned, null);
      assert.equal(
        db
          .prepare("SELECT count(*) n FROM events WHERE action='Devolución'")
          .get().n,
        1,
      );
      db.exec("DROP TRIGGER fail");
    }
    await a(path, data);
    await a(path, data, 409);
    await a("loans/" + id + "/extend", { days: 2 }, 409);
    const catalog = await s("equipment");
    assert.equal(catalog.estimate, null);
    assert.equal(
      catalog.items[0].state,
      damaged ? "mantenimiento" : "disponible",
    );
    assert.equal(catalog.available, Number(!damaged));
    assert.equal((await a("loans"))[0].condition, data.condition);
  }
  assert.equal(
    db.prepare("SELECT description FROM maintenance").get().description,
    "Carcasa rota",
  );
});
