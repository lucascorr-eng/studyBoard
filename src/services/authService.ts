import { AuthService } from "@/application/auth/AuthService";
import { SupabaseAuthGateway } from "@/infrastructure/auth/SupabaseAuthGateway";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";

export async function createAuthService() { return new AuthService(new SupabaseAuthGateway(await createSupabaseServerClient())); }
export async function createAuthGateway() { return new SupabaseAuthGateway(await createSupabaseServerClient()); }
