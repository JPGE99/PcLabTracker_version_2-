import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { create } from "../server/app.js";
import { open } from "../server/db.js";

test("H03 arranque, HTTP y reapertura", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "plt-"));
  const lab = create({ dir, origin: "http://127.0.0.1" });
  const server = lab.app.listen(0, "127.0.0.1");
  await new Promise((r) => server.once("listening", r));
  t.after(() => server.close());
  const url = "http://127.0.0.1:" + server.address().port;
  assert.deepEqual(await (await fetch(url + "/api/v1/health")).json(), {
    ok: true,
  });
  assert.match(await (await fetch(url)).text(), /plt-root/);
  lab.db.exec(
    "INSERT INTO users(username,hash,role) VALUES ('demo','inutilizable','tecnico')",
  );
  lab.close();
  const db = open(dir);
  assert.equal(db.prepare("select username from users").get().username, "demo");
  assert.equal(db.prepare("PRAGMA foreign_keys").get().foreign_keys, 1);
  db.close();
});
