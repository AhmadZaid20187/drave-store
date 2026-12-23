"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { signUp } from "@/lib/auth-client";
import { safeRedirectPath } from "@/lib/safe-redirect";
import AuthField from "./AuthField";
import { EMAIL_PATTERN, cleanEmail, MIN_PASSWORD_LENGTH, authErrorMessage, isEmailTaken } from "./auth-messages";

// SignUpForm: name, email, password, confirm password.
// Only these fields are sent; the role is set by the server ("customer").
// No email verification yet, so the new user is signed in straight away.

export default function SignUpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const shouldReduce = useReducedMotion();
  const redirectTo = safeRedirectPath(searchParams.get("redirect"));

  const [values, setValues] = useState({ name: "", email: "", password: "", confirm: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [emailTaken, setEmailTaken] = useState(false);
  const [pending, setPending] = useState(false);

  function onChange(event) {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    if (name === "email") setEmailTaken(false);
  }

  function validate() {
    const errors = {};
    if (!values.name.trim()) errors.name = "Please enter your name.";
    else if (values.name.trim().length > 60) errors.name = "Name is too long.";
    if (!cleanEmail(values.email)) errors.email = "Please enter your email.";
    else if (!EMAIL_PATTERN.test(cleanEmail(values.email))) errors.email = "Please enter a valid email.";
    if (values.password.length < MIN_PASSWORD_LENGTH) {
      errors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
    }
    if (values.confirm !== values.password) errors.confirm = "Passwords don't match.";
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function onSubmit(event) {
    event.preventDefault();
    setFormError("");
    setEmailTaken(false);
    if (!validate()) return;

    setPending(true);
    const { error } = await signUp.email({
      name: values.name.trim(),
      email: cleanEmail(values.email),
      password: values.password,
    });

    if (error) {
      setPending(false);
      if (isEmailTaken(error)) setEmailTaken(true);
      else setFormError(authErrorMessage(error));
      return;
    }

    router.replace(redirectTo);
    router.refresh();
  }

  const signInHref =
    redirectTo === "/" ? "/signin" : `/signin?redirect=${encodeURIComponent(redirectTo)}`;

  return (
    <motion.div
      initial={shouldReduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
    >
      <p className="mb-3 text-[11px] uppercase tracking-[0.3em] text-neutral-400">Join DRAVE</p>
      <h1 className="mb-2 font-serif text-4xl font-medium text-ink">Create account</h1>
      <p className="mb-8 text-sm text-neutral-500">Track orders and check out faster.</p>

      {formError && (
        <p role="alert" className="mb-6 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {formError}
        </p>
      )}
      {emailTaken && (
        <p role="alert" className="mb-6 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          An account with this email already exists.{" "}
          <Link href={signInHref} className="font-medium underline underline-offset-2">
            Sign in instead
          </Link>
        </p>
      )}

      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <AuthField
          id="name"
          label="Name"
          autoComplete="name"
          value={values.name}
          onChange={onChange}
          error={fieldErrors.name}
          disabled={pending}
        />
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
          autoComplete="new-password"
          value={values.password}
          onChange={onChange}
          error={fieldErrors.password}
          hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}
          disabled={pending}
        />
        <AuthField
          id="confirm"
          label="Confirm password"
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
          {pending ? "Creating account…" : "Create account"}
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-neutral-500">
        Already have an account?{" "}
        <Link href={signInHref} className="font-medium text-ink underline underline-offset-4 hover:opacity-60">
          Sign in
        </Link>
      </p>
    </motion.div>
  );
}
