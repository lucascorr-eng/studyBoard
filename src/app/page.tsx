import { requireAuthIdentity } from "@/application/auth/session";
import { ApplicationBoundary } from "@/components/auth/ApplicationBoundary";
import { StudyBoard } from "@/components/study-board/StudyBoard";

export default async function Home() {
  const identity = await requireAuthIdentity();
  return <ApplicationBoundary identity={identity}><StudyBoard /></ApplicationBoundary>;
}
