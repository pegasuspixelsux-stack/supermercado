import { expect, test } from "@playwright/test";

test("acceso mayorista, precios por nivel y panel", async ({ page, isMobile }) => {
  const errors: string[] = [];
  page.on("console", (m) => ["error", "warning"].includes(m.type()) && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));

  await page.goto("/");
  const card = page.locator("#catalogo li").filter({ hasText: "Gaseosa cola" });
  await expect(card).toContainText("$U 155");
  await expect(card.locator("s")).toHaveCount(0);
  await expect(page.locator("footer").getByRole("button", { name: "Iniciar sesión (Admin)" })).toBeVisible();

  if (isMobile) {
    await page.getByRole("button", { name: "Abrir menú" }).click();
    await page.getByRole("dialog", { name: "Menú" }).getByRole("button", { name: "Acceso Mayorista" }).click();
  } else await page.getByRole("button", { name: "Iniciar sesión", exact: true }).click();
  const modal = page.getByRole("dialog", { name: "Iniciar sesión" });
  await modal.getByRole("button", { name: "Cuenta mayorista", exact: true }).click();
  await modal.getByLabel("Teléfono / WhatsApp").fill("099 000 002");
  await modal.getByLabel("PIN de 4 dígitos").fill("0000");
  await modal.getByRole("button", { name: "Ingresar" }).click();
  await expect(modal.getByRole("alert")).toContainText("incorrectos");
  await modal.getByRole("button", { name: "Probar cuenta Mayorista Demo" }).click();
  await modal.getByRole("button", { name: "Ingresar" }).click();
  await expect(modal).toBeHidden();
  await expect(page.getByText("Modo Mayorista Activo: Kiosco La Prueba (Nivel 3 - Oro)")).toBeVisible();

  // Nivel 3: Bebidas 15% -> 155 * 0.85 = 132, en las tres vistas.
  for (const view of ["Vista de lista", "Vista grande", "Vista en cuadrícula"]) {
    await page.getByRole("button", { name: view }).click();
    await expect(card.locator("s")).toContainText("$U 155");
    await expect(card).toContainText("$U 132");
  }
  const add = page.getByRole("button", { name: "Agregar Gaseosa cola" });
  for (let i = 0; i < 4; i++) await add.click();
  await expect(page.getByRole("complementary", { name: "Resumen del carrito" })).toContainText("$U 528");
  await page.getByRole("button", { name: "Ver Carrito" }).click();
  const cart = page.getByRole("dialog", { name: "Tu carrito" });
  await expect(cart.getByTestId("subtotal")).toHaveText("$U 528");
  await cart.getByLabel("Dirección").fill("Calle Mayorista 1");
  await cart.getByRole("button", { name: "Finalizar Pedido" }).click();
  await expect(cart.getByText(/registrado/)).toBeVisible();
  await page.keyboard.press("Escape");

  await page.goto("/login");
  await page.getByRole("button", { name: "Entrar como Admin" }).click();
  await expect(page).toHaveURL(/dashboard/);
  await page.goto("/dashboard?tab=orders");
  await expect(page.getByText("Mayorista: Kiosco La Prueba, Nivel 3 - Oro")).toBeVisible();

  // Precio fijo por producto: pisa la regla de categoría.
  await page.goto("/dashboard?tab=products");
  await page.getByRole("button", { name: "Editar Gaseosa cola" }).click();
  await page.getByLabel("Precio fijo nivel 3").fill("111");
  await page.getByRole("button", { name: "Guardar cambios" }).click();
  await page.goto("/");
  await expect(card).toContainText("$U 111");

  await page.goto("/dashboard?tab=wholesale");
  const row = page.getByTestId("wholesale-client").filter({ hasText: "Kiosco La Prueba" });
  await expect(row).toContainText("••••");
  await row.getByRole("button", { name: /Mostrar PIN/ }).click();
  await expect(row).toContainText("PIN 1234");
  await page.getByLabel("Nivel de Kiosco La Prueba").selectOption("5");
  await page.goto("/dashboard?tab=tiers");
  await page.getByLabel("Descuento de Bebidas en nivel 5").fill("50");
  await page.goto("/");
  await expect(card).toContainText("$U 78");

  await page.goto("/dashboard?tab=wholesale");
  await page.getByRole("button", { name: "Crear Mayorista" }).click();
  const form = page.getByRole("dialog", { name: "Crear mayorista" });
  await form.getByLabel("Nombre / Razón Social").fill("Bar Nuevo");
  await form.getByLabel("Teléfono / WhatsApp").fill("099 888 888");
  await form.getByLabel("PIN de 4 dígitos").fill("2468");
  await form.getByRole("button", { name: "Guardar mayorista" }).click();
  await expect(page.getByTestId("wholesale-client")).toHaveCount(3);
  await page.getByRole("button", { name: "Eliminar Bar Nuevo" }).click();
  await page.getByRole("button", { name: "Eliminar", exact: true }).click();
  await expect(page.getByTestId("wholesale-client")).toHaveCount(2);

  // Suspender la cuenta quita los precios preferenciales.
  await page.getByRole("switch", { name: "Estado de Kiosco La Prueba" }).click();
  await page.goto("/");
  await expect(card).toContainText("$U 155");
  await expect(card.locator("s")).toHaveCount(0);
  expect(errors).toEqual([]);
});
