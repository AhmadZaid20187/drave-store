import { requireAdmin } from "@/lib/session";

// /admin: placeholder until the admin dashboard step (products, orders, customers).
export const instant = false;

export const metadata = { title: "Dashboard" };

export default async function AdminPage() {
  const user = await requireAdmin("/admin");

  return (
    <div>
      <p className="mb-3 text-[11px] uppercase tracking-[0.3em] text-neutral-400">Dashboard</p>
      <h1 className="mb-4 font-serif text-4xl font-medium text-ink">Admin</h1>
      <p className="max-w-lg text-sm text-neutral-500">
        Signed in as {user.name} ({user.email}). Products, orders and customers will be managed
        here.
      </p>
    </div>
  );
}
