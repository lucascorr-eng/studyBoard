import type { SupabaseClient } from "@supabase/supabase-js";
import type { AuthGateway } from "@/application/auth/AuthGateway";

const ensure = (error: { message: string } | null) => { if (error) throw new Error(error.message); };
export class SupabaseAuthGateway implements AuthGateway {
  constructor(private readonly client: SupabaseClient) {}
  async signUp(input: { displayName: string; email: string; password: string; redirectTo: string }) {
    const { error } = await this.client.auth.signUp({ email: input.email, password: input.password, options: { emailRedirectTo: input.redirectTo, data: { display_name: input.displayName } } }); ensure(error);
  }
  async signInWithPassword(input: { email: string; password: string }) { const { error } = await this.client.auth.signInWithPassword(input); ensure(error); }
  async getOAuthUrl(input: { provider: "google"; redirectTo: string }) { const { data, error } = await this.client.auth.signInWithOAuth({ provider: input.provider, options: { redirectTo: input.redirectTo, skipBrowserRedirect: true } }); ensure(error); if (!data.url) throw new Error("OAuth indisponível"); return data.url; }
  async requestPasswordReset(input: { email: string; redirectTo: string }) { const { error } = await this.client.auth.resetPasswordForEmail(input.email, { redirectTo: input.redirectTo }); ensure(error); }
  async updatePassword(password: string) { const { error } = await this.client.auth.updateUser({ password }); ensure(error); }
  async signOut() { const { error } = await this.client.auth.signOut(); ensure(error); }
}
