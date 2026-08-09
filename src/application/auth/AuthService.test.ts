import { describe, expect, it, vi } from "vitest";
import type { AuthGateway } from "./AuthGateway";
import { AuthService } from "./AuthService";

const gateway = (overrides: Partial<AuthGateway> = {}): AuthGateway => ({ signUp: vi.fn(), signInWithPassword: vi.fn(), getOAuthUrl: vi.fn(), requestPasswordReset: vi.fn(), updatePassword: vi.fn(), signOut: vi.fn(), ...overrides });
describe("AuthService", () => {
  it("does not call the gateway for invalid signup", async () => { const auth = gateway(); const result = await new AuthService(auth).signUp({ displayName: "", email: "bad", password: "x", confirmPassword: "y", redirectTo: "http://localhost" }); expect(result.status).toBe("ERROR"); expect(auth.signUp).not.toHaveBeenCalled(); });
  it("returns the same neutral signup response when provider rejects", async () => { const ok = await new AuthService(gateway()).signUp({ displayName: "Lucas", email: "a@b.com", password: "12345678", confirmPassword: "12345678", redirectTo: "http://localhost" }); const failed = await new AuthService(gateway({ signUp: vi.fn().mockRejectedValue(new Error("already exists")) })).signUp({ displayName: "Lucas", email: "a@b.com", password: "12345678", confirmPassword: "12345678", redirectTo: "http://localhost" }); expect(failed).toEqual(ok); });
  it("maps every login failure to one public message", async () => { const result = await new AuthService(gateway({ signInWithPassword: vi.fn().mockRejectedValue(new Error("private provider detail")) })).signIn({ email: "a@b.com", password: "12345678" }); expect(result).toEqual({ status: "ERROR", message: "Email ou senha inválidos, ou conta ainda não confirmada." }); });
  it("returns a neutral recovery response on provider failure", async () => { const result = await new AuthService(gateway({ requestPasswordReset: vi.fn().mockRejectedValue(new Error("missing user")) })).requestPasswordReset("a@b.com", "http://localhost"); expect(result.status).toBe("SUCCESS"); expect(result.message).not.toContain("missing"); });
  it("updates a matching valid password", async () => { const auth = gateway(); expect((await new AuthService(auth).updatePassword("12345678", "12345678")).status).toBe("SUCCESS"); expect(auth.updatePassword).toHaveBeenCalledWith("12345678"); });
});
