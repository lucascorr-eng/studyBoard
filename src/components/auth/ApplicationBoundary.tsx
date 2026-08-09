"use client";

import { useEffect, useState, type ReactNode } from "react";
import type { AuthIdentity } from "@/application/auth/types";
import { configureApplicationServices, discardActiveFocusSnapshot, getConfiguredIdentityId } from "@/services/applicationServices";
import { resetApplicationState } from "@/store/resetApplicationState";

export function ApplicationBoundary({ identity, children }: { identity: AuthIdentity; children: ReactNode }) {
  const [readyIdentity, setReadyIdentity] = useState<string | null>(() => getConfiguredIdentityId() === identity.id ? identity.id : null);

  useEffect(() => {
    let active = true;
    const prepare = async () => {
      const previous = getConfiguredIdentityId();
      if (previous && previous !== identity.id) await discardActiveFocusSnapshot();
      if (!active) return;
      if (configureApplicationServices(identity)) resetApplicationState();
      sessionStorage.setItem("study-board:auth-identity", identity.id);
      setReadyIdentity(identity.id);
      window.dispatchEvent(new Event("study-board:services-ready"));
    };
    void prepare();
    return () => { active = false; };
  }, [identity]);

  if (readyIdentity !== identity.id || getConfiguredIdentityId() !== identity.id) return <main aria-busy="true" aria-label="Preparando seus dados" className="flex flex-1 p-6"><div className="min-h-[420px] w-full animate-pulse rounded-xl bg-white" /></main>;
  return children;
}
