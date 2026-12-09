import { expect, test as base, type Page } from "@playwright/test";

const test = base.extend<{ errors: string[] }>({
  errors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on("console", (m) => ["error", "warning"].includes(m.type()) && errors.push(m.text()));
      page.on("pageerror", (e) => errors.push(e.message));
      await use(errors);
      expect(errors).toEqual([]);
    },
    { auto: true },
  ],
});

const shot = (page: Page, name: string, fullPage = false) =>
  page.screenshot({ path: `test-results/shots/${test.info().project.name}-${name}.png`, fullPage, caret: "initial" });

async function noOverflow(page: Page) {
  const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(extra, "desborde horizontal").toBeLessThanOrEqual(0);
}

const quickNav = (page: Page) => page.getByRole("navigation", { name: "Accesos rápidos" });
const cartDialog = (page: Page) => page.getByRole("dialog", { name: "Tu carrito" });

async function loginAdmin(page: Page) {
  await page.goto("/login");
  await page.getByRole("button", { name: "Entrar como Admin" }).click();
  await expect(page).toHaveURL(/\/dashboard/);
}

test("navegación, búsqueda, categorías y vistas", async ({ page, isMobile }) => {
  await page.goto("/");
  await shot(page, "home");
  await noOverflow(page);

  const header = page.locator("header");
  const logo = await header.getByRole("link", { name: "Supermercado Demo" }).boundingBox();
  const menu = header.getByRole("button", { name: "Abrir menú" });
  if (isMobile) {
    expect(logo!.x).toBeLessThan(40);
    expect((await menu.boundingBox())!.x).toBeGreaterThan(320);
    await expect(quickNav(page).getByRole("listitem")).toHaveCount(5);
    await menu.click();
    const drawer = page.getByRole("dialog", { name: "Menú" });
    for (const name of ["Catálogo", "Ofertas", "Nosotros", "Preguntas Frecuentes", "Contacto", "Panel Admin"]) {
      await expect(drawer.getByRole("link", { name })).toBeVisible();
    }
    await expect(drawer.getByRole("button", { name: "Iniciar Sesión" })).toBeVisible();
    await drawer.getByRole("link", { name: "Contacto" }).click();
    await expect(drawer).toBeHidden();
    await expect(page.getByRole("heading", { name: "Contacto", exact: true })).toBeInViewport();
    await quickNav(page).getByRole("button", { name: "Buscar" }).click();
    await expect(page.getByRole("searchbox", { name: /Buscar productos/ })).toBeFocused();
  } else {
    await expect(menu).toBeHidden();
    await expect(quickNav(page)).toBeHidden();
  }

  const catalog = page.locator("#catalogo");
  const cards = catalog.getByRole("listitem");
  await expect(cards).toHaveCount(24);
  const search = page.getByRole("searchbox", { name: /Buscar productos/ });
  await search.fill("lacteos");
  await expect(cards).toHaveCount(4);
  await search.fill("zzz");
  await expect(catalog.getByText("No encontramos")).toBeVisible();
  await page.getByRole("button", { name: "Borrar búsqueda" }).click();
  await expect(cards).toHaveCount(24);

  for (const [name, count] of [["Panadería", 3], ["Bebidas", 4], ["Carnicería", 3], ["Almacén", 4], ["Frutas y Verduras", 6], ["Todos", 24]] as const) {
    await page.getByRole("group", { name: "Categorías" }).getByRole("button", { name }).click();
    await expect(cards).toHaveCount(count);
  }

  const columns = () => catalog.locator("ul").evaluate((ul) => getComputedStyle(ul).gridTemplateColumns.split(" ").length);
  expect(await columns()).toBe(isMobile ? 2 : 5);
  for (const [label, view, count] of [["Vista de lista", "list", isMobile ? 1 : 2], ["Vista grande", "large", 1], ["Vista en cuadrícula", "grid", isMobile ? 2 : 5]] as const) {
    await page.getByRole("button", { name: label }).click();
    await expect(catalog.locator("ul")).toHaveAttribute("data-view", view);
    expect(await columns()).toBe(count);
    await page.waitForTimeout(600);
    await catalog.evaluate((el) => el.scrollIntoView());
    await shot(page, `view-${view}`);
    await noOverflow(page);
  }
});

