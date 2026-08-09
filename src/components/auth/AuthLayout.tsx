import Link from "next/link";
import type { ReactNode } from "react";

export function AuthLayout({ title, description, children, footer }: { title: string; description: string; children: ReactNode; footer?: ReactNode }) {
  return <main className="flex min-h-screen items-center justify-center bg-background-page p-4 sm:p-6">
    <section className="w-full max-w-[28rem] rounded-2xl border border-border bg-white p-6 shadow-lg sm:p-8">
      <Link href="/entrar" className="text-sm font-bold tracking-wide text-primary">STUDY BOARD</Link>
      <h1 className="mt-5 text-2xl font-bold text-text-primary">{title}</h1><p className="mt-2 text-sm text-text-description">{description}</p>
      <div className="mt-6">{children}</div>{footer && <div className="mt-6 border-t border-border-light pt-5 text-center text-sm text-text-description">{footer}</div>}
    </section>
  </main>;
}
