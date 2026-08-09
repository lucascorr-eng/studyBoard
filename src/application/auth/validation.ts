import type { AuthActionState } from "./types";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const normalizeEmail = (value: string) => value.trim().toLowerCase();

export function validateCredentials(input: { displayName?: string; email: string; password: string; confirmPassword?: string }): AuthActionState["fields"] {
  const fields: NonNullable<AuthActionState["fields"]> = {};
  if (input.displayName !== undefined && (input.displayName.trim().length < 2 || input.displayName.trim().length > 120)) fields.displayName = "Informe um nome entre 2 e 120 caracteres.";
  if (!EMAIL_PATTERN.test(normalizeEmail(input.email))) fields.email = "Informe um email válido.";
  if (input.password.length < 8) fields.password = "A senha deve ter pelo menos 8 caracteres.";
  if (input.confirmPassword !== undefined && input.password !== input.confirmPassword) fields.confirmPassword = "As senhas não coincidem.";
  return Object.keys(fields).length ? fields : undefined;
}

const ALLOWED_NEXT = new Set(["/", "/planejamento", "/relatorio", "/configuracoes", "/redefinir-senha"]);
export function sanitizeNextPath(value: string | null | undefined, fallback = "/"): string {
  if (!value) return fallback;
  let decoded = value;
  try { decoded = decodeURIComponent(value); } catch { return fallback; }
  if (!decoded.startsWith("/") || decoded.startsWith("//") || decoded.includes(":") || decoded.includes("\\")) return fallback;
  const [path] = decoded.split(/[?#]/);
  return ALLOWED_NEXT.has(path) ? decoded : fallback;
}
