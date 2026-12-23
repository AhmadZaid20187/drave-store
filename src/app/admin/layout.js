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
    <div className="min-h-svh bg-paper print:min-h-0 print:bg-white">
      {/* "contents": no box of its own, so the sticky top bar still sticks */}
      <div className="contents print:hidden">
        <AdminSidebar user={{ name: user.name, email: user.email, role: user.role }} />
      </div>
      <main className="px-4 py-8 sm:px-8 lg:ml-64 lg:px-12 lg:py-12 print:m-0 print:p-0">
        <div className="mx-auto max-w-[1200px] print:max-w-none">{children}</div>
      </main>
    </div>
  );
}
