import { sandbox } from "./browser.js";
import { AxeBuilder } from "@axe-core/playwright";
import { today } from "../server/time.js";
import { writeFileSync } from "node:fs";
import assert from "node:assert/strict";

await sandbox(async ({ browser, origin, password }) => {
  const ctx = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    locale: "es-MX",
  });
  const p = await ctx.newPage();
  p.setDefaultTimeout(6500);
  const errors = [],
    checks = [];
  p.on("pageerror", (e) => errors.push(e.name));
  const button = (name) => p.getByRole("button", { name, exact: true });
  const field = (name) =>
    ["Perfil", "Destino", "Seguimiento"].includes(name)
      ? p.getByRole("combobox", { name })
      : p.getByLabel(name, { exact: true });
  const click = (name) => button(name).click();
  const fill = (name, value) => field(name).fill(value);
  const wait = (text) => p.getByText(text, { exact: true }).first().waitFor();
  async function check(name) {
    await p.evaluate(() => document.fonts.ready);
    const results = await new AxeBuilder({ page: p })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    const issues = results.violations.map((v) => [
      v.id,
      v.nodes.map((n) => n.target),
    ]);
    const overflow = await p.evaluate(
      () => document.documentElement.scrollWidth > innerWidth,
    );
    checks.push({ name, issues, overflow });
    console.log(name, JSON.stringify(issues), overflow);
    await p.screenshot({
      path: "docs/evidencias/" + name + ".png",
      fullPage: true,
    });
  }
  async function login(username) {
    await fill("Usuario", username);
    await fill("Contraseña", password);
    await p.keyboard.press("Enter");
    await button("Filtrar").waitFor();
  }
  async function logout() {
    await click("Salir");
    await button("Entrar").waitFor();
  }
  async function account(username, role) {
    await fill("Usuario", username);
    await fill("Contraseña inicial", password);
    await field("Perfil").selectOption(role);
    await click("Crear cuenta");
    await wait("Cuenta creada.");
    await p.locator("section li").filter({ hasText: username }).waitFor();
  }
  try {
    await p.goto(origin);
    await button("Entrar").waitFor();
    await p.keyboard.press("Tab");
    assert.equal(
      await field("Usuario").evaluate((e) => e === document.activeElement),
      true,
    );
    await check("inicio");
    await login("encargado");
    await click("Cuentas");
    await account("alumna", "solicitante");
    await account("soporte", "tecnico");
    const staff = p.getByRole("region", { name: "Personal" });
    const students = p.getByRole("region", { name: "Solicitantes" });
    assert.equal(await staff.getByRole("listitem").count(), 2);
    assert.equal(await students.getByRole("listitem").count(), 1);
    await staff.getByText("soporte", { exact: true }).waitFor();
    await students.getByText("alumna", { exact: true }).waitFor();
    assert.equal(await button("Dar de baja a encargado").count(), 0);
    await check("cuentas");
    await click("Dar de baja a soporte");
    await click("Cancelar");
    await click("Dar de baja a soporte");
    await click("Confirmar baja");
    await staff.getByText("De baja", { exact: true }).waitFor();
    await p.setViewportSize({ width: 390, height: 844 });
    await check("cuentas-movil");
    await click("Reactivar a soporte");
    await click("Confirmar reactivación");
    await button("Dar de baja a soporte").waitFor();
    await click("Dar de baja a alumna");
    await click("Confirmar baja");
    await students.getByText("De baja", { exact: true }).waitFor();
    await p.reload();
    await click("Cuentas");
    await click("Reactivar a alumna");
    await click("Confirmar reactivación");
    await button("Dar de baja a alumna").waitFor();
    await p.setViewportSize({ width: 1280, height: 900 });
    await click("Inventario");
    await click("Registrar equipo");
    for (const [k, v] of Object.entries({
      Identificador: "LAB-17",
      Tipo: "Portátil",
      Marca: "Aster",
      Modelo: "P14",
      Serie: "SERIE-017",
      Ubicación: "Sala Norte",
    }))
      await p
        .locator("form")
        .filter({ has: button("Guardar") })
        .getByLabel(k, { exact: true })
        .fill(v);
    await click("Guardar");
    await button("Editar").waitFor();
    await check("inventario");
    await logout();
    await login("alumna");
    await p.setViewportSize({ width: 390, height: 844 });
    await fill("Motivo académico", "Práctica de redes");
    await fill("Devolución prevista", today());
    await check("movil");
    await click("Solicitar");
    await wait("Solicitud enviada. Consulta su estado en Solicitudes.");
    await click("Solicitudes");
    await wait("pendiente");
    await logout();
    await p.setViewportSize({ width: 1280, height: 900 });
    await login("encargado");
    await click("Solicitudes");
    await click("Aprobar");
    await fill("Días desde hoy", "3");
    await check("reserva");
    await click("Registrar entrega");
    await wait("entregada");
    await click("Préstamos");
    await fill("Días adicionales", "1");
    await click("Ampliar");
    await button("Ampliar").waitFor({ state: "detached" });
    await p.reload();
    await button("Filtrar").waitFor();
    await click("Préstamos");
    await fill("Condición física", "Tecla suelta");
    await field("Destino").selectOption("service");
    await check("prestamo");
    await click("Registrar devolución");
    await wait("Devuelto");
    await logout();
    await login("soporte");
    await click("Taller");
    await fill("Intervención o resultado", "Teclado reparado y probado");
    await field("Seguimiento").selectOption("resolve");
    await check("taller");
    await click("Registrar trabajo");
    await p.getByText(/Cierre .*Teclado/).waitFor();
    await logout();
    await login("encargado");
    await wait("disponible");
    await click("Reportes");
    await p.getByText(/Resolución/).waitFor();
    await check("reportes");
    await logout();
    assert.deepEqual(errors, []);
    assert.ok(checks.every((c) => !c.overflow && !c.issues.length));
    writeFileSync(
      "docs/evidencias/ui.json",
      JSON.stringify({ browser: browser.version(), errors, checks }, null, 2) +
        "\n",
    );
  } catch (e) {
    console.log(
      "Vista",
      await p.locator("h1").allTextContents(),
      "aviso",
      await p.locator(".notice").allTextContents(),
      errors,
    );
    throw e;
  }
});
