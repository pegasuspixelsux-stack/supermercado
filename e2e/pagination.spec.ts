import { expect, test } from "@playwright/test";
import { seedProducts } from "../src/data/products";

test("el catálogo muestra 24 productos por página", async ({ page }) => {
  const extra = Array.from({ length: 6 }, (_, i) => ({ ...seedProducts[0], id: `extra-${i}`, name: `Extra ${i}` }));
  await page.addInitScript((list) => localStorage.setItem("supermercado-demo:v1:products", JSON.stringify(list)), [...seedProducts, ...extra]);
  await page.goto("/");
  const cards = page.locator("#catalogo ul > li");
  await expect(cards).toHaveCount(24);
  await page.getByRole("button", { name: "Siguiente" }).click();
  await expect(cards).toHaveCount(6);
  await expect(page.getByText("Página 2 de 2")).toBeVisible();
});
