import { mkdtempSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import { create } from "../server/app.js";
import assert from "node:assert/strict";

export async function fixture(t, dir = mkdtempSync(join(tmpdir(), "plt-"))) {
  const origin = "https://lab.test";
  const lab = create({ dir, origin });
  const password = randomUUID();
  const hash = await bcrypt.hash(password, 4);
  for (const name of ["admin", "solicitante", "tecnico", "otro"]) {
    lab.db
      .prepare("INSERT OR IGNORE INTO users(username,role,hash) VALUES(?,?,?)")
      .run(name, name === "otro" ? "solicitante" : name, hash);
  }
  const server = lab.app.listen(0, "127.0.0.1");
  await new Promise((r) => server.once("listening", r));
  const base = "http://127.0.0.1:" + server.address().port + "/api/v1/";
  t.after(() => {
    server.close();
    lab.close();
  });
  const agent = () => {
    const headers = { "content-type": "application/json", origin };
    async function call(path, data, status = 200, extra = {}) {
      const r = await fetch(base + path, {
        headers: { ...headers, ...extra },
        method:
          data === undefined
            ? "GET"
            : path.startsWith("equipment/") && !path.slice(10).includes("/")
              ? "PUT"
              : "POST",
        body: JSON.stringify(data),
      });
      const json = await r.json();
      assert.equal(
        r.status,
        status,
        path + " " + r.status + " " + (json.error || ""),
      );
      if (path === "login" && r.ok) {
        const cookie = r.headers.get("set-cookie");
        assert.match(cookie, /HttpOnly; Secure; SameSite=Strict/);
        headers.cookie = cookie.split(";")[0];
        headers["x-csrf-token"] = json.csrf;
      }
      return json;
    }
    return Object.assign(call, { headers });
  };
  async function login(username) {
    const c = agent();
    await c("login", { username, password });
    return c;
  }
  return { ...lab, agent, login, password, dir, base };
}
