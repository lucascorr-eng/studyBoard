import { expect, test, type APIRequestContext } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { existsSync, readFileSync } from "node:fs";

const mailpitUrl = process.env.E2E_MAILPIT_URL ?? "http://127.0.0.1:54324";
const localEnvironment = existsSync(".env.local")
  ? Object.fromEntries(readFileSync(".env.local", "utf8").split(/\r?\n/).filter(Boolean).map((line) => {
    const separator = line.indexOf("=");
    return [line.slice(0, separator), line.slice(separator + 1)];
  }))
  : {};
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? localEnvironment.NEXT_PUBLIC_SUPABASE_URL;
const supabasePublishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? localEnvironment.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

async function createConfirmedEmailCandidate(email: string, password: string) {
  if (!supabaseUrl || !supabasePublishableKey) throw new Error("O ambiente E2E precisa de credenciais públicas do Supabase.");
  const client = createClient(supabaseUrl, supabasePublishableKey);
  const { error } = await client.auth.signUp({ email, password, options: { emailRedirectTo: "http://localhost:3000/entrar" } });
  expect(error).toBeNull();
  return client;
}

async function verifyMailpitLink(client: { auth: { verifyOtp: (input: { token_hash: string; type: "signup" }) => Promise<{ error: { message: string } | null }> } }, confirmation: string) {
  const url = new URL(confirmation);
  const token = url.searchParams.get("token");
  expect(token).toBeTruthy();
  const { error } = await client.auth.verifyOtp({ token_hash: token!, type: "signup" });
  expect(error).toBeNull();
}

async function confirmationLink(request: APIRequestContext, email: string) {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const listing = await request.get(`${mailpitUrl}/api/v1/messages`);
    const payload = await listing.json() as { messages?: Array<{ ID: string; To?: Array<{ Address?: string }> }> };
    const message = payload.messages?.find((candidate) => candidate.To?.some((recipient) => recipient.Address === email));
    if (message) {
      const detail = await request.get(`${mailpitUrl}/api/v1/message/${message.ID}`);
      const body = JSON.stringify(await detail.json());
      const match = body.match(/http:\/\/127\.0\.0\.1:54321\/auth\/v1\/verify\?[^"\s<]+/);
      if (match) return match[0].replace(/\\u0026/g, "&");
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error("Confirmation email was not received by Mailpit.");
}

test.describe("local real email authentication", () => {
  test.skip(Boolean(process.env.E2E_BASE_URL) && process.env.E2E_LOCAL_MAILPIT !== "1", "Local Mailpit confirmation is only available in the local Supabase environment.");

  test("signup interface, real email confirmation, login and protected workspace", async ({ page, request }) => {
    const password = "e2e-password-9A";
    await page.goto("/cadastro");
    await page.getByLabel("Nome de exibição").fill("Conta E2E");
    await page.getByLabel("Email").fill(`signup-${Date.now()}-${Math.random().toString(16).slice(2)}@example.com`);
    await page.getByLabel("Senha", { exact: true }).fill(password);
    await page.getByLabel("Confirmar senha").fill(password);
    await page.getByRole("button", { name: "Criar conta" }).click();
    await expect(page.getByRole("status")).toContainText("email de confirmação");

    const email = `e2e-${Date.now()}-${Math.random().toString(16).slice(2)}@example.com`;
    const client = await createConfirmedEmailCandidate(email, password);
    await verifyMailpitLink(client, await confirmationLink(request, email));
    const directLogin = await client.auth.signInWithPassword({ email, password });
    expect(directLogin.error).toBeNull();
    await page.goto("/entrar");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Senha").fill(password);
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("banner")).toBeVisible();

    await page.goto("/planejamento");
    await expect(page.getByRole("heading", { name: "PLANEJAMENTO" })).toBeVisible();
    const goal = `Meta E2E ${Date.now()}`;
    await page.getByLabel("Adicionar meta").fill(goal);
    await page.getByLabel("Adicionar meta").press("Enter");
    await expect(page.getByText(goal)).toBeVisible();

    await page.goto("/");
    const checklistItem = `Checklist E2E ${Date.now()}`;
    await page.getByLabel("Novo item do checklist").fill(checklistItem);
    await page.getByLabel("Novo item do checklist").press("Enter");
    await expect(page.getByText(checklistItem)).toBeVisible();
    await page.getByRole("button", { name: `Concluir ${checklistItem}` }).click();
    await expect(page.getByRole("button", { name: `Reabrir ${checklistItem}` })).toBeVisible();

    await page.getByLabel("Abrir temporizador de foco").click();
    await expect(page.getByRole("dialog", { name: "Sessão de foco" })).toBeVisible();
    await page.getByRole("button", { name: "Cronômetro" }).click();
    await page.getByRole("button", { name: "Iniciar" }).click();
    await expect(page.getByRole("button", { name: "Concluir" })).toBeVisible();
    await page.getByRole("button", { name: "Cancelar" }).click();

    await page.goto("/configuracoes");
    await expect(page.getByRole("heading", { name: "Preferências da conta" })).toBeVisible();
    await page.getByLabel("Nome de exibição").fill("Conta E2E atualizada");
    await page.getByRole("button", { name: "Salvar preferências" }).click();
    await expect(page.getByRole("status")).toContainText("Preferências salvas");

    await page.goto("/relatorio");
    await expect(page.getByRole("heading", { name: "RELATÓRIO" })).toBeVisible();
  });
});
