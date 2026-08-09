"use client";

import { useEffect } from "react";
import * as Sentry from "@sentry/nextjs";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { Sentry.captureException(error); }, [error]);

  return <main className="flex min-h-screen w-full items-center justify-center bg-background-page p-4">
    <section className="w-full max-w-[32rem] rounded-xl border border-border bg-background-card p-6 text-center shadow-sm sm:p-8">
      <h1 className="text-xl font-bold text-text-primary">Não foi possível carregar esta tela</h1>
      <p className="mt-2 text-sm leading-6 text-text-description">Seus dados locais e alterações pendentes permanecem preservados. Tente novamente.</p>
      <button type="button" onClick={reset} className="mt-5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">Tentar novamente</button>
    </section>
  </main>;
}
