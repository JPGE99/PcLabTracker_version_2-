import { inventory } from "./inventory.js";
import { requests } from "./requests.js";
import { loans } from "./loans.js";
import { service } from "./service.js";
import { reports } from "./reports.js";
import express from "express";
import { open } from "./db.js";
import { fileURLToPath } from "node:url";

import { Problem } from "./core.js";
import { access } from "./access.js";
export function create({ dir, origin }) {
  const db = open(dir);
  const app = express();
  app.disable("x-powered-by");
  app.use((req, res, next) => {
    res.set({
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
      "Content-Security-Policy":
        "default-src 'self'; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'",
    });
    next();
  });
  const api = express.Router();
  app.use("/api/v1", api);
  api.use((req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
  });
  api.get("/health", (req, res) =>
    res.json({ ok: db.prepare("SELECT 1 AS ready").get().ready === 1 }),
  );
  api.use(express.json({ limit: "16kb" }));
  const sessions = access(api, db, dir, origin);
  inventory(api, db);
  requests(api, db);
  loans(api, db);
  service(api, db);
  reports(api, db);
  api.use((req, res) => res.status(404).json({ error: "Ruta inexistente." }));
  app.use(
    express.static(
      fileURLToPath(new URL("../dist/plt/browser/", import.meta.url)),
    ),
  );
  app.use((err, req, res, next) => {
    if (err instanceof Problem)
      return res.status(err.status).json({ error: err.message });
    if (err.errcode === 5)
      return res
        .status(503)
        .json({ error: "Sistema ocupado. Intenta de nuevo." });
    if ((err.errcode & 255) === 19)
      return res
        .status(409)
        .json({ error: "Datos duplicados o incompatibles." });
    if (err.status >= 400 && err.status < 500)
      return res.status(err.status).json({ error: "Solicitud inválida." });
    res.status(500).json({ error: "No se pudo completar la operación." });
  });
  return {
    app,
    db,
    sessions,
    close() {
      sessions.close();
      db.close();
    },
  };
}
