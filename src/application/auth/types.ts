export type AuthProvider = "email" | "google";

export interface AuthIdentity {
  id: string;
  email: string;
  displayName: string;
  providers: AuthProvider[];
  canResetPassword: boolean;
}

export interface AuthActionState {
  status: "IDLE" | "ERROR" | "SUCCESS";
  message?: string;
  fields?: Partial<Record<"displayName" | "email" | "password" | "confirmPassword", string>>;
}

export const initialAuthActionState: AuthActionState = { status: "IDLE" };
