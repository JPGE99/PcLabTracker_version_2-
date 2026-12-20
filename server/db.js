import { DatabaseSync } from "node:sqlite";
import { mkdirSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

export function atomic(db, action) {
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = action();
    db.exec("COMMIT");
    return result;
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}

export function open(dir) {
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(join(dir, "lab.sqlite"));
  db.exec(
    "PRAGMA foreign_keys=ON; PRAGMA busy_timeout=500; PRAGMA journal_mode=WAL;",
  );
  const folder = new URL("./migrations/", import.meta.url);
  atomic(db, () => {
    db.exec(
      "CREATE TABLE IF NOT EXISTS migrations(name TEXT PRIMARY KEY) STRICT",
    );
    for (const file of readdirSync(folder)
      .filter((f) => f.endsWith(".sql"))
      .sort()) {
      if (db.prepare("SELECT 1 FROM migrations WHERE name=?").get(file))
        continue;
      db.exec(readFileSync(new URL(file, folder), "utf8"));
      db.prepare("INSERT INTO migrations VALUES(?)").run(file);
    }
  });
  return db;
}
