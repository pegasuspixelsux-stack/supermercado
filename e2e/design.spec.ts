import { expect, test, type Page } from "@playwright/test";

const style = (page: Page, selector: string) =>
  page.locator(selector).first().evaluate((el) => {
    const s = getComputedStyle(el);
    return {
      weight: s.fontWeight,
      tracking: parseFloat(s.letterSpacing) / parseFloat(s.fontSize),
      numeric: s.fontVariantNumeric,
      family: s.fontFamily,
      border: s.borderTopWidth,
      shadow: s.boxShadow,
    };
  });

/** Todas las miniaturas visibles de un contenedor son cuadradas. */
async function squares(page: Page, scope: string) {
  const sizes = await page.locator(`${scope} .aspect-square`).evaluateAll((els) =>
    els.map((el) => [el.clientWidth, el.clientHeight]).filter(([w]) => w > 0),
  );
  expect(sizes.length, scope).toBeGreaterThan(0);
  for (const [w, h] of sizes) expect(Math.abs(w - h), `${scope}: ${w}x${h}`).toBeLessThanOrEqual(1);
}

test("tipografía, cajas sin borde e imágenes cuadradas", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (m) => ["error", "warning"].includes(m.type()) && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  const shot = (name: string) =>
    page.screenshot({ path: `test-results/shots/${test.info().project.name}-${name}.png`, caret: "initial" });

  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => [...document.fonts].some((f) => f.family.includes("Inter") && f.status === "loaded"))).toBe(true);

  const body = await style(page, "body");
  expect(body.family).toContain("Inter");
  expect(body.weight).toBe("400");
  expect(body.tracking).toBeCloseTo(-0.015, 3);
  const heading = await style(page, "h1");
  expect(heading.weight).toBe("500");
  expect(heading.tracking).toBeCloseTo(-0.025, 3);
  const price = await style(page, "#catalogo .price > span:last-child");
  expect(price.weight).toBe("500");
  expect(price.numeric).toBe("tabular-nums");
  expect((await style(page, "#catalogo li p.text-muted")).weight).toBe("400");

  for (const selector of ["#catalogo li", "input[type=search]"]) {
    const box = await style(page, selector);
    expect(box.border, selector).toBe("0px");
    expect(box.shadow, selector).toContain("rgba(31, 36, 33");
  }

  for (const view of ["Vista de lista", "Vista grande", "Vista en cuadrícula"]) {
    await page.getByRole("button", { name: view }).click();
    await page.waitForTimeout(600); // fin de la animación de disposición
    await squares(page, "#catalogo");
    await page.locator("#catalogo").scrollIntoViewIfNeeded();
    await shot(view.replace(/\s/g, "-"));
  }

  await page.getByRole("button", { name: "Agregar Banana" }).click();
  await page.getByRole("button", { name: "Ver Carrito" }).click();
  await squares(page, "[role=dialog]");
  await shot("cart");
  await page.keyboard.press("Escape");

  await page.goto("/producto/banana");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await squares(page, "main");

  await page.goto("/login");
  await shot("login");
  await page.getByRole("button", { name: "Entrar como Admin" }).click();
  await expect(page).toHaveURL(/dashboard/);
  await page.goto("/dashboard?tab=products");
  await expect(page.getByTestId("admin-product").first()).toBeVisible();
  await squares(page, "main");
  await shot("dashboard");
  expect(errors).toEqual([]);
});
