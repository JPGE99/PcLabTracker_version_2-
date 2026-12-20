import { Worker } from "node:worker_threads";
import { once } from "node:events";
import { join } from "node:path";

export async function race(dir, requests) {
  const gate = new SharedArrayBuffer(4);
  const workers = requests.map(
    (req) =>
      new Worker(new URL("./competitor.js", import.meta.url), {
        workerData: { gate, path: join(dir, "lab.sqlite"), req },
      }),
  );
  try {
    await Promise.all(workers.map((w) => once(w, "message")));
    const results = workers.map((w) => once(w, "message"));
    Atomics.store(new Int32Array(gate), 0, 1);
    Atomics.notify(new Int32Array(gate), 0);
    return (await Promise.all(results)).flat().sort();
  } finally {
    await Promise.all(workers.map((w) => w.terminate()));
  }
}
