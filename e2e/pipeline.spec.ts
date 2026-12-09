import { expect, test } from "@playwright/test";

test("pipeline: recibidos, confirmados, en camino y completados", async ({ page, isMobile }) => {
  test.skip(isMobile, "Se prueba en escritorio.");
  const errors: string[] = [];
  page.on("console", (m) => ["error", "warning"].includes(m.type()) && errors.push(m.text()));
  await page.goto("/login");
  await page.getByRole("button", { name: "Entrar como Admin" }).click();
  await page.waitForURL(/dashboard/);

  // Pedidos es el primer ítem y muestra los KPIs y la lista.
  const nav = page.getByRole("navigation", { name: "Secciones del panel" });
  await expect(nav.getByRole("link").first()).toHaveText("Pedidos");
  await expect(page.getByText("Total Ventas")).toBeVisible();
  await expect(page.getByTestId(/^order-SD-/).first()).toBeVisible();

  await nav.getByRole("link", { name: "Pipeline" }).click();
  for (const name of ["Recibidos", "Confirmados", "En camino", "Completados"]) await expect(page.getByRole("region", { name, exact: true })).toBeVisible();

  // Un pedido recibido avanza etapa por etapa hasta completarse.
  const received = page.getByRole("region", { name: "Recibidos", exact: true });
  const card = received.getByRole("listitem").first();
  const id = (await card.getAttribute("data-testid"))!.replace("pipeline-", "");
  const stage = (name: string) => page.getByRole("region", { name, exact: true }).getByTestId(`pipeline-${id}`);
  await card.getByRole("button", { name: /Confirmar/ }).click();
  await expect(stage("Confirmados")).toBeVisible();
  await stage("Confirmados").getByRole("button", { name: /Enviar/ }).click();
  await expect(stage("En camino")).toBeVisible();
  await stage("En camino").getByRole("button", { name: /Marcar entregado/ }).click();
  await expect(stage("Completados")).toBeVisible();
  expect(errors).toEqual([]);
});
