import { expect, test } from "@playwright/test";

test("cerrar sesión desde el panel", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Entrar como Admin" }).click();
  await page.waitForURL(/dashboard/);
  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  // Sin sesión, el panel vuelve a la portada con el inicio de sesión abierto.
  await page.waitForURL(/\/$/);
  await expect(page.getByRole("dialog", { name: "Iniciar sesión" })).toBeVisible();
  await page.goto("/dashboard");
  await page.waitForURL(/\/$/);
  await expect(page.getByRole("dialog", { name: "Iniciar sesión" })).toBeVisible();
});
