import AdminSidebar from "@/components/admin/AdminSidebar";
import { requireAdmin } from "@/lib/session";

// /admin/*: admin shell with the dark sidebar (no store navbar/footer).
// requireAdmin here keeps non-admins out of the shell, but each page and
// server action checks it again: a layout is not enough protection on its own.
export const instant = false;

export const metadata = {
  title: { default: "Admin", template: "%s | DRAVE Admin" },
  robots: { index: false },
};

export default async function AdminLayout({ children }) {
  const user = await requireAdmin("/admin");

  return (
    <div className="min-h-svh bg-paper">
      <AdminSidebar user={{ name: user.name, email: user.email, role: user.role }} />
      <main className="px-4 py-8 sm:px-8 lg:ml-64 lg:px-12 lg:py-12">
        <div className="mx-auto max-w-[1200px]">{children}</div>
      </main>
    </div>
  );
}
