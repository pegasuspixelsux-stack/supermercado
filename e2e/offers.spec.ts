import { expect, test } from "@playwright/test";

test("el panel cambia el texto de la oferta y la portada lo muestra", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Entrar como Admin" }).click();
  await expect(page).toHaveURL(/dashboard/);
  await page.getByRole("navigation", { name: "Secciones del panel" }).getByRole("link", { name: "Ofertas" }).click();
  const form = page.getByRole("form", { name: "Oferta Frutas y Verduras" });
  await form.getByLabel("Título").fill("Oferta de prueba");
  await form.getByRole("button", { name: "Guardar oferta" }).click();
  await expect(form.getByRole("status")).toHaveText("Oferta guardada.");
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Oferta de prueba");
});
