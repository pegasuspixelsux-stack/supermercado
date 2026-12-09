import { expect, test } from "@playwright/test";

test("tarjetas, detalle de producto y compra bloqueada", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (m) => ["error", "warning"].includes(m.type()) && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));

  await page.goto("/");
  await expect(page.locator("#catalogo button", { hasText: "Agregar" })).toHaveCount(0);
  for (let i = 0; i < 2; i++) await page.getByRole("button", { name: "Agregar Banana" }).click();
  await page.getByRole("button", { name: "Agregar Banana" }).click();
  await expect(page.getByTestId("cart-count")).toHaveText("3");
  await expect(page.locator("#catalogo li").first()).toHaveCSS("border-radius", "16px");

  await page.getByRole("link", { name: "Ver detalle de Banana" }).click();
  await expect(page).toHaveURL(/\/producto\/banana$/);
  await expect(page.getByRole("heading", { name: "Banana", level: 1 })).toBeVisible();
  await expect(page.getByRole("region", { name: "Comprados junto con este" })).toContainText("Queso Colonia");
  await expect(page.getByRole("region", { name: "Productos relacionados" }).getByRole("listitem")).toHaveCount(4);
  await page.screenshot({ path: `test-results/shots/${test.info().project.name}-detail-locked.png`, caret: "initial" });

  // Bloqueado hasta elegir cómo comprar.
  await expect(page.getByRole("heading", { name: "Elegí cómo comprar" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Agregar al Carrito" })).toHaveCount(0);
  await page.getByRole("button", { name: "Comprar como invitado" }).click();

  // Cajón de 10 kg: 79 * 10 * 0.92 = 727.
  await page.getByText("Cajón 10 kg").first().click();
  await page.getByRole("button", { name: "Sumar cantidad" }).click();
  await page.getByRole("button", { name: "Agregar al Carrito" }).click();
  await page.getByRole("button", { name: "Ver carrito", exact: true }).click();
  const cart = page.getByRole("dialog", { name: "Tu carrito" });
  await expect(cart.getByTestId("qty-banana::case")).toHaveText("2");
  await expect(cart.getByTestId("subtotal")).toHaveText("$U 1.691");
  await page.keyboard.press("Escape");

  // Un mayorista ve su precio en el detalle.
  await page.getByRole("button", { name: "¿Sos mayorista? Ingresá para ver tus precios" }).click();
  const modal = page.getByRole("dialog", { name: "Iniciar sesión" });
  await modal.getByRole("button", { name: "Cuenta mayorista", exact: true }).click();
  await modal.getByRole("button", { name: "Probar cuenta Mayorista Demo" }).click();
  await modal.getByRole("button", { name: "Ingresar" }).click();
  await expect(page.getByText("Precio Nivel 3 - Oro")).toBeVisible();
  const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(extra).toBeLessThanOrEqual(0);
  await page.screenshot({ path: `test-results/shots/${test.info().project.name}-detail.png`, caret: "initial" });

  await page.getByRole("region", { name: "Productos relacionados" }).getByRole("link").first().click();
  await expect(page).not.toHaveURL(/banana/);
  if (test.info().project.name === "desktop") {
    await page.setViewportSize({ width: 1920, height: 1000 });
    await page.goto("/");
    expect((await page.locator("main").boundingBox())!.width).toBe(1440);
    const columns = await page.locator("#catalogo ul").evaluate((ul) => getComputedStyle(ul).gridTemplateColumns.split(" ").length);
    expect(columns).toBe(5);
    await page.screenshot({ path: "test-results/shots/wide-home.png", caret: "initial" });
  }
  expect(errors).toEqual([]);
});
