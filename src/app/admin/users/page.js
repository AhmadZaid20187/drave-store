import Link from "next/link";
import AdminFilters from "@/components/admin/AdminFilters";
import Pagination from "@/components/admin/Pagination";
import UserActions from "@/components/admin/UserActions";
import { USER_PAGE_SIZE, getActivityLog, getAdminUsers, parseUserFilters } from "@/lib/admin-users";
import { formatDate, formatDateTime } from "@/lib/format";
import { requireSuperAdmin } from "@/lib/session";
import { ACTIVITY_LABELS } from "@/models/activity-log";

// /admin/users (super admins only): every account with role, join date and
// status. Search by name or email, filter by role and status, page in the URL.
// Rows have Make/Remove admin and Block/Unblock (confirm modal, server action).
// The activity log of these changes is at the bottom.

export const metadata = { title: "Users" };

const ROLE_LABELS = { customer: "Customer", admin: "Admin", superadmin: "Super admin" };
const ROLE_BADGES = {
  customer: "border-line text-neutral-600",
  admin: "border-ink bg-ink text-white",
  superadmin: "border-ink bg-bone text-ink",
};

function RoleBadge({ role }) {
  return (
    <span className={`inline-block border px-2 py-0.5 text-[10px] uppercase tracking-[0.15em] ${ROLE_BADGES[role]}`}>
      {ROLE_LABELS[role]}
    </span>
  );
}

function StatusBadge({ blocked }) {
  return blocked ? (
    <span className="inline-flex items-center gap-1.5 text-xs text-red-700">
      <span className="h-1.5 w-1.5 rounded-full bg-red-600" />
      Blocked
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 text-xs text-neutral-600">
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
      Active
    </span>
  );
}

function ActivityLog({ entries }) {
  return (
    <section aria-labelledby="activity-title" className="mt-14">
      <h2 id="activity-title" className="mb-1 font-serif text-2xl text-ink">
        Activity log
      </h2>
      <p className="mb-5 text-xs text-neutral-500">The latest {entries.length || ""} changes made on this page, newest first.</p>
      {entries.length === 0 ? (
        <p className="border border-line bg-white px-6 py-8 text-center text-sm text-neutral-500">No changes yet.</p>
      ) : (
        <ol className="divide-y divide-line border border-line bg-white">
          {entries.map((entry) => (
            <li key={entry.id} className="flex flex-col gap-1 px-5 py-3 text-sm sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
              <p className="min-w-0 text-neutral-600">
                <span className="font-medium text-ink">{entry.actor.name || entry.actor.email}</span>{" "}
                {ACTIVITY_LABELS[entry.action]?.before ?? entry.action}{" "}
                <span className="font-medium text-ink">{entry.target.name || entry.target.email}</span>
                <span className="break-all text-neutral-400"> ({entry.target.email})</span>
                {ACTIVITY_LABELS[entry.action]?.after ? ` ${ACTIVITY_LABELS[entry.action].after}` : ""}
              </p>
              <time dateTime={entry.at} className="shrink-0 text-xs text-neutral-400">
                {formatDateTime(entry.at)}
              </time>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

export default async function AdminUsersPage({ searchParams }) {
  const me = await requireSuperAdmin("/admin/users");
  const filters = parseUserFilters(await searchParams);
  const [{ users, total, page, pages }, activity] = await Promise.all([getAdminUsers(filters), getActivityLog(30)]);
  const from = total === 0 ? 0 : (page - 1) * USER_PAGE_SIZE + 1;
  const filtered = Boolean(filters.q || filters.role || filters.status);

  return (
    <div>
      <header className="mb-8">
        <p className="mb-3 text-[11px] uppercase tracking-[0.3em] text-neutral-400">Super admin</p>
        <h1 className="font-serif text-4xl font-medium text-ink md:text-5xl">Users</h1>
        <p className="mt-3 max-w-xl text-sm text-neutral-500">
          Give or remove admin access and block accounts. Changes sign the person out everywhere, so they
          apply straight away. Super admins can only be changed with the make-superadmin script.
        </p>
      </header>

      <AdminFilters
        basePath="/admin/users"
        placeholder="Search by name or email"
        values={{ q: filters.q, role: filters.role, status: filters.status }}
        selects={[
          {
            name: "role",
            label: "Role",
            allLabel: "All roles",
            options: Object.entries(ROLE_LABELS).map(([value, label]) => ({ value, label })),
          },
          {
            name: "status",
            label: "Status",
            allLabel: "All statuses",
            options: [
              { value: "active", label: "Active" },
              { value: "blocked", label: "Blocked" },
            ],
          },
        ]}
      />

      <div className="mb-4 flex items-center justify-between text-xs text-neutral-500">
        <p>{total === 0 ? "No accounts" : `${from}–${from + users.length - 1} of ${total} accounts`}</p>
        {filtered && (
          <Link href="/admin/users" className="uppercase tracking-[0.2em] text-ink underline-offset-4 hover:underline">
            Clear filters
          </Link>
        )}
      </div>

      {users.length === 0 ? (
        <p className="border border-line bg-white px-6 py-12 text-center text-sm text-neutral-500">
          {filtered ? "No accounts match these filters." : "No accounts yet."}
        </p>
      ) : (
        <>
          <div className="relative hidden overflow-x-auto border border-line bg-white md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-[10px] uppercase tracking-[0.2em] text-neutral-500">
                <tr>
                  <th scope="col" className="px-5 py-3 font-medium">Account</th>
                  <th scope="col" className="px-5 py-3 font-medium">Role</th>
                  <th scope="col" className="px-5 py-3 font-medium">Joined</th>
                  <th scope="col" className="px-5 py-3 font-medium">Status</th>
                  <th scope="col" className="px-5 py-3 text-right font-medium">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-b border-line align-top last:border-0">
                    <td className="px-5 py-4">
                      <p className="font-medium text-ink">{user.name || "—"}</p>
                      <p className="break-all text-xs text-neutral-500">{user.email}</p>
                    </td>
                    <td className="px-5 py-4">
                      <RoleBadge role={user.role} />
                    </td>
                    <td className="px-5 py-4 text-neutral-600">{user.createdAt ? formatDate(user.createdAt) : "—"}</td>
                    <td className="px-5 py-4">
                      <StatusBadge blocked={user.blocked} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <UserActions user={user} isSelf={user.id === me.id} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="space-y-3 md:hidden">
            {users.map((user) => (
              <li key={user.id} className="border border-line bg-white p-4 text-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium text-ink">{user.name || "—"}</p>
                    <p className="break-all text-xs text-neutral-500">{user.email}</p>
                  </div>
                  <RoleBadge role={user.role} />
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-xs text-neutral-500">
                  <span>Joined {user.createdAt ? formatDate(user.createdAt) : "—"}</span>
                  <StatusBadge blocked={user.blocked} />
                </div>
                <div className="mt-3">
                  <UserActions user={user} isSelf={user.id === me.id} />
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      <Pagination page={page} pages={pages} basePath="/admin/users" params={filters} />

      <ActivityLog entries={activity} />
    </div>
  );
}