test("acordeones y formulario de contacto", async ({ page }) => {
  await page.goto("/");
  const toggles = page.locator("main button[aria-expanded]");
  await expect(toggles).toHaveCount(8);
  for (const toggle of await toggles.all()) {
    const panel = page.locator(`[id="${await toggle.getAttribute("aria-controls")}"]`);
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect.poll(async () => (await panel.boundingBox())?.height ?? 0).toBeGreaterThan(30);
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect.poll(async () => (await panel.boundingBox())?.height ?? 0).toBeLessThan(1);
  }

  const form = page.getByRole("form", { name: "Formulario de contacto" });
  await form.getByRole("button", { name: "Enviar mensaje" }).click();
  await expect(form.getByText("Escribí tu nombre.")).toBeVisible();
  await form.getByLabel("Nombre").fill("Prueba");
  await form.getByLabel("Teléfono o email").fill("099 123 456");
  await form.getByLabel("Mensaje").fill("Consulta de prueba sobre envíos.");
  await form.getByRole("button", { name: "Enviar mensaje" }).click();
  await expect(page.getByText("¡Gracias, Prueba!")).toBeVisible();
  await page.locator("#nosotros").evaluate((el) => el.scrollIntoView());
  await shot(page, "about");
  await shot(page, "home-full", true);
});

