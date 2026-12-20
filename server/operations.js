import { snapshot, restore } from "./backup.js";
import { DatabaseSync } from "node:sqlite";
import { join } from "node:path";
const [action, file, dir] = process.argv.slice(2);
try {
  if (action === "backup") {
    const db = new DatabaseSync(
      join(process.env.DATA_DIR || "data", "lab.sqlite"),
      { readOnly: true },
    );
    try {
      console.log(await snapshot(db, process.env.BACKUP_DIR || "backups"));
    } finally {
      db.close();
    }
  } else if (action === "restore" && file && dir) {
    await restore(file, dir);
    console.log("Restauración verificada en directorio nuevo.");
  } else throw Error();
} catch {
  console.error(
    "Operación fallida. Verifica argumentos, integridad, permisos y destino nuevo.",
  );
  process.exitCode = 1;
}
