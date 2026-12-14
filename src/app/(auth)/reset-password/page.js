import { Suspense } from "react";
import ResetPasswordForm from "@/components/auth/ResetPasswordForm";

// /reset-password?token=...: choose a new password from the emailed link.
// The form reads the token from the URL, so it sits in <Suspense>.

export const metadata = {
  title: "Reset password",
  robots: { index: false },
  referrer: "no-referrer", // keep the token out of Referer headers
};

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="h-[460px]" aria-busy="true" />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
