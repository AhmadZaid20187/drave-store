"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateProfileAction } from "@/app/(store)/account/actions";
import AuthField from "@/components/auth/AuthField";
import { useSession } from "@/lib/auth-client";

// ProfileForm: edit name and phone. Email is shown but can't be changed here
// (changing it safely needs email verification, which comes later).

export default function ProfileForm({ name, email, phone }) {
  const router = useRouter();
  const { refetch: refetchSession } = useSession();
  const [values, setValues] = useState({ name, phone });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);
  const [pending, startTransition] = useTransition();

  function onChange(event) {
    const { name: field, value } = event.target;
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    setMessage(null);
  }

  function submit(event) {
    event.preventDefault();
    startTransition(async () => {
      const result = await updateProfileAction(values);
      if (result?.error) {
        setErrors(result.fieldErrors ?? {});
        setMessage({ type: "error", text: result.error });
        return;
      }
      setMessage({ type: "ok", text: "Saved." });
      refetchSession(); // the navbar menu reads the session on the client
      router.refresh(); // server parts (sidebar) show the new name
    });
  }

  return (
    <form onSubmit={submit} noValidate className="max-w-md space-y-5">
      <AuthField id="name" label="Name" autoComplete="name" value={values.name} onChange={onChange} error={errors.name} disabled={pending} />
      <div>
        <p className="mb-2 block text-[11px] font-medium uppercase tracking-[0.2em] text-ink">Email</p>
        <p className="flex h-12 items-center border border-line bg-neutral-50 px-4 text-sm text-neutral-500">{email}</p>
      </div>
      <AuthField
        id="phone"
        label="Phone"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder="01XXXXXXXXX"
        value={values.phone}
        onChange={onChange}
        error={errors.phone}
        hint="Optional. Used to prefill checkout."
        disabled={pending}
      />

      <div className="flex items-center gap-4 pt-2">
        <button
          type="submit"
          disabled={pending}
          className="h-12 bg-ink px-8 text-[11px] font-medium uppercase tracking-[0.2em] text-white transition-colors hover:bg-ink-3 disabled:opacity-60"
        >
          {pending ? "Saving…" : "Save changes"}
        </button>
        {message && (
          <p role="status" className={`text-sm ${message.type === "ok" ? "text-emerald-700" : "text-red-600"}`}>
            {message.text}
          </p>
        )}
      </div>
    </form>
  );
}
