"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { MailCheck } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import AuthField from "./AuthField";
import { EMAIL_PATTERN, cleanEmail, authErrorMessage } from "./auth-messages";

// ForgotPasswordForm: asks for an email and requests a reset link.
// The answer is the same whether or not the email has an account, so the form
// can't be used to find out who shops here.

export default function ForgotPasswordForm() {
  const shouldReduce = useReducedMotion();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [pending, setPending] = useState(false);
  const [sentTo, setSentTo] = useState("");

  async function onSubmit(event) {
    event.preventDefault();
    setFormError("");
    const value = cleanEmail(email);
    if (!value) return setError("Please enter your email.");
    if (!EMAIL_PATTERN.test(value)) return setError("Please enter a valid email.");

    setPending(true);
    const { error: requestError } = await authClient.requestPasswordReset({
      email: value,
      redirectTo: "/reset-password",
    });
    setPending(false);

    if (requestError) {
      setFormError(authErrorMessage(requestError));
      return;
    }
    setSentTo(value);
  }

  return (
    <motion.div
      initial={shouldReduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
    >
      <p className="mb-3 text-[11px] uppercase tracking-[0.3em] text-neutral-400">Account help</p>
      <h1 className="mb-2 font-serif text-4xl font-medium text-ink">Forgot password</h1>

      {sentTo ? (
        <div role="status">
          <div className="mb-6 mt-6 flex gap-4 border border-line bg-white p-5">
            <MailCheck className="mt-0.5 h-5 w-5 shrink-0 text-ink" strokeWidth={1.5} />
            <p className="text-sm leading-relaxed text-neutral-600">
              If <span className="font-medium text-ink">{sentTo}</span> has a DRAVE account, we&apos;ve sent a
              link to choose a new password. It works for 1 hour. Check your spam folder too.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSentTo("")}
            className="text-sm text-neutral-500 underline underline-offset-4 hover:text-ink"
          >
            Use a different email
          </button>
        </div>
      ) : (
        <>
          <p className="mb-8 text-sm text-neutral-500">
            Enter the email you signed up with and we&apos;ll send you a link to choose a new password.
          </p>

          {formError && (
            <p role="alert" className="mb-6 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {formError}
            </p>
          )}

          <form onSubmit={onSubmit} noValidate className="space-y-5">
            <AuthField
              id="email"
              label="Email"
              type="email"
              autoComplete="email"
              inputMode="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setError("");
              }}
              error={error}
              disabled={pending}
            />
            <button
              type="submit"
              disabled={pending}
              className="flex h-[52px] w-full items-center justify-center bg-ink text-[11px] font-medium uppercase tracking-[0.2em] text-white transition-colors hover:bg-ink-3 disabled:cursor-wait disabled:opacity-60"
            >
              {pending ? "Sending…" : "Send reset link"}
            </button>
          </form>
        </>
      )}

      <p className="mt-8 text-center text-sm text-neutral-500">
        Remembered it?{" "}
        <Link href="/signin" className="font-medium text-ink underline underline-offset-4 hover:opacity-60">
          Back to sign in
        </Link>
      </p>
    </motion.div>
  );
}
