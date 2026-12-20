import test from "node:test";
import { fixture } from "./fixture.js";
import { add } from "./data.js";
import assert from "node:assert/strict";

test("A02 controles de contenido, datos anómalos y errores seguros", async (t) => {
  const { login, base } = await fixture(t);
  const c = await login("admin");
  await c("users", {}, 415, { "content-type": "text/plain" });
  await c("users", { name: "a".repeat(17000) }, 413);
  await c("users", {}, 403, { origin: "null" });
  await c("equipment?type=a&type=b", undefined, 400);
  await add(c);
  assert.equal(
    (await c("equipment?location=" + encodeURIComponent("a' OR 1=1"))).total,
    0,
  );
  const result = await fetch(base + "users", {
    method: "POST",
    headers: c.headers,
    body: "{",
  });
  assert.equal(result.status, 400);
  assert.equal(result.headers.get("cache-control"), "no-store");
  assert.match(
    result.headers.get("content-security-policy"),
    /frame-ancestors 'none'/,
  );
  assert.deepEqual(Object.keys(await result.json()), ["error"]);
  const anon = await fetch(new URL("/data/lab.sqlite", base));
  assert.equal(anon.status, 404);
});
