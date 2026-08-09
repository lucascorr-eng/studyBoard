import type { AuthIdentity } from "@/application/auth/types";
import { IdentityBoundary } from "./IdentityBoundary";

export function WorkspaceUnavailable({ identity, area }: { identity: AuthIdentity; area: string }) {
  return (
    <IdentityBoundary userId={identity.id}>
      <main className="flex flex-1 items-center justify-center p-4 sm:p-6">
        <section className="w-full max-w-2xl rounded-xl border border-border bg-white p-6 text-center shadow-sm sm:p-10">
          <span className="inline-flex rounded-full bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-wide text-primary">
            Conta conectada
          </span>
          <h2 className="mt-4 text-2xl font-bold text-text-primary">
            {area} aguardando conexão remota
          </h2>
          <p className="mx-auto mt-3 w-full max-w-[36rem] text-sm leading-6 text-text-description">
            Olá, {identity.displayName}. Seus dados locais continuam preservados neste navegador, mas permanecem ocultos até a conexão dos repositórios e a importação com consentimento nas próximas etapas.
          </p>
          <p className="mt-5 text-xs text-text-muted">Nenhum dado local foi enviado, copiado ou apagado.</p>
        </section>
      </main>
    </IdentityBoundary>
  );
}
