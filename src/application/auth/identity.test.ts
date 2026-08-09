import { describe, expect, it } from "vitest";
import type { User } from "@supabase/supabase-js";
import { toAuthIdentity } from "./identity";

describe("toAuthIdentity", () => {
  it("exposes only safe identity fields and password capability", () => {
    const user = { id: "user-1", email: "user@example.com", user_metadata: { display_name: "Lucas" }, identities: [{ provider: "email" }, { provider: "google" }] } as unknown as User;
    expect(toAuthIdentity(user)).toEqual({ id: "user-1", email: "user@example.com", displayName: "Lucas", providers: ["email", "google"], canResetPassword: true });
    expect(toAuthIdentity(user)).not.toHaveProperty("access_token");
  });
  it("does not offer password reset to Google-only users", () => { const user = { id: "g", email: "g@example.com", user_metadata: {}, identities: [{ provider: "google" }] } as unknown as User; expect(toAuthIdentity(user).canResetPassword).toBe(false); });
});
