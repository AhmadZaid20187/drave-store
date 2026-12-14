import ForgotPasswordForm from "@/components/auth/ForgotPasswordForm";

// /forgot-password: ask for a password reset link by email (linked from /signin)

export const metadata = {
  title: "Forgot password",
  robots: { index: false },
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
