import Link from "next/link";

export default function NotFound() {
  return <main className="flex min-h-screen w-full items-center justify-center bg-background-page p-4">
    <section className="w-full max-w-[32rem] rounded-xl border border-border bg-background-card p-6 text-center shadow-sm sm:p-8">
      <p className="text-sm font-bold uppercase tracking-wide text-primary">Erro 404</p>
      <h1 className="mt-2 text-2xl font-bold text-text-primary">Esta página não existe</h1>
      <p className="mt-2 text-sm leading-6 text-text-description">Verifique o endereço ou volte para a página inicial.</p>
      <Link href="/" className="mt-5 inline-flex rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">Voltar ao início</Link>
    </section>
  </main>;
}
