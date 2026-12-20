import { backup, DatabaseSync } from "node:sqlite";
import { randomUUID } from "node:crypto";
import { mkdirSync, renameSync, chmodSync } from "node:fs";
import { join } from "node:path";

export const interval = 12 * 3600000;
function verify(db) {
  if (
    db.prepare("PRAGMA integrity_check").get().integrity_check !== "ok" ||
    db.prepare("PRAGMA foreign_key_check").get()
  )
    throw Error("Integridad inválida");
  for (const table of [
    "migrations",
    "users",
    "equipment",
    "requests",
    "loans",
    "maintenance",
    "events",
    "catalog",
  ]) {
    db.prepare("SELECT * FROM " + table + " LIMIT 1").get();
  }
}
function check(path) {
  const file = new DatabaseSync(path, { readOnly: true });
  try {
    verify(file);
  } finally {
    file.close();
  }
}

export async function snapshot(db, dir) {
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const file = join(dir, "plt-" + Date.now() + "-" + randomUUID() + ".sqlite");
  const temp = file + ".partial";
  await backup(db, temp);
  chmodSync(temp, 0o600);
  check(temp);
  renameSync(temp, file);
  return file;
}

export async function restore(file, dir) {
  const source = new DatabaseSync(file, { readOnly: true });
  try {
    verify(source);
    mkdirSync(dir, { mode: 0o700 });
    const target = join(dir, "lab.sqlite");
    await backup(source, target);
    chmodSync(target, 0o600);
    check(target);
  } finally {
    source.close();
  }
}

export function schedule(db, dir, period = interval) {
  let pending;
  function run() {
    if (pending) return;
    pending = snapshot(db, dir)
      .then(() => console.log("Respaldo verificado", new Date().toISOString()))
      .catch(() =>
        console.error(
          "Fallo de respaldo. Revisar permisos, espacio e integridad.",
        ),
      )
      .finally(() => {
        pending = undefined;
      });
  }
  const timer = setInterval(run, period);
  timer.unref();
  run();
  return () => {
    clearInterval(timer);
    return pending;
  };
}
