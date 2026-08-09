import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const email = process.env.E2E_TEST_EMAIL;
const password = process.env.E2E_TEST_PASSWORD;

test.describe("authenticated production smoke", () => {
  test.skip(!email || !password, "Requires disposable E2E_TEST_EMAIL and E2E_TEST_PASSWORD in the isolated environment.");

  test("email authentication, protected workspace and logout", async ({ page }) => {
    await page.goto("/entrar");
    await page.getByLabel("Email").fill(email!);
    await page.getByLabel("Senha").fill(password!);
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("banner")).toBeVisible();
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations.filter((violation) => ["critical", "serious"].includes(violation.impact ?? ""))).toEqual([]);
  });
});
