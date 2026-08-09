import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { sanitizeNextPath } from "@/application/auth/validation";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";

const allowed = new Set<EmailOtpType>(["signup", "email", "recovery", "invite", "email_change"]);
export async function GET(request: Request) {
  const url = new URL(request.url); const token_hash = url.searchParams.get("token_hash"); const rawType = url.searchParams.get("type") as EmailOtpType | null;
  if (token_hash && rawType && allowed.has(rawType)) { const { error } = await (await createSupabaseServerClient()).auth.verifyOtp({ token_hash, type: rawType }); if (!error) { const fallback = rawType === "recovery" ? "/redefinir-senha" : "/"; const response = NextResponse.redirect(new URL(sanitizeNextPath(url.searchParams.get("next"), fallback), url.origin)); if (rawType === "recovery") response.cookies.set("study-board-recovery", "1", { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 600, path: "/" }); return response; } }
  return NextResponse.redirect(new URL("/erro-autenticacao", url.origin));
}
