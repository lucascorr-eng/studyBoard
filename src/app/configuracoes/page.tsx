import { requireAuthIdentity } from "@/application/auth/session";
import { ApplicationBoundary } from "@/components/auth/ApplicationBoundary";
import { AccountSettingsPage } from "@/components/settings/AccountSettingsPage";

export default async function Configuracoes() {
  const identity = await requireAuthIdentity();
  return <ApplicationBoundary identity={identity}><AccountSettingsPage identity={identity} /></ApplicationBoundary>;
}
