"use client";

import { useState, type FormEvent } from "react";
import type { PreferencesInput } from "@/application/services/PreferencesService";
import { isIANATimeZone, type ThemePreference } from "@/domain/entities";
import { usePreferencesStore } from "@/store/usePreferencesStore";

const numberFields = [
  ["dailyFocusGoalMinutes", "Meta diária de foco", 1, 1440, "minutos"],
  ["pomodoroWorkMinutes", "Duração do foco", 1, 180, "minutos"],
  ["pomodoroShortBreakMinutes", "Pausa curta", 1, 60, "minutos"],
  ["pomodoroLongBreakMinutes", "Pausa longa", 1, 60, "minutos"],
  ["pomodoroLongBreakEvery", "Focos antes da pausa longa", 1, 12, "ciclos"],
] as const;

export function SettingsPage() {
  const { preferences, status, error, save, retry } = usePreferencesStore();
  if (!preferences || status === "IDLE" || status === "LOADING") return <main aria-busy="true" className="flex flex-1 p-4 sm:p-6"><div className="h-[620px] w-full animate-pulse rounded-xl bg-white" /></main>;
  return <SettingsForm key={preferences.updatedAt} initial={preferences} status={status} error={error} save={save} retry={retry} />;
}

function SettingsForm({ initial, status, error, save, retry }: { initial: PreferencesInput; status: "IDLE" | "LOADING" | "READY" | "SAVING" | "ERROR"; error: string | null; save(input: PreferencesInput): Promise<boolean>; retry(): Promise<void> }) {
  const [form, setForm] = useState<PreferencesInput>({ ...initial });
  const [saved, setSaved] = useState(false);
  const update = <K extends keyof PreferencesInput>(key: K, value: PreferencesInput[K]) => { setSaved(false); setForm((current) => ({ ...current, [key]: value })); };
  async function submit(event: FormEvent) { event.preventDefault(); setSaved(await save(form)); }
  const nameInvalid = !form.displayName.trim(); const zoneInvalid = !isIANATimeZone(form.timeZone);
  return <main className="flex flex-1 justify-center overflow-x-hidden p-4 sm:p-6">
    <form onSubmit={submit} className="min-w-0 w-full max-w-4xl space-y-6" noValidate>
      <section className="min-w-0 overflow-hidden rounded-xl border border-border bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-lg font-bold text-text-primary">Perfil local</h2>
        <p className="mt-1 text-sm text-text-description">Seu perfil permanece somente neste navegador. Conta, senha e autenticação serão habilitadas em uma etapa futura.</p>
        <label className="mt-5 block text-sm font-semibold text-text-secondary" htmlFor="displayName">Nome de exibição</label>
        <input id="displayName" value={form.displayName} onChange={(event) => update("displayName", event.target.value)} aria-invalid={nameInvalid} aria-describedby={nameInvalid ? "displayName-error" : undefined} className="mt-2 w-full rounded-lg border border-border-light bg-white px-3 py-2.5 text-text-primary outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" />
        {nameInvalid && <p id="displayName-error" role="alert" className="mt-1 text-sm text-danger">Informe um nome.</p>}
      </section>
      <section className="min-w-0 overflow-hidden rounded-xl border border-border bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-lg font-bold text-text-primary">Aparência</h2>
        <fieldset className="mt-4 grid gap-3 sm:grid-cols-3"><legend className="sr-only">Tema</legend>{(["LIGHT", "DARK", "SYSTEM"] as ThemePreference[]).map((theme) => <label key={theme} className="flex cursor-pointer items-center gap-2 rounded-lg border border-border-light p-3 text-sm font-semibold text-text-secondary"><input type="radio" name="theme" checked={form.theme === theme} onChange={() => update("theme", theme)} />{{LIGHT:"Claro",DARK:"Escuro",SYSTEM:"Sistema"}[theme]}</label>)}</fieldset>
      </section>
      <section className="min-w-0 overflow-hidden rounded-xl border border-border bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-lg font-bold text-text-primary">Foco e Pomodoro</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">{numberFields.map(([key,label,min,max,suffix]) => <label key={key} className="text-sm font-semibold text-text-secondary">{label}<span className="mt-2 flex items-center rounded-lg border border-border-light bg-white focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20"><input type="number" min={min} max={max} value={form[key]} onChange={(event) => update(key, Number(event.target.value))} className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-text-primary outline-none" /><span className="pr-3 text-xs text-text-muted">{suffix}</span></span></label>)}</div>
        <label className="mt-4 block text-sm font-semibold text-text-secondary" htmlFor="timeZone">Timezone padrão para novas sessões</label>
        <input id="timeZone" value={form.timeZone} onChange={(event) => update("timeZone", event.target.value)} aria-invalid={zoneInvalid} aria-describedby="timezone-help" className="mt-2 w-full rounded-lg border border-border-light bg-white px-3 py-2.5 text-text-primary outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" />
        <p id="timezone-help" className={`mt-1 text-sm ${zoneInvalid ? "text-danger" : "text-text-description"}`}>{zoneInvalid ? "Informe um timezone IANA válido, como America/Sao_Paulo." : "A alteração afeta somente sessões iniciadas daqui em diante."}</p>
      </section>
      {error && <div role="alert" tabIndex={-1} className="rounded-lg border border-danger/30 bg-red-50 p-4 text-sm text-danger"><p>{error}</p><button type="button" onClick={() => void retry()} className="mt-2 font-semibold underline">Recarregar dados salvos</button></div>}
      {saved && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">Preferências salvas.</p>}
      <div className="flex justify-end"><button disabled={status === "SAVING" || nameInvalid || zoneInvalid} className="rounded-lg bg-primary px-5 py-2.5 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">{status === "SAVING" ? "Salvando…" : "Salvar preferências"}</button></div>
    </form>
  </main>;
}
