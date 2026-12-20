import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { fixture } from "./fixture.js";
import { enroll } from "../server/access.js";
import { open } from "../server/db.js";
import { mkdtempSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

test("A04 alta inicial única, alta posterior y perfiles", async (t) => {
  const db = open(mkdtempSync(join(tmpdir(), "plt-")));
  const input = { username: "jefe", role: "admin", password: randomUUID() };
  await enroll(db, input, true);
  assert.notEqual(
    db.prepare("SELECT hash FROM users").get().hash,
    input.password,
  );
  await assert.rejects(enroll(db, input, true));
  db.close();
  const { login, agent } = await fixture(t);
  const a = await login("admin");
  await a("users", input, 201);
  await a("users", input, 409);
  await a("users", { ...input, role: "root" }, 400);
  await a("users", { ...input, password: "é".repeat(37) }, 400);
  assert.ok((await a("users")).every((u) => !("hash" in u)));
  for (const role of ["solicitante", "tecnico"]) {
    const c = await login(role);
    await c("users", input, 403);
    await c("users", undefined, 403);
  }
  await agent()("login", {
    username: input.username,
    password: input.password,
  });
});

test("A01 sesión, origen, CSRF, rotación, caducidad y límite", async (t) => {
  const { agent, login, sessions, password } = await fixture(t);
  const c = agent(),
    input = { username: "admin", password };
  await c("users", undefined, 401);
  await c("login", input, 403, { origin: "https://otro.test" });
  await c("login", { ...input, password: randomUUID() }, 401);
  await c("login", input);
  const old = c.headers.cookie;
  await c("login", input);
  assert.notEqual(c.headers.cookie, old);
  await c("session", undefined, 401, { cookie: old });
  await c("logout", {}, 403, { "x-csrf-token": "" });
  await c("logout", {});
  await c("session", undefined, 401);
  for (const field of ["created", "seen"]) {
    const u = await login("admin");
    sessions.exec("UPDATE sessions SET " + field + "=0");
    await u("session", undefined, 401);
  }
  for (let i = 0; i < 9; i++) await c("login", {}, 400);
  await c("login", input, 429);
});
