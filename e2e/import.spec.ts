import { expect, test } from "@playwright/test";

test("plantilla e importación de productos desde Excel", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (m) => ["error", "warning"].includes(m.type()) && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/login");
  await page.getByRole("button", { name: "Entrar como Admin" }).click();
  await expect(page).toHaveURL(/dashboard/);
  await page.goto("/dashboard?tab=products");
  const rows = page.getByTestId("admin-product");
  await expect(rows).toHaveCount(24);

  await page.getByRole("button", { name: "Agregar lista" }).click();
  const drawer = page.getByRole("dialog", { name: "Agregar lista de productos" });
  const download = page.waitForEvent("download");
  await drawer.getByRole("link", { name: "Descargar plantilla" }).click();
  const template = await (await download).path();

  // La plantilla descargada se puede subir tal cual.
  const input = drawer.getByLabel("2. Subí tu archivo Excel (.xlsx)");
  await input.setInputFiles({ name: "p.xlsx", mimeType: "application/octet-stream", buffer: (await import("node:fs")).readFileSync(template) });
  await expect(drawer.getByRole("status")).toContainText("3 nuevos, 0 a actualizar, 0 con errores");

  await input.setInputFiles({ name: "x.xlsx", mimeType: "application/octet-stream", buffer: Buffer.from("no es excel") });
  await expect(drawer.getByRole("alert")).toContainText("No se pudo leer");

  await input.setInputFiles("e2e/fixtures-productos.xlsx");
  await expect(drawer.getByRole("status")).toContainText("1 nuevos, 1 a actualizar, 2 con errores");
  await expect(drawer).toContainText("Fila 4: categoría no válida.");
  await expect(drawer).toContainText("Fila 5: precio no válido.");
  await page.screenshot({ path: `test-results/shots/${test.info().project.name}-import.png`, caret: "initial" });
  await drawer.getByRole("button", { name: "Importar 2 productos" }).click();
  await expect(drawer).toBeHidden();
  await expect(rows).toHaveCount(25);
  await expect(rows.filter({ hasText: "Kiwi" })).toContainText("$U 1.200");
  await expect(rows.filter({ hasText: "Banana" })).toContainText("$U 85");
  expect(errors).toEqual([]);
});
