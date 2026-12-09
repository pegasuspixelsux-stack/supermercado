import { expect, test } from "@playwright/test";

test("inicio de sesión sobre la portada, invitado y solicitud de cuenta mayorista", async ({ page, isMobile }) => {
  test.skip(isMobile, "El botón vive en el menú de escritorio.");
  const errors: string[] = [];
  page.on("console", (m) => ["error", "warning"].includes(m.type()) && errors.push(m.text()));
  await page.goto("/");
  await page.getByRole("button", { name: "Iniciar sesión", exact: true }).click();
  const login = page.getByRole("dialog", { name: "Iniciar sesión" });
  await expect(login.getByRole("heading", { name: "Iniciar sesión" })).toBeVisible();
  await expect(page).toHaveURL(/\/$/);

  // Una sola ventana: la pestaña de administración está oculta hasta pedirla.
  await expect(login.getByRole("tab")).toHaveCount(0);
  await expect(login.getByRole("button", { name: "Seguir como invitado" })).toBeVisible();
  await expect(login.getByLabel("Teléfono / WhatsApp")).toBeHidden();
  const guestBox = (await login.getByRole("button", { name: "Seguir como invitado" }).boundingBox())!;
  const wholesaleBox = (await login.getByRole("button", { name: "Cuenta mayorista", exact: true }).boundingBox())!;
  expect(Math.round(guestBox.width)).toBe(Math.round(wholesaleBox.width));
  await login.getByRole("button", { name: "Cuenta mayorista", exact: true }).click();
  await expect(login.getByLabel("Teléfono / WhatsApp")).toBeVisible();

  // Solicitud de cuenta mayorista.
  await login.getByRole("button", { name: "Solicitá una cuenta mayorista" }).click();
  const request = page.getByRole("dialog", { name: "Solicitar cuenta mayorista" });
  await request.getByRole("button", { name: "Enviar solicitud" }).click();
  await expect(request.getByRole("alert")).toContainText("nombre del negocio");
  await request.getByLabel("Nombre del negocio").fill("Almacén Nuevo");
  await request.getByLabel("Teléfono / WhatsApp").fill("099 777 666");
  await request.getByRole("button", { name: "Enviar solicitud" }).click();
  await expect(request.getByRole("status")).toContainText("Recibimos tu solicitud");
  await request.getByRole("button", { name: "Listo" }).click();

  // El admin la ve y la aprueba: se crea la cuenta con un PIN.
  await page.goto("/login");
  await page.getByRole("button", { name: "Entrar como Admin" }).click();
  await page.waitForURL(/dashboard/);
  await page.goto("/dashboard?tab=wholesale");
  const row = page.getByTestId("wholesale-request").filter({ hasText: "Almacén Nuevo" });
  await row.getByRole("button", { name: /Aprobar/ }).click();
  await expect(page.getByTestId("wholesale-client").filter({ hasText: "Almacén Nuevo" })).toBeVisible();
  await expect(page.getByText(/PIN asignado: \d{4}/)).toBeAttached();

  // Invitado desde la ventana de inicio de sesión.
  await page.evaluate(() => localStorage.clear());
  await page.goto("/");
  await page.getByRole("button", { name: "Iniciar sesión", exact: true }).click();
  await page.getByRole("dialog", { name: "Iniciar sesión" }).getByRole("button", { name: "Seguir como invitado" }).click();
  await expect(page.getByRole("button", { name: "Invitado", exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});
