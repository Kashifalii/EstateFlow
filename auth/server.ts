import "server-only";

import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/supabase/server";
import { hasAtLeastRole, type AppRole } from "@/auth/roles";

export async function requireUser() {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) redirect("/auth/sign-in");
  return data.user;
}

export async function requireRole(required: AppRole) {
  const user = await requireUser();
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) redirect("/auth/sign-in");

  let role = data?.role as AppRole | undefined;
  if (!role) {
    await supabase.from("profiles").upsert(
      {
        user_id: user.id,
        email: user.email ?? "",
        role: "user"
      },
      { onConflict: "user_id" }
    );
    role = "user";
  }

  if (!hasAtLeastRole(role, required)) redirect("/dashboard");

  return { user, role };
}

