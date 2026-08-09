import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const protectedPaths = ["/", "/planejamento", "/relatorio", "/configuracoes"];
const publicAuthPaths = ["/entrar", "/cadastro"];
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL; const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return response;
  const supabase = createServerClient(url, key, { cookies: { getAll: () => request.cookies.getAll(), setAll: (items) => { items.forEach(({ name, value }) => request.cookies.set(name, value)); response = NextResponse.next({ request }); items.forEach(({ name, value, options }) => response.cookies.set(name, value, options)); } } });
  const { data } = await supabase.auth.getUser(); const pathname = request.nextUrl.pathname;
  const isProtected = protectedPaths.includes(pathname);
  if (isProtected && !data.user) { const target = request.nextUrl.clone(); target.pathname = "/entrar"; target.search = pathname === "/" ? "" : `?next=${encodeURIComponent(pathname)}`; return NextResponse.redirect(target); }
  if (data.user && publicAuthPaths.includes(pathname)) { const target = request.nextUrl.clone(); target.pathname = "/"; target.search = ""; return NextResponse.redirect(target); }
  return response;
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"] };
