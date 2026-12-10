import Image from "next/image";
import Link from "next/link";
import SignOutButton from "@/components/auth/SignOutButton";
import { requireAdmin } from "@/lib/session";

// /admin/*: admins only, with its own simple shell (no store navbar/footer).
// requireAdmin is the real check: signed out goes to /signin, signed-in
// customers go to the homepage. The dashboard itself comes in a later step.
export const instant = false;

export const metadata = {
  title: { default: "Admin", template: "%s | DRAVE Admin" },
  robots: { index: false },
};

export default async function AdminLayout({ children }) {
  const user = await requireAdmin("/admin");

  return (
    <div className="min-h-svh bg-paper">
      <header className="bg-ink text-white">
        <div className="container-drave flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link href="/admin" aria-label="Admin home">
              <Image
                src="/assets/logo-white.png"
                alt=""
                width={759}
                height={371}
                sizes="120px"
                className="h-6 w-auto"
              />
            </Link>
            <span className="border-l border-white/20 pl-4 text-[11px] uppercase tracking-[0.3em] text-white/60">
              Admin
            </span>
          </div>
          <div className="flex items-center gap-6 text-[11px] uppercase tracking-[0.2em] text-white/70">
            <span className="hidden normal-case tracking-normal sm:inline">{user.email}</span>
            <Link href="/" className="hover:text-white">
              View store
            </Link>
            <SignOutButton className="uppercase tracking-[0.2em] hover:text-white disabled:opacity-60" />
          </div>
        </div>
      </header>
      <main className="container-drave py-12">{children}</main>
    </div>
  );
}
