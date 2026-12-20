import { schedule } from "./backup.js";
import { create } from "./app.js";
const port = Number(process.env.PORT || 3000);
const origin = process.env.ORIGIN || "http://127.0.0.1:" + port;
const url = new URL(origin);
if (
  url.origin !== origin ||
  !(url.protocol === "https:" || origin === "http://127.0.0.1:" + port)
)
  throw Error("ORIGIN requiere HTTPS o loopback local");
const lab = create({ dir: process.env.DATA_DIR || "data", origin });
const stop = schedule(lab.db, process.env.BACKUP_DIR || "backups");
const server = lab.app.listen(port, "127.0.0.1", () =>
  console.log("PcLabTracker en " + origin),
);
for (const signal of ["SIGINT", "SIGTERM"])
  process.once(signal, () =>
    server.close(async () => {
      await stop();
      lab.close();
    }),
  );
