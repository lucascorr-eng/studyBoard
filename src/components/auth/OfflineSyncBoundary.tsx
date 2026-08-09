"use client";
import { useEffect } from "react";
import { retryOfflineSync } from "@/services/applicationServices";
import { useSyncStore } from "@/store/useSyncStore";

export function OfflineSyncBoundary() {
  const status = useSyncStore((state) => state.status);
  useEffect(() => { const sync = () => { void retryOfflineSync().catch(() => undefined); }; window.addEventListener("online", sync); sync(); return () => window.removeEventListener("online", sync); }, []);
  if (status === "ONLINE") return null;
  return <div role="status" className="bg-amber-50 px-4 py-2 text-center text-xs font-semibold text-amber-800">{status === "SYNCING" ? "Sincronizando alterações…" : status === "OFFLINE" ? "Você está offline. As alterações serão sincronizadas quando possível." : "A sincronização precisa de atenção."}</div>;
}
