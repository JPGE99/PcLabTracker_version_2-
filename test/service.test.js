import test from "node:test";
import assert from "node:assert/strict";
import { fixture } from "./fixture.js";
import { add, ask, reserve, lend } from "./data.js";
import { today } from "../server/time.js";

test("M09 M03 intervención, baja, reserva y exclusiones", async (t) => {
  const { login } = await fixture(t);
  const a = await login("admin"),
    s = await login("solicitante"),
    tech = await login("tecnico");
  const equipment = await add(a),
    path = "equipment/" + equipment + "/";
  const note = { note: "Teclado" };
  await s("maintenance", undefined, 403);
  await tech(path + "retire", note, 403);
  await ask(s, equipment);
  await tech(path + "service", note, 403);
  await a(path + "service", note);
  assert.equal((await s("requests"))[0].status, "cancelada");
  await s("requests", { equipment, reason: "Clase", expected: today() }, 409);
  await a(path + "resolve", note, 403);
  await tech(path + "work", note);
  await tech(path + "resolve", { note: "Cambio verificado" });
  await tech(path + "resolve", note, 409);
  const m = (await a("maintenance"))[0];
  assert.ok(m.closed && m.result && m.work.length === 1);
  const r = await reserve(a, s, equipment);
  await a(path + "service", note);
  await a("requests/" + r + "/deliver", { days: 1 }, 409);
  await a(path + "retire", note);
  assert.equal((await s("equipment")).total, 0);
  await s("requests", { equipment, reason: "Clase", expected: today() }, 404);
  await a(path + "activate", note);
  await tech(path + "service", note);
  await tech(path + "resolve", note);
  await reserve(a, s, equipment);
  await a(path + "retire", note);
  assert.equal((await s("requests"))[0].status, "cancelada");
  await a(path + "activate", note);
  await lend(a, s, equipment);
  await a(path + "service", note, 409);
  await a(path + "retire", note, 409);
  assert.equal((await a("equipment")).items[0].state, "prestado");
});
