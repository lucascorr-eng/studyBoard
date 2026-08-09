import { AuthService } from "@/application/auth/AuthService";
import { SupabaseAuthGateway } from "@/infrastructure/auth/SupabaseAuthGateway";
import { createSupabaseBrowserClient } from "@/infrastructure/supabase/browser";

function gateway() {
  return new SupabaseAuthGateway(createSupabaseBrowserClient());
}

/** Browser composition only. Components depend on this service, never on the SDK. */
export function createBrowserAuthService() {
  return new AuthService(gateway());
}

export function createBrowserAuthGateway() {
  return gateway();
}
