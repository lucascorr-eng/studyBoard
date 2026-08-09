"use server";

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import type { AuthActionState } from "@/application/auth/types";
import { sanitizeNextPath } from "@/application/auth/validation";
import { getAppOrigin } from "@/infrastructure/supabase/env";
import { createAuthGateway, createAuthService } from "@/services/authService";

const value = (form: FormData, key: string) => String(form.get(key) ?? "");
export async function signUpAction(_: AuthActionState, form: FormData): Promise<AuthActionState> {
  return (await createAuthService()).signUp({ displayName: value(form, "displayName"), email: value(form, "email"), password: value(form, "password"), confirmPassword: value(form, "confirmPassword"), redirectTo: `${getAppOrigin()}/auth/callback` });
}
export async function signInAction(_: AuthActionState, form: FormData): Promise<AuthActionState> {
  const result = await (await createAuthService()).signIn({ email: value(form, "email"), password: value(form, "password") });
  if (result.status === "SUCCESS") redirect(sanitizeNextPath(value(form, "next")));
  return result;
}
export async function requestPasswordResetAction(_: AuthActionState, form: FormData): Promise<AuthActionState> {
  return (await createAuthService()).requestPasswordReset(value(form, "email"), `${getAppOrigin()}/auth/callback?next=${encodeURIComponent("/redefinir-senha")}`);
}
export async function updatePasswordAction(_: AuthActionState, form: FormData): Promise<AuthActionState> {
  const cookieStore = await cookies();
  if (cookieStore.get("study-board-recovery")?.value !== "1") return { status: "ERROR", message: "A solicitação de recuperação expirou. Peça um novo link." };
  const result = await (await createAuthService()).updatePassword(value(form, "password"), value(form, "confirmPassword"));
  if (result.status === "SUCCESS") { cookieStore.delete("study-board-recovery"); await (await createAuthGateway()).signOut(); redirect("/entrar?status=password-updated"); }
  return result;
}
export async function googleSignInAction(form: FormData) {
  const next = sanitizeNextPath(value(form, "next"));
  try { const url = await (await createAuthGateway()).getOAuthUrl({ provider: "google", redirectTo: `${getAppOrigin()}/auth/callback?next=${encodeURIComponent(next)}` }); redirect(url); }
  catch (error) { if (error && typeof error === "object" && "digest" in error) throw error; redirect("/erro-autenticacao"); }
}
export async function signOutAction() { await (await createAuthGateway()).signOut(); redirect("/entrar?status=logout"); }
