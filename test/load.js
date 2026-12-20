import { sandbox } from "./browser.js";
import { atomic } from "../server/db.js";
import { stamp } from "../server/time.js";
import { writeFileSync } from "node:fs";
import { monitorEventLoopDelay } from "node:perf_hooks";
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";

await sandbox(async ({ browser, origin, db, password, account }) => {
  const insert = db.prepare(
    "INSERT INTO equipment(id,code,type,brand,model,location,serial,updated) VALUES(?,?,?,?,?,?,?,?)",
  );
  atomic(db, () => {
    for (let i = 0; i < 2000; i++)
      insert.run(
        randomUUID(),
        "PC-" + i,
        "Portátil",
        "Aster",
        "P" + i,
        "Sala " + (i % 2 ? "Norte" : "Sur"),
        "S" + i,
        stamp(),
      );
  });
  const clients = [];
  for (let i = 0; i < 20; i++) {
    const username = "persona" + i;
    account(username, "solicitante");
    const ctx = await browser.newContext({
      viewport: { width: 1280, height: 850 },
    });
    const response = await ctx.request.post(origin + "/api/v1/login", {
      headers: { origin },
      data: { username, password },
    });
    assert.equal(response.status(), 200);
    const page = await ctx.newPage();
    clients.push({ page, ctx });
  }
  await Promise.all(
    clients.map(async ({ page }) => {
      await page.goto(origin);
      await page.getByText(/2000 equipos/).waitFor();
    }),
  );
  const delay = monitorEventLoopDelay({ resolution: 10 });
  delay.enable();
  const cpu = process.cpuUsage();
  const result = {
    browser: browser.version(),
    node: process.version,
    equipment: 2000,
    clients: 20,
  };
  for (const channel of ["api", "ui"]) {
    const samples = [];
    const start = performance.now();
    for (let round = 0; round < 5; round++) {
      const target = round % 2 ? "Sala Sur" : "Sala Norte";
      const row = await Promise.all(
        clients.map(async ({ page }) => {
          try {
            return await page.evaluate(
              async ({ channel, target }) => {
                if (channel === "api") {
                  const begin = performance.now();
                  const payload = await (
                    await fetch(
                      "/api/v1/equipment?location=" +
                        encodeURIComponent(target),
                    )
                  ).json();
                  if (
                    payload.total !== 1000 ||
                    payload.items[0].location !== target
                  )
                    throw Error();
                  return performance.now() - begin;
                }
                const input = document.querySelector("input[name=location]");
                input.value = target;
                input.dispatchEvent(new Event("input", { bubbles: true }));
                const start = performance.now();
                input.form.requestSubmit();
                return await new Promise((resolve) => {
                  const timeout = setTimeout(() => resolve(null), 12000);
                  function poll() {
                    const visible = document.querySelector("article p");
                    if (
                      document.querySelector('p[aria-live="polite"]')?.textContent.includes("1000 equipos") &&
                      visible?.textContent === target &&
                      visible.getBoundingClientRect().height > 0
                    ) {
                      requestAnimationFrame(() =>
                        requestAnimationFrame(() => {
                          clearTimeout(timeout);
                          resolve(performance.now() - start);
                        }),
                      );
                    } else if (performance.now() - start < 12000)
                      requestAnimationFrame(poll);
                  }
                  poll();
                });
              },
              { channel, target },
            );
          } catch {
            return null;
          }
        }),
      );
      samples.push(
        ...row.map((v) => (v === null ? null : Math.round(v * 100) / 100)),
      );
    }
    const sorted = samples.map((v) => v ?? Infinity).sort((a, b) => a - b);
    const stats = {
      n: samples.length,
      durationMs: Math.round(performance.now() - start),
      errors: samples.filter((v) => v === null).length,
      p95: sorted[94],
      within: samples.filter((v) => v !== null && v <= 3000).length,
    };
    console.log(channel, stats);
    result[channel] = { ...stats, samples };
  }
  delay.disable();
  result.nodeProcess = {
    cpuMicroseconds: process.cpuUsage(cpu),
    rssBytes: process.memoryUsage().rss,
    loopP95ms: delay.percentile(95) / 1e6,
  };
  console.log(result.nodeProcess);
  writeFileSync(
    "docs/evidencias/carga.json",
    JSON.stringify(result, null, 2) + "\n",
  );
  assert.ok(
    result.ui.within >= 95 && result.ui.errors === 0 && result.api.errors === 0,
  );
});
