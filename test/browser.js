import { chromium } from "playwright-core";
import { create } from "../server/app.js";
import { mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import bcrypt from "bcryptjs";
import { createServer } from "node:http";

export async function sandbox(run) {
  const server = createServer();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const origin = "http://127.0.0.1:" + server.address().port;
  const lab = create({ dir: mkdtempSync(join(tmpdir(), "plt-web-")), origin });
  server.on("request", lab.app);
  mkdirSync("docs/evidencias", { recursive: true });
  const password = randomUUID();
  const hash = await bcrypt.hash(password, 12);
  function account(username, role) {
    lab.db
      .prepare("INSERT INTO users(username,role,hash) VALUES(?,?,?)")
      .run(username, role, hash);
  }
  account("encargado", "admin");
  let browser;
  try {
    browser = await chromium.launch({
      channel: process.env.CHANNEL || "chrome",
      headless: true,
      args: [
        "--disable-background-timer-throttling",
        "--disable-renderer-backgrounding",
        "--disable-backgrounding-occluded-windows",
      ],
    });
    console.log("Navegador", browser.version());
    await run({ browser, origin, db: lab.db, password, account });
  } finally {
    await browser?.close();
    server.close();
    lab.close();
  }
}
