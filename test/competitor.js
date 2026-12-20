import { parentPort, workerData } from "node:worker_threads";
import { DatabaseSync } from "node:sqlite";
import { deliver } from "../server/loans.js";
import { submit } from "../server/requests.js";
const { path, req, gate } = workerData;
const db = new DatabaseSync(path);
db.exec("PRAGMA busy_timeout=2000; PRAGMA foreign_keys=ON");
parentPort.postMessage("ready");
Atomics.wait(new Int32Array(gate), 0, 0);
try {
  if (req.params) deliver(db, req);
  else submit(db, req);
  parentPort.postMessage(201);
} catch (e) {
  parentPort.postMessage(e.status || 500);
} finally {
  db.close();
}
