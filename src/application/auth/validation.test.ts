import { describe, expect, it } from "vitest";
import { normalizeEmail, sanitizeNextPath, validateCredentials } from "./validation";

describe("auth validation", () => {
  it("normalizes email and accepts valid credentials", () => {
    expect(normalizeEmail("  User@Example.COM ")).toBe("user@example.com");
    expect(validateCredentials({ displayName: "Lucas", email: "user@example.com", password: "12345678", confirmPassword: "12345678" })).toBeUndefined();
  });
  it("reports invalid signup fields", () => {
    expect(validateCredentials({ displayName: " ", email: "bad", password: "short", confirmPassword: "different" })).toEqual({ displayName: expect.any(String), email: expect.any(String), password: expect.any(String), confirmPassword: expect.any(String) });
  });
  it.each(["https://evil.test", "//evil.test", "/auth/callback", "%2F%2Fevil.test", "/unknown", "/\\evil"])("rejects unsafe redirect %s", (value) => expect(sanitizeNextPath(value)).toBe("/"));
  it("keeps allowlisted internal redirects", () => expect(sanitizeNextPath("/planejamento?week=1")).toBe("/planejamento?week=1"));
});
