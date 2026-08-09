import { createBrowserClient } from "@supabase/ssr";
import { getPublicSupabaseEnv } from "./env";

let browserClient: ReturnType<typeof createBrowserClient> | null = null;

export function createSupabaseBrowserClient() {
  if (browserClient) return browserClient;
  const { url, publishableKey } = getPublicSupabaseEnv();
  browserClient = createBrowserClient(url, publishableKey);
  return browserClient;
}