test("carrito, pedido y gestión del panel", async ({ page, isMobile }) => {
  await page.goto("/");
  const bar = page.getByRole("complementary", { name: "Resumen del carrito" });
  await expect(bar).toBeHidden();
  await page.getByRole("button", { name: "Agregar Asado de tira" }).click();
  await page.getByRole("button", { name: "Agregar Asado de tira" }).click();
  await expect(bar).toContainText("$U 860");
  await page.waitForTimeout(600);
  if (isMobile) {
    const barBox = (await bar.boundingBox())!;
    expect(barBox.y + barBox.height).toBeLessThanOrEqual((await quickNav(page).boundingBox())!.y);
  }
  await shot(page, "cart-bar");

  await page.goto("/pedidos");
  await expect(bar).toBeVisible();
  if (isMobile) await expect(quickNav(page)).toBeVisible();

  await bar.getByRole("button", { name: "Ver Carrito" }).click();
  const cart = cartDialog(page);
  await expect(cart).toBeVisible();
  await page.waitForTimeout(600);
  const box = (await cart.boundingBox())!;
  expect(Math.round(box.x + box.width)).toBe(page.viewportSize()!.width);
  await shot(page, "cart-drawer");
  await cart.getByRole("button", { name: "Sumar uno de Asado de tira" }).click();
  await expect(cart.getByTestId("qty-asado")).toHaveText("3");
  await cart.getByRole("button", { name: "Restar uno de Asado de tira" }).click();
  await cart.getByRole("button", { name: "Finalizar Pedido" }).click();
  await expect(cart.getByText("Escribí tu nombre.")).toBeVisible();
  await cart.getByLabel("Nombre").fill("Comprador Prueba");
  await cart.getByLabel("Teléfono").fill("099 555 555");
  await cart.getByLabel("Dirección").fill("Calle de Prueba 1");
  await cart.getByLabel("Notas del pedido (opcional)").fill("Timbre 2");
  await cart.getByRole("button", { name: "Finalizar Pedido" }).click();
  await expect(cart.getByText("Pedido SD-1004 registrado")).toBeVisible();
  await expect(bar).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(cart).toBeHidden();

  await loginAdmin(page);
  await expect(page.getByText("Productos Activos")).toBeVisible();
  if (isMobile) await expect(quickNav(page)).toBeVisible();
  await noOverflow(page);
  await page.goto("/dashboard?tab=products");
  await shot(page, "admin-products");

  await page.getByRole("button", { name: "Nuevo Producto" }).click();
  const create = page.getByRole("dialog", { name: "Nuevo producto" });
  await create.getByLabel("Nombre").fill("Miel de prueba");
  await create.getByLabel("Unidad (ej. 1 kg)").fill("500 g");
  await create.getByLabel("Precio ($U)").fill("250");
  await create.getByRole("button", { name: "Crear producto" }).click();
  await expect(page.getByTestId("admin-product").filter({ hasText: "Miel de prueba" })).toContainText("$U 250");

  await page.getByRole("button", { name: "Editar Miel de prueba" }).click();
  const edit = page.getByRole("dialog", { name: "Editar producto" });
  await edit.getByLabel("Precio ($U)").fill("275");
  await edit.getByRole("button", { name: "Guardar cambios" }).click();
  await expect(edit).toBeHidden();
  await page.getByRole("switch", { name: "Stock de Banana" }).click();

  await page.getByRole("link", { name: "Ver Tienda" }).click();
  await expect(page.locator("#catalogo").getByRole("listitem").filter({ hasText: "Miel de prueba" })).toContainText("$U 275");
  await expect(page.getByRole("button", { name: "Agregar Banana" })).toHaveCount(0);

  await page.goto("/dashboard?tab=products");
  await page.getByRole("button", { name: "Eliminar Miel de prueba" }).click();
  await page.getByRole("button", { name: "Eliminar", exact: true }).click();
  await expect(page.getByTestId("admin-product").filter({ hasText: "Miel de prueba" })).toHaveCount(0);

  await page.getByRole("link", { name: "Usuarios", exact: true }).click();
  await page.getByRole("button", { name: "Agregar Usuario" }).click();
  const user = page.getByRole("dialog", { name: "Agregar usuario" });
  await user.getByLabel("Nombre").fill("Nueva Persona");
  await user.getByLabel("Teléfono").fill("099 777 777");
  await user.getByLabel("PIN de 4 dígitos").fill("4321");
  await user.getByRole("button", { name: "Guardar usuario" }).click();
  await expect(page.getByText("Nueva Persona")).toBeVisible();
  await page.getByRole("switch", { name: "Estado de Nueva Persona" }).click();
  await expect(page.getByRole("switch", { name: "Estado de Nueva Persona" })).toHaveAttribute("aria-checked", "false");
  await noOverflow(page);
  await shot(page, "admin-users");

  await page.getByRole("link", { name: "Pedidos", exact: true }).last().isVisible();
  await page.goto("/dashboard?tab=orders");
  const row = page.getByTestId("order-SD-1004");
  await expect(row).toContainText("Comprador Prueba");
  await row.getByRole("combobox").selectOption("Preparando");
  await expect(page.getByText("Pedidos Pendientes").locator("../..")).toContainText("1");
  await row.getByRole("button", { name: "Ver detalle" }).click();
  const detail = page.getByRole("dialog", { name: "Pedido SD-1004" });
  await expect(detail).toContainText("Timbre 2");
  await page.keyboard.press("Escape");
  await expect(detail).toBeHidden();
  await noOverflow(page);
  await shot(page, "admin-orders");
});

