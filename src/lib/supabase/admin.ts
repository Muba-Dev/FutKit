import { createClient } from "@supabase/supabase-js";
import { getServiceRoleKey, getSupabaseConfig } from "./config";

/** Server-only client with service_role privileges. Never import into client components. */
export function createAdminClient() {
  const config = getSupabaseConfig();
  const serviceKey = getServiceRoleKey();
  if (!config || !serviceKey) return null;
  return createClient(config.url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
