import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { isAdminRole } from "@/lib/constants";
import { safeRedirectPath } from "@/lib/safe-redirect";

// Server helpers for reading the signed-in user.
// These are the real security checks (proxy.js only looks for a cookie).
// cache() means the layout and page share one session lookup per request.

// The current session ({ user, session }) or null. A blocked user counts as
// signed out (their sessions are deleted when blocked; this is a second guard).
export const getSession = cache(async () => {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user?.blocked ? null : session;
});

// Signed-in user, or a redirect to /signin that comes back to `returnTo`
export async function requireUser(returnTo = "/account") {
  const session = await getSession();
  if (!session) {
    redirect(`/signin?redirect=${encodeURIComponent(safeRedirectPath(returnTo))}`);
  }
  return session.user;
}

// Signed-in admin or super admin. Signed out: go to /signin. Signed in but
// not an admin: go home.
export async function requireAdmin(returnTo = "/admin") {
  const user = await requireUser(returnTo);
  if (!isAdminRole(user.role)) redirect("/");
  return user;
}

// The signed-in admin or super admin, or null. For server actions and API
// routes, which should answer with an error instead of redirecting.
export async function getAdmin() {
  const session = await getSession();
  return isAdminRole(session?.user?.role) ? session.user : null;
}

// Signed-in super admin. Signed out: /signin. Admin: back to /admin.
// Customer: home. Used by /admin/users and every one of its server actions.
export async function requireSuperAdmin(returnTo = "/admin/users") {
  const user = await requireAdmin(returnTo);
  if (user.role !== "superadmin") redirect("/admin");
  return user;
}
