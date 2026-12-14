"use client";

import { useCallback, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Ban, CircleCheck, ShieldCheck, ShieldOff } from "lucide-react";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import { changeRoleAction, setBlockedAction } from "@/app/admin/users/actions";

// UserActions: the buttons on one row of /admin/users. Each action opens a
// confirm modal first. Your own account and super admins get no buttons
// (the server refuses those changes too).

const button =
  "inline-flex h-8 items-center gap-1.5 border px-3 text-[10px] font-medium uppercase tracking-[0.15em] transition-colors disabled:opacity-50";

function describe(action, user) {
  const who = <strong className="font-medium text-ink">{user.name || user.email}</strong>;
  switch (action) {
    case "make_admin":
      return {
        title: "Make this account an admin?",
        confirmLabel: "Make admin",
        text: (
          <>
            <p>{who} will be able to open the admin dashboard: orders, products, customers and the hero.</p>
            <p>They&apos;ll be signed out everywhere and get admin access when they sign in again.</p>
          </>
        ),
      };
    case "remove_admin":
      return {
        title: "Remove admin access?",
        confirmLabel: "Remove admin",
        tone: "danger",
        text: (
          <>
            <p>{who} will become a customer and lose access to the admin dashboard.</p>
            <p>They&apos;ll be signed out everywhere straight away.</p>
          </>
        ),
      };
    case "block":
      return {
        title: "Block this account?",
        confirmLabel: "Block account",
        tone: "danger",
        text: (
          <>
            <p>{who} will be signed out everywhere and won&apos;t be able to sign in.</p>
            <p>Their orders stay as they are. You can unblock them later.</p>
          </>
        ),
      };
    default:
      return {
        title: "Unblock this account?",
        confirmLabel: "Unblock",
        text: <p>{who} will be able to sign in again.</p>,
      };
  }
}

export default function UserActions({ user, isSelf }) {
  const router = useRouter();
  const [action, setAction] = useState(null); // make_admin | remove_admin | block | unblock
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const close = useCallback(() => {
    setAction(null);
    setError("");
  }, []);

  if (isSelf) return <span className="text-[10px] uppercase tracking-[0.2em] text-neutral-400">You</span>;
  if (user.role === "superadmin") {
    return <span className="text-[10px] uppercase tracking-[0.2em] text-neutral-400">Protected</span>;
  }

  function open(next) {
    setMessage("");
    setError("");
    setAction(next);
  }

  function confirm() {
    startTransition(async () => {
      const result =
        action === "make_admin" || action === "remove_admin"
          ? await changeRoleAction({ userId: user.id, to: action === "make_admin" ? "admin" : "customer" })
          : await setBlockedAction({ userId: user.id, blocked: action === "block" });
      if (result?.error) {
        setError(result.error);
        if (result.code === "CONFLICT") router.refresh();
        return;
      }
      setAction(null);
      setMessage(result.message);
    });
  }

  const dialog = action ? describe(action, user) : null;

  return (
    <div className="flex flex-col items-start gap-2 md:items-end">
      <div className="flex flex-wrap gap-2 md:justify-end">
        {user.role === "admin" ? (
          <button type="button" onClick={() => open("remove_admin")} className={`${button} border-neutral-300 text-ink hover:border-ink`}>
            <ShieldOff className="h-3.5 w-3.5" strokeWidth={1.5} />
            Remove admin
          </button>
        ) : (
          <button
            type="button"
            onClick={() => open("make_admin")}
            disabled={user.blocked}
            title={user.blocked ? "Unblock the account first" : undefined}
            className={`${button} border-neutral-300 text-ink hover:border-ink`}
          >
            <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.5} />
            Make admin
          </button>
        )}
        {user.blocked ? (
          <button type="button" onClick={() => open("unblock")} className={`${button} border-emerald-300 text-emerald-800 hover:bg-emerald-50`}>
            <CircleCheck className="h-3.5 w-3.5" strokeWidth={1.5} />
            Unblock
          </button>
        ) : (
          <button type="button" onClick={() => open("block")} className={`${button} border-red-300 text-red-700 hover:bg-red-50`}>
            <Ban className="h-3.5 w-3.5" strokeWidth={1.5} />
            Block
          </button>
        )}
      </div>
      {message && (
        <p role="status" className="max-w-xs text-xs text-emerald-700 md:text-right">
          {message}
        </p>
      )}

      <ConfirmDialog
        open={Boolean(action)}
        title={dialog?.title}
        confirmLabel={dialog?.confirmLabel}
        tone={dialog?.tone}
        pending={pending}
        error={error}
        onConfirm={confirm}
        onClose={close}
      >
        {dialog?.text}
      </ConfirmDialog>
    </div>
  );
}
