import Link from "next/link"; import { AuthLayout } from "@/components/auth/AuthLayout"; import { SignUpForm } from "@/components/auth/AuthForms";
export default function Page() { return <AuthLayout title="Criar conta" description="Use um email que você possa confirmar." footer={<Link className="text-primary underline" href="/entrar">Já tenho uma conta</Link>}><SignUpForm/></AuthLayout>; }
