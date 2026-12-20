import { randomBytes, createHash } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { join } from "node:path";
import bcrypt from "bcryptjs";
import { admin, body, found, string, requireThat, validState } from "./core.js";
import { stamp } from "./time.js";
import { atomic } from "./db.js";

const secret = () => randomBytes(32).toString("hex");
const digest = (id) => createHash("sha256").update(id).digest("hex");
const dummy = bcrypt.hashSync(secret(), 12);
const idle = 30 * 60000,
  absolute = 8 * 3600000;

function credentials(input) {
  const name = string(input.username, 48).toLowerCase();
  requireThat(
    /^[a-z0-9._-]{3,48}$/.test(name),
    400,
    "Usuario de 3 a 48 caracteres, sin espacios.",
  );
  const pass = input.password;
  requireThat(
    typeof pass === "string" &&
      pass.trim().length >= 12 &&
      Buffer.byteLength(pass) <= 72 &&
      !pass.includes("\0"),
    400,
    "Usa al menos 12 caracteres y hasta 72 bytes.",
  );
  return [name, pass];
}

function currentUser(db, id, version) {
  return db
    .prepare(
      "SELECT id,username,role,version FROM users WHERE id=? AND active=1 AND version=?",
    )
    .get(id, version);
}

function verifyAdmin(db, actor) {
  requireThat(
    currentUser(db, actor.id, actor.version)?.role === "admin",
    401,
    "Sesión inválida.",
  );
}

export async function enroll(db, input, initial = false, actor = null) {
  const [name, pass] = credentials(input);
  requireThat(["admin", "tecnico", "solicitante"].includes(input.role));
  const hash = await bcrypt.hash(pass, 12);
  return atomic(db, () => {
    if (initial)
      validState(
        input.role === "admin" && !db.prepare("SELECT 1 FROM users").get(),
      );
    else verifyAdmin(db, actor);
    db.prepare("INSERT INTO users(username,hash,role) VALUES(?,?,?)").run(
      name,
      hash,
      input.role,
    );
    return { username: name, role: input.role };
  });
}

