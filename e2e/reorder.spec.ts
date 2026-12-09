import { expect, test } from "@playwright/test";

test("favoritos, último pedido, pedido telefónico e informe", async ({ page, isMobile }) => {
  test.skip(isMobile, "El flujo se prueba en escritorio.");
  await page.goto("/");
  await page.getByRole("button", { name: "Iniciar sesión", exact: true }).click();
  const modal = page.getByRole("dialog", { name: "Iniciar sesión" });
  await modal.getByRole("button", { name: "Cuenta mayorista", exact: true }).click();
  await modal.getByRole("button", { name: "Probar cuenta Mayorista Demo" }).click();
  await modal.getByRole("button", { name: "Ingresar" }).click();
  await expect(modal).toBeHidden();

  // Guardar un favorito con su cantidad habitual (3 en el carrito).
  const add = page.getByRole("button", { name: "Agregar Banana" });
  for (let i = 0; i < 3; i++) await add.click();
  await page.getByRole("button", { name: "Guardar Banana en favoritos" }).click();
  await expect(page.getByRole("button", { name: "Quitar Banana de favoritos" })).toBeVisible();

  // Vaciar el carrito y cargar los favoritos: vuelve con la cantidad guardada, editable.
  await page.getByRole("button", { name: "Ver Carrito" }).click();
  const cart = page.getByRole("dialog", { name: "Tu carrito" });
  await cart.getByRole("button", { name: "Quitar Banana", exact: true }).click();
  await cart.getByRole("button", { name: /Cargar favoritos \(1\)/ }).click();
  await expect(cart.getByTestId("qty-banana")).toHaveText("3");
  await expect(cart.getByRole("status")).toContainText("Revisá las cantidades");
  await page.keyboard.press("Escape");

  // El panel carga un pedido telefónico con los favoritos del cliente.
  await page.goto("/login");
  await page.getByRole("button", { name: "Entrar como Admin" }).click();
  await page.waitForURL(/dashboard/);
  await page.getByRole("navigation", { name: "Secciones del panel" }).getByRole("link", { name: "Pedidos" }).click();
  await page.getByRole("button", { name: "Pedido telefónico" }).click();
  const drawer = page.getByRole("dialog", { name: "Pedido telefónico" });
  await drawer.getByLabel("Cliente mayorista").selectOption({ label: "Kiosco La Prueba, 099 000 002" });
  await drawer.getByRole("button", { name: /Cargar favoritos \(1\)/ }).click();
  await expect(drawer.getByRole("button", { name: "Quitar Banana" })).toBeVisible();
  await drawer.getByLabel("Dirección de entrega").fill("Calle Demo 123");
  await drawer.getByRole("button", { name: "Crear pedido" }).click();
  await expect(drawer.getByRole("status")).toContainText("creado");
  await drawer.getByRole("button", { name: "Cerrar", exact: true }).last().click();
  await expect(page.getByText("por teléfono").first()).toBeVisible();

  // El mayorista ve el pedido en su informe.
  await page.goto("/pedidos");
  await expect(page.getByRole("heading", { name: /Informe de compras de Kiosco La Prueba/ })).toBeVisible();
  await expect(page.getByTestId("report-total")).not.toHaveText("$U 0");
});