test("login: una sola ventana con invitado, mayorista y administración oculta", async ({ page }) => {
  // No hay página de login: /dashboard sin sesión vuelve a la portada con la ventana en "Administración".
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/$/);
  const login = page.getByRole("dialog", { name: "Iniciar sesión" });
  await expect(login).toBeVisible();
  await expect(page.locator("#catalogo")).toBeAttached();
  await expect(login.getByRole("tab", { name: "Administración" })).toHaveAttribute("aria-selected", "true");
  await expect(login.getByTestId("login-showcase")).toHaveCount(0);
  await expect(login).toContainText("Merkado v3.0");
  await expect(login.getByRole("button", { name: /Solicitá una cuenta mayorista/ })).toHaveCount(0);
  await noOverflow(page);
  await page.waitForTimeout(500);
  await shot(page, "login");

  await login.getByLabel("Usuario o email").fill("admin@demo.example");
  await login.getByLabel("Remember my username").check();
  await page.goto("/login");
  const again = page.getByRole("dialog", { name: "Iniciar sesión" });
  await expect(again.getByLabel("Usuario o email")).toHaveValue("admin@demo.example");
  await expect(again.getByLabel("Remember my username")).toBeChecked();

  await again.getByRole("button", { name: "Forgot password?" }).click();
  await again.getByRole("button", { name: "Enviar instrucciones" }).click();
  await expect(again.getByRole("status")).toContainText("no se envía");
  await again.getByRole("button", { name: "Volver a iniciar sesión" }).click();

  await again.getByLabel("Usuario o email").fill("no-es-un-email");
  await again.getByRole("button", { name: "Iniciar Sesión" }).click();
  await expect(again.getByRole("alert")).toContainText("email");
  await again.getByLabel("Usuario o email").fill("admin@demo.example");
  await again.getByLabel("Contraseña").fill("mala");
  await again.getByRole("button", { name: "Iniciar Sesión" }).click();
  await expect(again.getByRole("alert").filter({ hasText: "incorrectos" })).toBeVisible();

  // La pestaña Cliente: mayorista con teléfono y PIN.
  await again.getByRole("tab", { name: "Cliente" }).click();
  await again.getByRole("button", { name: "Cuenta mayorista", exact: true }).click();
  await again.getByLabel("Teléfono / WhatsApp").fill("099 000 002");
  await again.getByLabel("PIN de 4 dígitos").fill("0000");
  await again.getByRole("button", { name: "Ingresar" }).click();
  await expect(again.getByRole("alert")).toContainText("incorrectos");
  await again.getByRole("button", { name: "Probar cuenta Mayorista Demo" }).click();
  await again.getByRole("button", { name: "Ingresar" }).click();
  await expect(again).toBeHidden();
  await expect(page).toHaveURL(/\/$/);
  await page.getByRole("button", { name: "Abrir carrito", exact: false }).first().waitFor();

  await page.evaluate(() => localStorage.clear());
  await page.goto("/login");
  await page.getByRole("dialog", { name: "Iniciar sesión" }).getByRole("button", { name: "Entrar como Admin" }).click();
  await expect(page).toHaveURL(/\/dashboard/);
  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("dialog", { name: "Iniciar sesión" })).toBeVisible();
});

test("configuración: cambiar la imagen de fondo guardada", async ({ page }) => {
  await loginAdmin(page);
  await page.getByRole("link", { name: "Configuración" }).click();
  const preview = page.getByTestId("background-preview");
  await expect(preview).toHaveCSS("background-image", /gondola/);
  const status = page.getByRole("status").filter({ hasText: /guard|restaur|imagen/i });
  const save = page.getByRole("button", { name: "Guardar Cambios" });

  await page.getByRole("button", { name: "Puesto de mercado" }).click();
  await expect(preview).toHaveCSS("background-image", /mercado/);
  await save.click();
  await expect(status).toContainText("guardados");
  await noOverflow(page);
  await shot(page, "admin-settings", true);
  await page.goto("/dashboard?tab=settings");

  await page.getByLabel("Subir imagen").setInputFiles("public/backgrounds/frutas.jpg");
  await expect(preview).toHaveCSS("background-image", /data:image\/jpeg/);
  await save.click();
  await expect(status).toContainText("guardados");
  await page.reload();
  await expect(preview).toHaveCSS("background-image", /data:image\/jpeg/);

  await page.getByLabel("URL de imagen propia").fill("/backgrounds/cosecha.jpg");
  await save.click();
  await expect(status).toContainText("guardados");
  await page.goto("/dashboard?tab=settings");
  await page.getByRole("button", { name: "Restaurar por defecto" }).click();
  await expect(preview).toHaveCSS("background-image", /gondola/);
});
