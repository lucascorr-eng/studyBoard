"use client";
import { useEffect, type ReactNode } from "react";
import { resetApplicationState } from "@/store/resetApplicationState";

const KEY = "study-board:auth-identity";
export function IdentityBoundary({ userId, children }: { userId: string; children: ReactNode }) {
  useEffect(() => { const previous = sessionStorage.getItem(KEY); if (previous !== userId) resetApplicationState(); sessionStorage.setItem(KEY, userId); }, [userId]);
  return children;
}