export function access(api, db, dir, origin) {
  const store = new DatabaseSync(join(dir, "sessions.sqlite"));
  store.exec(
    "CREATE TABLE IF NOT EXISTS sessions (sid TEXT PRIMARY KEY, user INTEGER NOT NULL, csrf TEXT NOT NULL, created INTEGER NOT NULL, seen INTEGER NOT NULL) STRICT",
  );
  // Existing sessions and users start at version zero. A change revokes old cookies permanently.
  if (
    !store
      .prepare("PRAGMA table_info(sessions)")
      .all()
      .some((col) => col.name === "version")
  ) {
    store.exec(
      "ALTER TABLE sessions ADD COLUMN version INTEGER NOT NULL DEFAULT 0",
    );
  }
  const secure = origin.startsWith("https://");
  const key = secure ? "__Host-plt" : "plt";
  const options = { httpOnly: true, secure, sameSite: "strict", path: "/" };
  const attempts = new Map();
  const expire = () =>
    store
      .prepare("DELETE FROM sessions WHERE seen<=? OR created<=?")
      .run(Date.now() - idle, Date.now() - absolute);
  expire();
  api.use((req, res, next) => {
    req.sid = digest(
      (req.get("cookie") || "")
        .split(/;\s*/)
        .find((c) => c.startsWith(key + "="))
        ?.slice(key.length + 1) || "",
    );
    if (!["GET", "HEAD"].includes(req.method)) {
      requireThat(req.get("origin") === origin, 403, "Origen no permitido.");
      requireThat(req.is("application/json"), 415, "Se requiere JSON.");
    }
    next();
  });
  api.post("/login", async (req, res) => {
    const now = Date.now(),
      ip = req.ip;
    const recent = (attempts.get(ip) || []).filter((t) => t.time > now - 60000);
    requireThat(
      recent.length < 10,
      429,
      "Espera un minuto antes de reintentar.",
    );
    const attempted = { time: now };
    recent.push(attempted);
    attempts.set(ip, recent);
    const [name, pass] = credentials(body(req, "username", "password"));
    const user = db.prepare("SELECT * FROM users WHERE username=?").get(name);
    const matches = await bcrypt.compare(pass, user?.hash || dummy);
    requireThat(
      matches && user && user.active && currentUser(db, user.id, user.version),
      401,
      "Usuario o contraseña incorrectos.",
    );
    attempts.set(
      ip,
      attempts.get(ip).filter((t) => t !== attempted),
    );
    expire();
    const token = secret(),
      csrf = secret();
    store.prepare("DELETE FROM sessions WHERE sid=?").run(req.sid);
    store
      .prepare(
        "INSERT INTO sessions(sid,user,csrf,created,seen,version) VALUES(?,?,?,?,?,?)",
      )
      .run(digest(token), user.id, csrf, now, now, user.version);
    res
      .cookie(key, token, options)
      .json({ username: user.username, role: user.role, csrf });
  });
  api.use((req, res, next) => {
    const s = store.prepare("SELECT * FROM sessions WHERE sid=?").get(req.sid);
    const now = Date.now();
    if (!s || now - s.seen >= idle || now - s.created >= absolute) {
      store.prepare("DELETE FROM sessions WHERE sid=?").run(req.sid);
      requireThat(false, 401, "Inicia sesión para continuar.");
    }
    const user = currentUser(db, s.user, s.version);
    if (!user) {
      store.prepare("DELETE FROM sessions WHERE sid=?").run(req.sid);
      requireThat(false, 401, "Sesión inválida.");
    }
    if (!["HEAD", "GET"].includes(req.method))
      requireThat(
        req.get("x-csrf-token") === s.csrf,
        403,
        "Actualiza la sesión.",
      );
    store.prepare("UPDATE sessions SET seen=? WHERE sid=?").run(now, req.sid);
    req.user = user;
    req.csrf = s.csrf;
    next();
  });
  api.get("/session", (req, res) =>
    res.json({
      username: req.user.username,
      role: req.user.role,
      csrf: req.csrf,
    }),
  );
  api.post("/logout", (req, res) => {
    store.prepare("DELETE FROM sessions WHERE sid=?").run(req.sid);
    res.clearCookie(key, options).json({ ok: true });
  });
  api.get("/users", admin, (req, res) =>
    res.json(
      db
        .prepare("SELECT id,username,role,active FROM users ORDER BY username")
        .all()
        .map((row) => ({ ...row, active: Boolean(row.active) })),
    ),
  );
  api.post("/users", admin, async (req, res) =>
    res
      .status(201)
      .json(
        await enroll(
          db,
          body(req, "username", "password", "role"),
          false,
          req.user,
        ),
      ),
  );
  for (const [action, active] of [
    ["deactivate", 0],
    ["reactivate", 1],
  ]) {
    api.post("/users/:id/" + action, admin, (req, res) => {
      body(req);
      requireThat(/^[1-9]\d*$/.test(req.params.id));
      atomic(db, () => {
        verifyAdmin(db, req.user);
        const target = found(
          db
            .prepare("SELECT id,active FROM users WHERE id=?")
            .get(req.params.id),
        );
        requireThat(
          target.id !== req.user.id,
          409,
          "No puedes dar de baja tu propia cuenta.",
        );
        requireThat(
          target.active !== active,
          409,
          "La cuenta ya tiene ese estado. Actualiza la lista.",
        );
        db.prepare(
          "UPDATE users SET active=?,version=version+1 WHERE id=?",
        ).run(active, target.id);
        db.prepare(
          "INSERT INTO account_changes(target,actor,active,at) VALUES(?,?,?,?)",
        ).run(target.id, req.user.id, active, stamp());
      });
      res.json({ ok: true });
    });
  }
  return store;
}
