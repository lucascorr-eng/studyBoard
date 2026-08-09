import "server-only";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { toAuthIdentity } from "./identity";
import type { AuthIdentity } from "./types";

export async function getOptionalAuthIdentity(): Promise<AuthIdentity | null> {
  try { const { data, error } = await (await createSupabaseServerClient()).auth.getUser(); return error || !data.user ? null : toAuthIdentity(data.user); }
  catch { return null; }
}
export async function requireAuthIdentity(): Promise<AuthIdentity> { const identity = await getOptionalAuthIdentity(); if (!identity) redirect("/entrar"); return identity; }
