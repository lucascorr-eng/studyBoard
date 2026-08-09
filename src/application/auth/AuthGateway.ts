export interface AuthGateway {
  signUp(input: { displayName: string; email: string; password: string; redirectTo: string }): Promise<void>;
  signInWithPassword(input: { email: string; password: string }): Promise<void>;
  getOAuthUrl(input: { provider: "google"; redirectTo: string }): Promise<string>;
  requestPasswordReset(input: { email: string; redirectTo: string }): Promise<void>;
  updatePassword(password: string): Promise<void>;
  signOut(): Promise<void>;
}
