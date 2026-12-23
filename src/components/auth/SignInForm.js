"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { signIn } from "@/lib/auth-client";
import { safeRedirectPath } from "@/lib/safe-redirect";
import AuthField from "./AuthField";
import { EMAIL_PATTERN, cleanEmail, authErrorMessage } from "./auth-messages";

// SignInForm: email + password. On success goes to ?redirect= when it's a
// path on this site, otherwise the homepage. "Forgot password?" goes to
// /forgot-password; ?reset=1 (after a reset) and ?deleted=1 (after deleting
// an account) show a confirmation.

export default function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const shouldReduce = useReducedMotion();
  const redirectTo = safeRedirectPath(searchParams.get("redirect"));
  const justReset = searchParams.get("reset") === "1";
  const justDeleted = searchParams.get("deleted") === "1";

  const [values, setValues] = useState({ email: "", password: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [pending, setPending] = useState(false);

  function onChange(event) {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: "" }));
  }

  function validate() {
    const errors = {};
    if (!cleanEmail(values.email)) errors.email = "Please enter your email.";
    else if (!EMAIL_PATTERN.test(cleanEmail(values.email))) errors.email = "Please enter a valid email.";
    if (!values.password) errors.password = "Please enter your password.";
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function onSubmit(event) {
    event.preventDefault();
    setFormError("");
    if (!validate()) return;

    setPending(true);
    const { error } = await signIn.email({
      email: cleanEmail(values.email),
      password: values.password,
    });

    if (error) {
      setPending(false);
      setFormError(authErrorMessage(error));
      return;
    }

    router.replace(redirectTo);
    router.refresh(); // server components re-read the new session
  }

  const signUpHref =
    redirectTo === "/" ? "/signup" : `/signup?redirect=${encodeURIComponent(redirectTo)}`;

  return (
    <motion.div
      initial={shouldReduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
    >
      <p className="mb-3 text-[11px] uppercase tracking-[0.3em] text-neutral-400">Welcome back</p>
      <h1 className="mb-2 font-serif text-4xl font-medium text-ink">Sign in</h1>
      <p className="mb-8 text-sm text-neutral-500">Sign in to your DRAVE account.</p>

      {justReset && !formError && (
        <p role="status" className="mb-6 border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          Password changed. Sign in with your new password.
        </p>
      )}
      {justDeleted && !formError && (
        <p role="status" className="mb-6 border border-line bg-paper px-4 py-3 text-sm text-neutral-700">
          Your account has been deleted. Thanks for shopping with DRAVE.
        </p>
      )}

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
          value={values.email}
          onChange={onChange}
          error={fieldErrors.email}
          disabled={pending}
        />
        <AuthField
          id="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          value={values.password}
          onChange={onChange}
          error={fieldErrors.password}
          disabled={pending}
        />
        <div className="-mt-2 flex justify-end">
          <Link
            href="/forgot-password"
            className="text-xs text-neutral-500 underline-offset-4 transition-colors hover:text-ink hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={pending}
          className="flex h-[52px] w-full items-center justify-center bg-ink text-[11px] font-medium uppercase tracking-[0.2em] text-white transition-colors hover:bg-ink-3 disabled:cursor-wait disabled:opacity-60"
        >
          {pending ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-neutral-500">
        New to DRAVE?{" "}
        <Link href={signUpHref} className="font-medium text-ink underline underline-offset-4 hover:opacity-60">
          Create an account
        </Link>
      </p>
    </motion.div>
  );
}
