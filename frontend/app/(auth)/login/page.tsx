import type { Metadata } from "next";
import { Suspense } from "react";

import { LoginForm } from "@/features/auth/auth-forms";
import { GoogleSignIn } from "@/features/auth/google-button";

export const metadata: Metadata = {
  title: "Log in",
  description: "Log in to HATroom to continue your HAT or USAT preparation: past papers, mock tests and your results.",
  alternates: { canonical: "/login" },
};

export default function LoginPage() {
  return (
    <>
      <h1 className="text-3xl font-extrabold">Welcome back</h1>
      <p className="mb-8 mt-2 text-muted">Log in to continue your preparation.</p>
      <Suspense>
        <GoogleSignIn />
        <LoginForm />
      </Suspense>
    </>
  );
}
