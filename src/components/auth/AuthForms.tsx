"use client";

import Link from "next/link";
import { useState, useTransition, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { updatePasswordAction } from "@/app/actions/auth";
import { initialAuthActionState, type AuthActionState } from "@/application/auth/types";
import { getAppOrigin } from "@/infrastructure/supabase/env";
import { createBrowserAuthGateway, createBrowserAuthService } from "@/services/browserAuthService";

const inputClass = "mt-1.5 w-full rounded-lg border border-border-light bg-white px-3 py-2.5 text-text-primary outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";
function Feedback({ state }: { state: AuthActionState }) { return state.message ? <p role={state.status === "ERROR" ? "alert" : "status"} className={`rounded-lg p-3 text-sm ${state.status === "ERROR" ? "bg-red-50 text-danger" : "bg-emerald-50 text-emerald-700"}`}>{state.message}</p> : null; }
function Field({ name, label, type = "text", error, autoComplete }: { name: string; label: string; type?: string; error?: string; autoComplete?: string }) { return <label className="block text-sm font-semibold text-text-secondary">{label}<input name={name} type={type} required aria-invalid={Boolean(error)} aria-describedby={error ? `${name}-error` : undefined} autoComplete={autoComplete} className={inputClass} />{error && <span id={`${name}-error`} className="mt-1 block text-sm text-danger">{error}</span>}</label>; }
function Submit({ pending, children }: { pending: boolean; children: ReactNode }) { return <button type="submit" disabled={pending} className="w-full rounded-lg bg-primary px-4 py-2.5 font-semibold text-white disabled:opacity-50">{pending ? "Aguarde…" : children}</button>; }

function useBrowserSubmission(run: (form: FormData) => Promise<AuthActionState>) {
  const [state, setState] = useState<AuthActionState>(initialAuthActionState);
  const [pending, setPending] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    try { setState(await run(form)); }
    catch { setState({ status: "ERROR", message: "Não foi possível concluir a autenticação. Tente novamente." }); }
    finally { setPending(false); }
  };
  return { state, pending, submit };
}

const value = (form: FormData, key: string) => String(form.get(key) ?? "");

export function LoginForm({ next = "/" }: { next?: string }) {
  const router = useRouter();
  const { state, pending, submit } = useBrowserSubmission(async (form) => {
    const result = await createBrowserAuthService().signIn({ email: value(form, "email"), password: value(form, "password") });
    if (result.status === "SUCCESS") { router.replace(next); router.refresh(); }
    return result;
  });
  const [oauthError, setOauthError] = useState<string | null>(null);
  const google = async () => {
    setOauthError(null);
    try { const url = await createBrowserAuthGateway().getOAuthUrl({ provider: "google", redirectTo: `${getAppOrigin()}/auth/callback?next=${encodeURIComponent(next)}` }); window.location.assign(url); }
    catch { setOauthError("Não foi possível iniciar a autenticação com Google. Tente novamente."); }
  };
  return <div className="space-y-4"><form onSubmit={submit} className="space-y-4"><Field name="email" label="Email" type="email" autoComplete="email" error={state.fields?.email}/><Field name="password" label="Senha" type="password" autoComplete="current-password" error={state.fields?.password}/><Feedback state={state}/><Submit pending={pending}>Entrar</Submit></form><button type="button" onClick={() => void google()} className="w-full rounded-lg border border-border px-4 py-2.5 font-semibold text-text-secondary hover:bg-background-task">Continuar com Google</button>{oauthError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-danger">{oauthError}</p>}<div className="flex justify-between text-sm"><Link className="text-primary underline" href="/recuperar-senha">Esqueci minha senha</Link><Link className="text-primary underline" href="/cadastro">Criar conta</Link></div></div>;
}

export function SignUpForm() {
  const { state, pending, submit } = useBrowserSubmission((form) => createBrowserAuthService().signUp({ displayName: value(form, "displayName"), email: value(form, "email"), password: value(form, "password"), confirmPassword: value(form, "confirmPassword"), redirectTo: `${getAppOrigin()}/auth/callback` }));
  return <form onSubmit={submit} className="space-y-4"><Field name="displayName" label="Nome de exibição" autoComplete="name" error={state.fields?.displayName}/><Field name="email" label="Email" type="email" autoComplete="email" error={state.fields?.email}/><Field name="password" label="Senha" type="password" autoComplete="new-password" error={state.fields?.password}/><Field name="confirmPassword" label="Confirmar senha" type="password" autoComplete="new-password" error={state.fields?.confirmPassword}/><Feedback state={state}/><Submit pending={pending}>Criar conta</Submit></form>;
}

export function RecoveryForm() {
  const { state, pending, submit } = useBrowserSubmission((form) => createBrowserAuthService().requestPasswordReset(value(form, "email"), `${getAppOrigin()}/auth/callback?next=${encodeURIComponent("/redefinir-senha")}`));
  return <form onSubmit={submit} className="space-y-4"><Field name="email" label="Email" type="email" autoComplete="email" error={state.fields?.email}/><Feedback state={state}/><Submit pending={pending}>Enviar instruções</Submit></form>;
}

export function UpdatePasswordForm() {
  const [state, setState] = useState<AuthActionState>(initialAuthActionState);
  const [pending, startTransition] = useTransition();
  const submit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); const form = new FormData(event.currentTarget); startTransition(async () => setState(await updatePasswordAction(initialAuthActionState, form))); };
  return <form onSubmit={submit} className="space-y-4"><Field name="password" label="Nova senha" type="password" autoComplete="new-password" error={state.fields?.password}/><Field name="confirmPassword" label="Confirmar nova senha" type="password" autoComplete="new-password" error={state.fields?.confirmPassword}/><Feedback state={state}/><Submit pending={pending}>Atualizar senha</Submit></form>;
}
