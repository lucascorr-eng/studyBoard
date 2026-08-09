import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const publicRoutes = ["/entrar", "/cadastro", "/recuperar-senha", "/erro-autenticacao"];

for (const route of publicRoutes) {
  test(`${route} is accessible without critical violations`, async ({ page }) => {
    await page.goto(route);
    await expect(page.locator("main")).toBeVisible();
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations.filter((violation) => ["critical", "serious"].includes(violation.impact ?? ""))).toEqual([]);
  });
}

test("unknown route has an accessible recovery path", async ({ page }) => {
  await page.goto("/rota-inexistente");
  const recovery = page.locator("main.w-full");
  await expect(recovery.getByRole("heading", { name: "Esta página não existe" })).toBeVisible();
  await recovery.getByRole("link", { name: "Voltar ao início" }).focus();
  await expect(recovery.getByRole("link", { name: "Voltar ao início" })).toBeFocused();
});
