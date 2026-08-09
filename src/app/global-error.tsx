"use client";

import { useEffect } from "react";
import * as Sentry from "@sentry/nextjs";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { Sentry.captureException(error); }, [error]);

  return <html lang="pt-BR"><body className="m-0 bg-slate-100 font-sans text-slate-900">
    <main className="flex min-h-screen items-center justify-center p-4">
      <section className="w-full max-w-[32rem] rounded-xl bg-white p-6 text-center shadow-sm sm:p-8">
        <h1 className="text-xl font-bold">Ocorreu um erro inesperado</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">Tente carregar a aplicação novamente. Suas alterações pendentes não serão descartadas automaticamente.</p>
        <button type="button" onClick={reset} className="mt-5 rounded-lg bg-blue-500 px-4 py-2 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500">Tentar novamente</button>
      </section>
    </main>
  </body></html>;
}
