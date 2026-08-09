import type { User } from "@supabase/supabase-js";
import type { AuthIdentity, AuthProvider } from "./types";

export function toAuthIdentity(user: User): AuthIdentity {
  const providers = Array.from(new Set((user.identities ?? []).map((identity) => identity.provider).filter((provider): provider is AuthProvider => provider === "email" || provider === "google")));
  const displayName = String(user.user_metadata?.display_name ?? user.user_metadata?.full_name ?? user.email?.split("@")[0] ?? "Estudante");
  return { id: user.id, email: user.email ?? "", displayName, providers, canResetPassword: providers.includes("email") };
}
