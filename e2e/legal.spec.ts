import { expect, test } from "@playwright/test";

test("privacidad y recolección de datos desde el pie", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (m) => ["error", "warning"].includes(m.type()) && errors.push(m.text()));
  await page.goto("/");
  const footer = page.locator("footer");
  await footer.getByRole("link", { name: "Política de privacidad" }).click();
  await expect(page.getByRole("heading", { name: "Política de privacidad", level: 1 })).toBeVisible();
  await page.getByRole("link", { name: /Volver al inicio/ }).click();
  await footer.getByRole("link", { name: "Recolección de datos" }).click();
  await expect(page.getByRole("heading", { name: "Recolección de datos", level: 1 })).toBeVisible();
  await expect(page.getByRole("link", { name: "Instagram de Supermercado Demo" })).toHaveCount(0);
  await page.goto("/");
  await expect(footer.getByRole("link", { name: "Instagram de Supermercado Demo" })).toHaveAttribute("rel", /noopener/);
  expect(errors).toEqual([]);
});
