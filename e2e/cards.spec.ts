import { expect, test } from "@playwright/test";

test("la tarjeta entera navega; el + agrega sin salir", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (m) => ["error", "warning"].includes(m.type()) && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");

  const card = page.locator("#catalogo li").filter({ hasText: "Manzana roja" });
  const back = page.getByRole("link", { name: "Volver al catálogo" });
  for (const view of ["Vista de lista", "Vista en cuadrícula", "Vista grande"]) {
    await page.getByRole("button", { name: view }).click();
    await page.waitForTimeout(600);
    // Imagen, título, precio y un hueco de la tarjeta (clic por coordenadas).
    const targets = [card.locator(".aspect-square"), card.getByRole("heading"), card.locator("p.price"), card.locator("p.text-muted")];
    for (const target of targets) {
      await target.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
      const box = (await target.boundingBox())!;
      const [x, y] = [box.x + Math.min(box.width / 2, 20), box.y + box.height / 2];
      await page.mouse.click(x, y);
      await expect(page, view).toHaveURL(/producto\/manzana$/);
      await back.click();
      await expect(page).toHaveURL(/\/$/);
      await page.waitForTimeout(500); // el historial restaura el desplazamiento
    }
    await card.getByRole("button", { name: "Agregar Manzana roja" }).click();
    await card.getByRole("button", { name: "Agregar Manzana roja" }).click();
    await expect(page).toHaveURL(/\/$/);
  }
  await expect(page.getByTestId("cart-count").first()).toHaveText("6");

  // Volver conserva la vista, la categoría y el desplazamiento.
  await page.getByRole("button", { name: "Lácteos", exact: true }).click();
  const queso = page.locator("#catalogo li").filter({ hasText: "Queso Colonia" });
  await queso.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  await page.waitForTimeout(600);
  const before = await page.evaluate(() => window.scrollY);
  await queso.getByRole("link").click();
  await back.click();
  await expect(page.getByRole("button", { name: "Lácteos", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(before - 60);

  // Detalle de un mayorista.
  await page.goto("/producto/gaseosa");
  await page.getByRole("button", { name: "Soy mayorista" }).click();
  const modal = page.getByRole("dialog", { name: "Iniciar sesión" });
  await modal.getByRole("button", { name: "Cuenta mayorista", exact: true }).click();
  await modal.getByRole("button", { name: "Probar cuenta Mayorista Demo" }).click();
  await modal.getByRole("button", { name: "Ingresar" }).click();
  await expect(page.getByText("Ahorrás $U 23 (−15%)")).toBeVisible();
  const hero = (await page.locator("main .aspect-square").first().boundingBox())!;
  expect(Math.abs(hero.width - hero.height)).toBeLessThanOrEqual(1);
  await page.getByRole("button", { name: "Agregar al Carrito" }).click();
  await expect(page.getByRole("complementary", { name: "Resumen del carrito" })).toBeVisible();
  if (test.info().project.name === "mobile") await expect(page.getByRole("link", { name: "Pedidos" }).last()).toBeVisible();
  await page.screenshot({ path: `test-results/shots/${test.info().project.name}-wholesale-detail.png`, caret: "initial", fullPage: true });
  expect(errors).toEqual([]);
});
