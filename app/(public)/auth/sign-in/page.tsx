import Link from "next/link";
import { SignInForm } from "@/features/auth/components/sign-in-form";

export default function SignInPage() {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-12">
      <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Access your dashboard and saved properties.
      </p>

      <SignInForm />

      <p className="mt-6 text-sm text-muted-foreground">
        New here?{" "}
        <Link href="/auth/sign-up" className="text-foreground underline">
          Create an account
        </Link>
      </p>
    </main>
  );
}

