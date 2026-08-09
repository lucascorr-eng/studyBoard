import { NextResponse } from "next/server";
import { sanitizeNextPath } from "@/application/auth/validation";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url); const code = url.searchParams.get("code"); const next = sanitizeNextPath(url.searchParams.get("next"));
  if (code) { const { error } = await (await createSupabaseServerClient()).auth.exchangeCodeForSession(code); if (!error) { const response = NextResponse.redirect(new URL(next, url.origin)); if (next === "/redefinir-senha") response.cookies.set("study-board-recovery", "1", { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 600, path: "/" }); return response; } }
  return NextResponse.redirect(new URL("/erro-autenticacao", url.origin));
}
