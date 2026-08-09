"use client";
import Link from "next/link";
import { useState } from "react";
import type { AuthIdentity } from "@/application/auth/types";
import { signOutAction } from "@/app/actions/auth";
import { resetApplicationState } from "@/store/resetApplicationState";
import { discardActiveFocusSnapshot, getOfflineCoordinator, retryOfflineSync } from "@/services/applicationServices";
import { LocalDataImport } from "./LocalDataImport";
import { SettingsPage } from "./SettingsPage";

export function AccountSettingsPage({ identity }: { identity: AuthIdentity }) {
  const [logoutOptions, setLogoutOptions] = useState(false);
  const leave = async (mode: "keep" | "discard") => { if (mode === "discard" && !window.confirm("Descartar todas as alterações offline pendentes? Esta ação não pode ser desfeita.")) return; if (mode === "discard") await getOfflineCoordinator().discard(); await discardActiveFocusSnapshot(); resetApplicationState(); sessionStorage.removeItem("study-board:auth-identity"); await signOutAction(); };
  const syncAndLeave = async () => { await retryOfflineSync(); if ((await getOfflineCoordinator().pending()).length) { setLogoutOptions(true); return; } await leave("keep"); };
  return <div className="flex flex-1 flex-col"><main className="flex justify-center p-4 sm:p-6"><div className="w-full max-w-4xl space-y-6">
    <section className="rounded-xl border border-border bg-white p-6 shadow-sm"><h2 className="text-xl font-bold text-text-primary">Conta</h2><dl className="mt-5 grid gap-4 sm:grid-cols-2"><div><dt className="text-xs font-bold uppercase text-text-muted">Nome</dt><dd className="mt-1 text-text-primary">{identity.displayName}</dd></div><div><dt className="text-xs font-bold uppercase text-text-muted">Email</dt><dd className="mt-1 break-all text-text-primary">{identity.email}</dd></div><div><dt className="text-xs font-bold uppercase text-text-muted">Provedores</dt><dd className="mt-1 text-text-primary">{identity.providers.map((item) => item === "google" ? "Google" : "Email e senha").join(", ") || "Conta autenticada"}</dd></div></dl><div className="mt-6 flex flex-wrap gap-3">{identity.canResetPassword && <Link href="/recuperar-senha" className="rounded-lg border border-border px-4 py-2.5 font-semibold text-text-secondary">Redefinir senha</Link>}<button type="button" onClick={() => setLogoutOptions(true)} className="rounded-lg bg-danger px-4 py-2.5 font-semibold text-white">Sair</button></div>{logoutOptions && <div role="dialog" aria-modal="true" className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-4"><p className="font-semibold text-amber-900">Alterações offline pendentes</p><p className="mt-1 text-sm text-amber-800">Escolha como deseja sair. A fila mantida só poderá ser retomada por esta mesma conta.</p><div className="mt-3 flex flex-wrap gap-2"><button type="button" onClick={() => void syncAndLeave()} className="rounded bg-primary px-3 py-2 text-sm font-semibold text-white">Sincronizar e sair</button><button type="button" onClick={() => void leave("keep")} className="rounded border border-border px-3 py-2 text-sm font-semibold">Manter fila e sair</button><button type="button" onClick={() => void leave("discard")} className="rounded border border-danger px-3 py-2 text-sm font-semibold text-danger">Descartar e sair</button><button type="button" onClick={() => setLogoutOptions(false)} className="px-3 py-2 text-sm">Cancelar</button></div></div>}</section>
    <LocalDataImport email={identity.email} />
  </div></main><SettingsPage /></div>;
}
