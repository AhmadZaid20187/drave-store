import { Suspense } from "react";
import SignUpForm from "@/components/auth/SignUpForm";

// /signup: the form reads ?redirect= from the URL, so it sits in <Suspense>
// (the rest of the page is static).

export const metadata = {
  title: "Create account",
  robots: { index: false },
};

export default function SignUpPage() {
  return (
    <Suspense fallback={<div className="h-[620px]" aria-busy="true" />}>
      <SignUpForm />
    </Suspense>
  );
}
