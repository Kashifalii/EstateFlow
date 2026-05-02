"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/supabase/server";

const signInSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

const signUpSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

function formatAuthError(message: string) {
  const normalized = message.toLowerCase();
  if (normalized.includes("email rate limit exceeded")) {
    return "Too many signup attempts. Please wait about a minute and try again.";
  }
  if (normalized.includes("already registered")) {
    return "This email is already registered. Please sign in instead.";
  }
  return message;
}

export type AuthActionState =
  | { ok: true; message?: string }
  | { ok: false; message: string };

export async function signInAction(
  _prevState: AuthActionState | null,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password")
  });
  if (!parsed.success) return { ok: false, message: "Invalid credentials." };

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { ok: false, message: formatAuthError(error.message) };

  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (user) {
    await supabase.from("profiles").upsert(
      {
        user_id: user.id,
        email: user.email ?? parsed.data.email,
        role: "user"
      },
      { onConflict: "user_id" }
    );
  }

  redirect("/dashboard");
}

export async function signUpAction(
  _prevState: AuthActionState | null,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = signUpSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password")
  });
  if (!parsed.success) return { ok: false, message: "Invalid signup data." };

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.auth.signUp(parsed.data);
  if (error) return { ok: false, message: formatAuthError(error.message) };

  if (data.user) {
    await supabase.from("profiles").upsert(
      {
        user_id: data.user.id,
        email: data.user.email ?? parsed.data.email,
        role: "user"
      },
      { onConflict: "user_id" }
    );
  }

  if (data.session) {
    redirect("/dashboard");
  }

  return {
    ok: true,
    message:
      "Account created. Please check your email and confirm your account, then sign in."
  };
}

export async function signOutAction() {
  const supabase = await createServerSupabaseClient();
  await supabase.auth.signOut();
  redirect("/");
}

