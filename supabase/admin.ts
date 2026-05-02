import "server-only";

import { createClient } from "@supabase/supabase-js";
import { envServer } from "@/lib/env";

export function createAdminSupabaseClient() {
  if (!envServer.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY is required for admin operations."
    );
  }

  return createClient(envServer.SUPABASE_URL, envServer.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
}

