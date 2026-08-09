import { requireAuthIdentity } from "@/application/auth/session";
import { ApplicationBoundary } from "@/components/auth/ApplicationBoundary";
import { PlanningPage } from "@/components/planning/PlanningPage";

export default async function Planejamento() {
  const identity = await requireAuthIdentity();
  return <ApplicationBoundary identity={identity}><PlanningPage /></ApplicationBoundary>;
}
