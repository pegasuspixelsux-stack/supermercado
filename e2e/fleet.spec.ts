import { expect, test } from "@playwright/test";

test("reparto, niveles de precios y reportes en páginas propias", async ({ page, isMobile }) => {
  test.skip(isMobile, "Se prueba en escritorio.");
  const errors: string[] = [];
  page.on("console", (m) => ["error", "warning"].includes(m.type()) && errors.push(m.text()));
  await page.goto("/login");
  await page.getByRole("button", { name: "Entrar como Admin" }).click();
  await page.waitForURL(/dashboard/);
  const nav = page.getByRole("navigation", { name: "Secciones del panel" });
  await expect(nav.getByRole("link")).toHaveText(["Pedidos", "Pipeline", "Reparto", "Productos", "Usuarios", "Mayoristas", "Niveles de precios", "Reportes", "Ofertas", "Ver Tienda", "Configuración"]);

  // Niveles de precios ya no está dentro de Mayoristas.
  await nav.getByRole("link", { name: "Mayoristas" }).click();
  await expect(page.getByLabel("Descuento base del nivel 1")).toHaveCount(0);
  await nav.getByRole("link", { name: "Niveles de precios" }).click();
  await expect(page.getByLabel("Descuento base del nivel 1")).toBeVisible();

  // Alta de repartidor y asignación a un pedido confirmado.
  await nav.getByRole("link", { name: "Reparto" }).click();
  await page.getByRole("button", { name: "Agregar repartidor" }).click();
  const form = page.getByRole("dialog", { name: "Agregar repartidor" });
  await form.getByLabel("Nombre").fill("Mario Prueba");
  await form.getByLabel("Teléfono").fill("099 222 333");
  await form.getByLabel("Patente").fill("sc 4321");
  await form.getByRole("button", { name: "Guardar repartidor" }).click();
  await expect(page.getByTestId("driver").filter({ hasText: "Mario Prueba" })).toContainText("SC 4321");

  await page.goto("/dashboard?tab=pipeline");
  await page.getByRole("combobox", { name: "Repartidor del pedido SD-1002" }).selectOption({ label: "Mario Prueba, Camioneta" });
  await page.goto("/dashboard?tab=fleet");
  await expect(page.getByTestId("driver").filter({ hasText: "Mario Prueba" })).toContainText("1 entrega en camino");

  // Reportes: los pedidos de ejemplo suman ventas y un cancelado no cuenta.
  await nav.getByRole("link", { name: "Reportes" }).click();
  await expect(page.getByTestId("report-Pedidos")).not.toHaveText("0");
  await expect(page.getByRole("region", { name: "Productos más vendidos" })).toBeVisible();
  await page.getByLabel("Desde").fill("2030-01-01");
  await expect(page.getByTestId("report-Pedidos")).toHaveText("0");
  expect(errors).toEqual([]);
});
