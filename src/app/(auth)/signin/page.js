import { Suspense } from "react";
import SignInForm from "@/components/auth/SignInForm";

// /signin: the form reads ?redirect= from the URL, so it sits in <Suspense>
// (the rest of the page is static).

export const metadata = {
  title: "Sign in",
  robots: { index: false },
};

export default function SignInPage() {
  return (
    <Suspense fallback={<div className="h-[460px]" aria-busy="true" />}>
      <SignInForm />
    </Suspense>
  );
}
