"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { authClient } from "@/lib/auth-client";
import AuthField from "./AuthField";
import { MIN_PASSWORD_LENGTH, authErrorMessage } from "./auth-messages";

// ResetPasswordForm: opened from the emailed link. Better Auth checks the link
// first and sends people here with ?token=... (valid) or ?error=INVALID_TOKEN.
// After a reset every session is signed out, so the user signs in again.

const TOKEN_PATTERN = /^[A-Za-z0-9_-]{10,100}$/;

export default function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const shouldReduce = useReducedMotion();
  const token = searchParams.get("token") ?? "";
  const linkBroken = Boolean(searchParams.get("error")) || !TOKEN_PATTERN.test(token);

  const [values, setValues] = useState({ password: "", confirm: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [expired, setExpired] = useState(false);
  const [pending, setPending] = useState(false);

  function onChange(event) {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: "" }));
  }

  async function onSubmit(event) {
    event.preventDefault();
    setFormError("");
    const errors = {};
    if (values.password.length < MIN_PASSWORD_LENGTH) errors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
    if (values.confirm !== values.password) errors.confirm = "Passwords don't match.";
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setPending(true);
    const { error } = await authClient.resetPassword({ newPassword: values.password, token });
    if (error) {
      setPending(false);
      if (error.code === "INVALID_TOKEN") setExpired(true);
      else setFormError(authErrorMessage(error));
      return;
    }
    router.replace("/signin?reset=1");
  }

  const broken = linkBroken || expired;

  return (
    <motion.div
      initial={shouldReduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
    >
      <p className="mb-3 text-[11px] uppercase tracking-[0.3em] text-neutral-400">Account help</p>
      <h1 className="mb-2 font-serif text-4xl font-medium text-ink">
        {broken ? "Link expired" : "New password"}
      </h1>

      {broken ? (
        <>
          <p role="alert" className="mb-8 mt-4 text-sm leading-relaxed text-neutral-500">
            This reset link has expired or was already used. Links work once, for 1 hour.
          </p>
          <Link
            href="/forgot-password"
            className="flex h-[52px] w-full items-center justify-center bg-ink text-[11px] font-medium uppercase tracking-[0.2em] text-white transition-colors hover:bg-ink-3"
          >
            Get a new link
          </Link>
        </>
      ) : (
        <>
          <p className="mb-8 text-sm text-neutral-500">
            Choose a new password. You&apos;ll be signed out on every device and can sign in with it straight
            away.
          </p>

          {formError && (
            <p role="alert" className="mb-6 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {formError}
            </p>
          )}

          <form onSubmit={onSubmit} noValidate className="space-y-5">
            <AuthField
              id="password"
              label="New password"
              type="password"
              autoComplete="new-password"
              value={values.password}
              onChange={onChange}
              error={fieldErrors.password}
              hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}
              disabled={pending}
            />
            <AuthField
              id="confirm"
              label="Confirm new password"
              type="password"
              autoComplete="new-password"
              value={values.confirm}
              onChange={onChange}
              error={fieldErrors.confirm}
              disabled={pending}
            />
            <button
              type="submit"
              disabled={pending}
              className="flex h-[52px] w-full items-center justify-center bg-ink text-[11px] font-medium uppercase tracking-[0.2em] text-white transition-colors hover:bg-ink-3 disabled:cursor-wait disabled:opacity-60"
            >
              {pending ? "Saving…" : "Save new password"}
            </button>
          </form>
        </>
      )}

      <p className="mt-8 text-center text-sm text-neutral-500">
        <Link href="/signin" className="font-medium text-ink underline underline-offset-4 hover:opacity-60">
          Back to sign in
        </Link>
      </p>
    </motion.div>
  );
}
