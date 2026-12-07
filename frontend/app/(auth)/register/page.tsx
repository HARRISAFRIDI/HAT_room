import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { RegisterForm } from "@/features/auth/auth-forms";
import { GoogleSignIn } from "@/features/auth/google-button";

export const metadata: Metadata = { title: "Create account" };

export default function RegisterPage() {
  return (
    <>
      <h1 className="text-3xl font-extrabold">Create your account</h1>
      <p className="mb-8 mt-2 text-muted">Free access to practice, mock tests and solutions.</p>
      <Suspense>
        <GoogleSignIn label="Sign up with Google" />
      </Suspense>
      <RegisterForm />
      <p className="mt-6 text-center text-xs text-muted">
        By creating an account you agree to our{" "}
        <Link href="/terms" className="font-semibold text-forest-900 hover:underline">Terms</Link> and{" "}
        <Link href="/privacy" className="font-semibold text-forest-900 hover:underline">Privacy policy</Link>.
      </p>
    </>
  );
}
