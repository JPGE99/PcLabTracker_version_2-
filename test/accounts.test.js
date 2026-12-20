import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync, mkdtempSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { fixture } from "./fixture.js";
import { add, ask, lend, reserve } from "./data.js";

test("A05 baja y reactivación, autorización, auditoría y revocación de todas las sesiones", async (t) => {
  const { login, agent, password, db } = await fixture(t);
  const a = await login("admin"),
    s = await login("solicitante"),
    tech = await login("tecnico"),
    other = await login("tecnico");
  const users = await a("users");
  assert.ok(
    users.every((u) => u.active && !("hash" in u) && !("version" in u)),
  );
  const path = (name) => "users/" + users.find((u) => u.username === name).id;
  const base = path("tecnico");
  await a(path("admin") + "/deactivate", {}, 409);
  await a("users/99/deactivate", {}, 404);
  await a("users/0/deactivate", {}, 400);
  await s(base + "/deactivate", {}, 403);
  await tech(path("solicitante") + "/deactivate", {}, 403);
  await a(base + "/deactivate", {}, 403, { "x-csrf-token": "" });
  await a(base + "/deactivate", { active: true }, 400);
  await a(base + "/deactivate", {});
  await a(base + "/deactivate", {}, 409);
  await tech("maintenance", undefined, 401);
  await agent()("login", { username: "tecnico", password }, 401);
  await s(base + "/reactivate", {}, 403);
  await a(base + "/reactivate", {});
  await other("session", undefined, 401);
  await (
    await login("tecnico")
  )("maintenance");
  const history = db.prepare("SELECT * FROM account_changes ORDER BY id").all();
  assert.deepEqual(
    history.map((r) => r.active),
    [0, 1],
  );
  assert.ok(history.every((r) => r.actor === 1 && r.target === 3 && r.at));
  await a("users", { username: "respaldo", role: "admin", password }, 201);
  const backup = await login("respaldo");
  await backup(path("admin") + "/deactivate", {});
  await a("users", undefined, 401);
  await backup(path("admin") + "/reactivate", {});
});

test("A06 baja del solicitante conserva movimientos, permite devolución y bloquea nuevas entregas", async (t) => {
  const { login, db } = await fixture(t);
  const a = await login("admin"),
    s = await login("solicitante");
  const loan = await lend(a, s, await add(a));
  const pending = await ask(s, await add(a, "B"));
  const approved = await reserve(a, s, await add(a, "C"));
  await a("users/2/deactivate", {});
  await s("requests", undefined, 401);
  await a("requests/" + pending + "/approve", {}, 409);
  await a("requests/" + approved + "/deliver", { days: 1 }, 409);
  assert.equal((await a("requests")).length, 3);
  assert.equal((await a("loans"))[0].returned, null);
  await a("loans/" + loan + "/return", {
    condition: "Buen estado",
    damaged: false,
  });
  await a("requests/" + approved + "/cancel", {});
  await a("users/2/reactivate", {});
  await a("requests/" + pending + "/approve", {});
  const restored = await login("solicitante");
  assert.ok((await restored("loans"))[0].returned);
  assert.equal((await restored("requests")).length, 3);
  assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
});

test("A07 actualización desde esquema 002 conserva cuentas y sesiones previas", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "plt-old-"));
  const db = new DatabaseSync(join(dir, "lab.sqlite"));
  db.exec("CREATE TABLE migrations(name TEXT PRIMARY KEY) STRICT");
  for (const file of ["001.sql", "002.sql"]) {
    db.exec(
      readFileSync(
        new URL("../server/migrations/" + file, import.meta.url),
        "utf8",
      ),
    );
    db.prepare("INSERT INTO migrations VALUES(?)").run(file);
  }
  db.exec(
    "INSERT INTO users(username,hash,role) VALUES('previo','no-utilizable','tecnico')",
  );
  db.close();
  const sessions = new DatabaseSync(join(dir, "sessions.sqlite"));
  sessions.exec(
    "CREATE TABLE sessions(sid TEXT PRIMARY KEY, user INTEGER NOT NULL, csrf TEXT NOT NULL, created INTEGER NOT NULL, seen INTEGER NOT NULL) STRICT",
  );
  sessions
    .prepare("INSERT INTO sessions VALUES(?,?,?,?,?)")
    .run("ejemplo", 1, "sintetico", Date.now(), Date.now());
  sessions.close();
  const lab = await fixture(t, dir);
  const a = await lab.login("admin");
  const legacy = (await a("users")).find((u) => u.username === "previo");
  assert.equal(legacy.active, true);
  assert.equal(
    lab.sessions.prepare("SELECT version FROM sessions WHERE user=1").get()
      .version,
    0,
  );
  await a("users/1/deactivate", {});
  const reopened = new DatabaseSync(join(dir, "lab.sqlite"), {
    readOnly: true,
  });
  assert.equal(
    reopened.prepare("SELECT active FROM users WHERE id=1").get().active,
    0,
  );
  reopened.close();
});
