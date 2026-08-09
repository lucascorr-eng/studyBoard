export default function Loading() {
  return <main aria-busy="true" aria-label="Carregando aplicação" className="min-h-screen w-full bg-background-page p-4 sm:p-6">
    <div className="mx-auto h-16 max-w-[1440px] animate-pulse rounded-xl bg-background-card" />
    <div className="mx-auto mt-6 h-80 max-w-[1440px] animate-pulse rounded-xl bg-background-card" />
  </main>;
}
