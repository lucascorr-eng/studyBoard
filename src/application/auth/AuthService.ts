import type { AuthGateway } from "./AuthGateway";
import type { AuthActionState } from "./types";
import { normalizeEmail, validateCredentials } from "./validation";

const genericError = "Não foi possível concluir a autenticação. Tente novamente.";
export class AuthService {
  constructor(private readonly gateway: AuthGateway) {}

  async signUp(input: { displayName: string; email: string; password: string; confirmPassword: string; redirectTo: string }): Promise<AuthActionState> {
    const fields = validateCredentials(input);
    if (fields) return { status: "ERROR", fields, message: "Revise os campos informados." };
    try { await this.gateway.signUp({ ...input, displayName: input.displayName.trim(), email: normalizeEmail(input.email) }); }
    catch { /* Deliberately return the same public response to avoid account enumeration. */ }
    return { status: "SUCCESS", message: "Se o cadastro puder ser concluído, você receberá um email de confirmação." };
  }

  async signIn(input: { email: string; password: string }): Promise<AuthActionState> {
    const fields = validateCredentials(input);
    if (fields) return { status: "ERROR", fields, message: "Revise os campos informados." };
    try { await this.gateway.signInWithPassword({ email: normalizeEmail(input.email), password: input.password }); return { status: "SUCCESS" }; }
    catch { return { status: "ERROR", message: "Email ou senha inválidos, ou conta ainda não confirmada." }; }
  }

  async requestPasswordReset(email: string, redirectTo: string): Promise<AuthActionState> {
    const fields = validateCredentials({ email, password: "12345678" });
    if (fields?.email) return { status: "ERROR", fields: { email: fields.email }, message: "Revise o email informado." };
    try { await this.gateway.requestPasswordReset({ email: normalizeEmail(email), redirectTo }); } catch { /* neutral response */ }
    return { status: "SUCCESS", message: "Se houver uma conta compatível, enviaremos instruções de recuperação." };
  }

  async updatePassword(password: string, confirmPassword: string): Promise<AuthActionState> {
    const fields = validateCredentials({ email: "valid@example.com", password, confirmPassword });
    if (fields) return { status: "ERROR", fields, message: "Revise a nova senha." };
    try { await this.gateway.updatePassword(password); return { status: "SUCCESS", message: "Senha atualizada. Entre novamente com a nova senha." }; }
    catch { return { status: "ERROR", message: genericError }; }
  }
}
