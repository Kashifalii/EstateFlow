import { createClient } from "@supabase/supabase-js";
import { envClient } from "@/lib/env";

export function createBrowserSupabaseClient() {
  return createClient(
    envClient.NEXT_PUBLIC_SUPABASE_URL,
    envClient.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    }
  );
}

