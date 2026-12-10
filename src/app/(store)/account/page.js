import SignOutButton from "@/components/auth/SignOutButton";
import { requireUser } from "@/lib/session";

// /account: placeholder showing who is signed in.
// Orders, addresses and profile editing come in Step 7.

export const instant = false;

export const metadata = {
  title: "Account",
  robots: { index: false },
};

export default async function AccountPage() {
  const user = await requireUser("/account");

  return (
    <div className="container-drave pb-24">
      <header className="py-10 md:py-14">
        <p className="mb-3 text-[11px] uppercase tracking-[0.3em] text-neutral-400">My account</p>
        <h1 className="font-serif text-4xl font-medium text-ink md:text-5xl">
          Hello, {user.name}
        </h1>
      </header>

      <div className="max-w-xl border-t border-line">
        <dl className="divide-y divide-line text-sm">
          <div className="flex justify-between gap-6 py-4">
            <dt className="text-[11px] uppercase tracking-[0.2em] text-neutral-500">Name</dt>
            <dd className="text-ink">{user.name}</dd>
          </div>
          <div className="flex justify-between gap-6 py-4">
            <dt className="text-[11px] uppercase tracking-[0.2em] text-neutral-500">Email</dt>
            <dd className="break-all text-ink">{user.email}</dd>
          </div>
          <div className="flex justify-between gap-6 py-4">
            <dt className="text-[11px] uppercase tracking-[0.2em] text-neutral-500">Account type</dt>
            <dd className="capitalize text-ink">{user.role ?? "customer"}</dd>
          </div>
        </dl>

        <p className="mt-8 bg-paper p-6 text-sm text-neutral-500">
          Your orders and saved addresses will show here soon.
        </p>

        <SignOutButton className="mt-8 h-12 border border-ink px-8 text-[11px] font-medium uppercase tracking-[0.2em] text-ink transition-colors hover:bg-ink hover:text-white disabled:opacity-60" />
      </div>
    </div>
  );
}
