import { requireAuthIdentity } from "@/application/auth/session";
import { ApplicationBoundary } from "@/components/auth/ApplicationBoundary";
import { RelatorioPage } from "@/components/relatorio/RelatorioPage";

export default async function Relatorio() {
  const identity = await requireAuthIdentity();
  return <ApplicationBoundary identity={identity}><RelatorioPage /></ApplicationBoundary>;
}
