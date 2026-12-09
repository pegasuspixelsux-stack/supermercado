import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const rgb = { primary: "rgb(82, 164, 58)", secondary: "rgb(29, 107, 40)", white: "rgb(255, 255, 255)" };

/** Colores pintados que no son neutros, verdes de la marca (o el rojo de error). */
const strayColors = (page: Page) =>
  page.evaluate(() => {
    const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
    const stray = new Set<string>();
    const check = (value: string, where: Element) => {
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = value;
      ctx.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
      const max = Math.max(r, g, b), chroma = max - Math.min(r, g, b);
      if (a < 20 || chroma < 40) return;
      const hue = ((max === r ? (g - b) / chroma : max === g ? 2 + (b - r) / chroma : 4 + (r - g) / chroma) * 60 + 360) % 360;
      // El amarillo solo marca la página activa del menú lateral del panel (pedido del dueño).
      const green = hue > 95 && hue < 145, error = hue < 10 || hue > 355, sun = hue > 42 && hue < 54;
      if (!green && !error && !sun) stray.add(`${value} en <${where.tagName.toLowerCase()} class="${where.getAttribute("class")}">`);
    };
    for (const el of document.querySelectorAll("body, body *")) {
      if (el.closest("nextjs-portal") || !el.getClientRects().length) continue;
      const s = getComputedStyle(el);
      check(s.color, el);
      check(s.backgroundColor, el);
      if (parseFloat(s.borderTopWidth)) check(s.borderTopColor, el);
      if (el instanceof SVGElement) for (const v of [s.fill, s.stroke]) if (v !== "none") check(v, el);
    }
    return [...stray];
  });

/** Verde: tono más claro sobre blanco. Blancos: sobre negro. Naranja: extremo más oscuro. */
const WORST_CASE = `
  body, .bg-secondary, .bg-primary, #ofertas, [data-testid=login-panel] { background-image: none !important; }
  .glass-brand, .topbar[data-scrolled=true] { background: #2b7435 !important; backdrop-filter: none !important; }
  .glass-light { background: #f2f2f2 !important; backdrop-filter: none !important; }
  .glass-sheet { background: #fafafa !important; backdrop-filter: none !important; }
  [data-testid=login-panel] > div { background: #f2f2f2 !important; }
  .bg-secondary { background-color: #23772f !important; }
`;

async function audit(page: Page, name: string) {
  await page.waitForTimeout(700); // que terminen las transiciones antes de medir
  const { violations } = await new AxeBuilder({ page }).withRules(["color-contrast"]).analyze();
  const low = violations.flatMap((v) => v.nodes.map((n) => `${n.target.join(" ")}: ${n.any[0]?.message}`));
  expect.soft(low, `contraste en ${name}`).toEqual([]);
  expect.soft(await strayColors(page), `colores fuera de paleta en ${name}`).toEqual([]);
  await page.screenshot({ path: `test-results/theme/${test.info().project.name}-${name}.png`, caret: "initial" });

  // axe no mide sobre degradados ni transparencias: repetir con el peor fondo posible de cada material.
  const worst = await page.addStyleTag({ content: WORST_CASE });
  const flat = await new AxeBuilder({ page }).withRules(["color-contrast"]).analyze();
  const lowFlat = flat.violations.flatMap((v) => v.nodes.map((n) => `${n.target.join(" ")}: ${n.any[0]?.message}`));
  expect.soft(lowFlat, `contraste en el peor caso en ${name}`).toEqual([]);
  await worst.evaluate((node) => (node as Element).remove());
}

test("paleta de tres colores y contraste AA", async ({ page, isMobile }) => {
  test.setTimeout(180_000);
  const errors: string[] = [];
  // El aviso de movimiento reducido lo provoca esta misma prueba al emularlo.
  page.on("console", (m) => ["error", "warning"].includes(m.type()) && !m.text().includes("Reduced Motion enabled") && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  await page.emulateMedia({ reducedMotion: "reduce" });

  await page.goto("/");
  await expect(page.locator("body")).toHaveCSS("background-color", rgb.white);
  const header = page.locator("header");
  await expect(header).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await page.mouse.wheel(0, 700);
  await expect(header).toHaveCSS("background-color", "rgba(29, 107, 40, 0.94)");
  await audit(page, "scrolled");
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(header).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(page.locator("footer")).toHaveCSS("background-color", rgb.secondary);
  const add = page.getByRole("button", { name: "Agregar Asado de tira" });
  await expect(add).toHaveCSS("background-color", rgb.primary);
  await audit(page, "home");
  for (const toggle of await page.locator("main button[aria-expanded]").all()) await toggle.click();
  await audit(page, "accordions");
  await page.getByRole("button", { name: "Vista de lista" }).click();
  await audit(page, "list");
  await page.getByRole("button", { name: "Enviar mensaje" }).click();
  await audit(page, "form-errors");

  await add.click();
  await add.click();
  await page.mouse.move(0, 0);
  const bar = page.getByRole("complementary", { name: "Resumen del carrito" });
  await expect(bar.getByRole("button", { name: "Ver Carrito" })).toHaveCSS("background-color", rgb.white);
  if (isMobile) {
    const nav = page.getByRole("navigation", { name: "Accesos rápidos" });
    await expect(nav).toHaveCSS("backdrop-filter", /blur/);
    await expect(nav.getByRole("link", { name: "Inicio" }).locator("svg")).toHaveCSS("color", rgb.primary);
    await page.getByRole("button", { name: "Abrir menú" }).click();
    await audit(page, "menu");
    await page.keyboard.press("Escape");
  }
  await audit(page, "cart-bar");

  await bar.getByRole("button", { name: "Ver Carrito" }).click();
  const cart = page.getByRole("dialog", { name: "Tu carrito" });
  const finish = cart.getByRole("button", { name: "Finalizar Pedido" });
  await expect(finish).toHaveCSS("background-color", rgb.primary);
  await finish.click();
  await audit(page, "cart-drawer");
  await cart.getByLabel("Nombre").fill("Prueba Color");
  await cart.getByLabel("Teléfono").fill("099 444 444");
  await cart.getByLabel("Dirección").fill("Calle Color 1");
  await finish.click();
  await audit(page, "order-confirmed");
  await page.keyboard.press("Escape");

  await page.goto("/pedidos");
  await audit(page, "orders");

  await page.goto("/login");
  const submit = page.getByRole("dialog", { name: "Iniciar sesión" }).getByRole("button", { name: "Iniciar Sesión" });
  await expect(submit).toHaveCSS("background-color", rgb.primary);
  await submit.click();
  await audit(page, "login");
  await page.getByRole("button", { name: "Entrar como Admin" }).click();
  await expect(page).toHaveURL(/dashboard/);

  for (const tab of ["products", "users", "orders", "pipeline", "fleet", "wholesale", "tiers", "reports", "settings"]) {
    await page.goto(`/dashboard?tab=${tab}`);
    await expect(page.getByRole("heading", { name: /Panel de administración/ })).toBeAttached();
    await audit(page, `admin-${tab}`);
  }
  await expect(page.getByRole("button", { name: "Guardar Cambios" })).toHaveCSS("background-color", "rgb(29, 107, 40)");
  await page.goto("/dashboard?tab=products");
  await page.getByRole("button", { name: "Nuevo Producto" }).click();
  await page.getByRole("button", { name: "Crear producto" }).click();
  await audit(page, "product-form");

  expect(errors).toEqual([]);
});
