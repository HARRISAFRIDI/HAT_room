import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { DeletedNotice, RegisterForm } from "@/features/auth/auth-forms";
import { GoogleSignIn } from "@/features/auth/google-button";
import { serverApi } from "@/lib/api/server";
import type { Exam } from "@/lib/api/types";

export const metadata: Metadata = {
  title: "Create a free account",
  description: "Create a free HATroom account and start preparing for HAT or USAT with past papers, full mock tests and worked solutions.",
  alternates: { canonical: "/register" },
};

export default async function RegisterPage() {
  // Every test students can prepare for; the form falls back to HAT and USAT if the API is down.
  const exams = await serverApi<Exam[]>("/exams", { revalidate: 300 })
    .then((list) => list.map((e) => e.code))
    .catch(() => undefined);
  return (
    <>
      <Suspense>
        <DeletedNotice />
      </Suspense>
      <h1 className="text-3xl font-extrabold">Create your account</h1>
      <p className="mb-8 mt-2 text-muted">Free access to practice, mock tests and solutions.</p>
      <Suspense>
        <GoogleSignIn label="Sign up with Google" />
      </Suspense>
      <RegisterForm exams={exams} />
      <p className="mt-6 text-center text-xs text-muted">
        By creating an account you agree to our{" "}
        <Link href="/terms" className="font-semibold text-forest-900 hover:underline">Terms</Link> and{" "}
        <Link href="/privacy" className="font-semibold text-forest-900 hover:underline">Privacy policy</Link>.
      </p>
    </>
  );
}
