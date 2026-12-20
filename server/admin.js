import { open } from "./db.js";
import { enroll } from "./access.js";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { Problem } from "./core.js";

if (!process.stdin.isTTY)
  throw Error("Se requiere una consola interactiva privada.");
const db = open(process.env.DATA_DIR || "data");
const terminal = createInterface({
  input: process.stdin,
  output: new Writable({
    write(chunk, enc, cb) {
      cb();
    },
  }),
  terminal: true,
  historySize: 0,
});
try {
  if (db.prepare("SELECT 1 FROM users").get()) throw Error();
  console.log(
    "Contraseña de administración (12 caracteres mínimo, entrada oculta)",
  );
  const password = await terminal.question("");
  console.log("Repite la contraseña");
  if ((await terminal.question("")) !== password)
    throw new Problem(400, "Las contraseñas difieren.");
  await enroll(
    db,
    { username: process.argv[2], password, role: "admin" },
    true,
  );
  console.log("Cuenta inicial creada.");
} catch (e) {
  console.error(
    e instanceof Problem
      ? e.message
      : "No se puede provisionar. Comprueba si ya existen cuentas.",
  );
  process.exitCode = 1;
} finally {
  db.close();
  // Some Windows consoles deny restoring cooked mode after successful input.
  // The transaction has already finished. Preserve its result and warn locally.
  terminal.once("error", () => {
    console.error(
      "No se pudo restaurar la entrada. Cierra esta consola antes de continuar.",
    );
    process.exit(process.exitCode ?? 0);
  });
  terminal.close();

}
