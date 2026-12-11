import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { safeRedirectPath } from "@/lib/safe-redirect";

// Server helpers for reading the signed-in user.
// These are the real security checks (proxy.js only looks for a cookie).
// cache() means the layout and page share one session lookup per request.

// The current session ({ user, session }) or null
export const getSession = cache(async () => {
  return auth.api.getSession({ headers: await headers() });
});

// Signed-in user, or a redirect to /signin that comes back to `returnTo`
export async function requireUser(returnTo = "/account") {
  const session = await getSession();
  if (!session) {
    redirect(`/signin?redirect=${encodeURIComponent(safeRedirectPath(returnTo))}`);
  }
  return session.user;
}

// Signed-in admin. Signed out: go to /signin. Signed in but not admin: go home.
export async function requireAdmin(returnTo = "/admin") {
  const user = await requireUser(returnTo);
  if (user.role !== "admin") redirect("/");
  return user;
}

// The signed-in admin, or null. For server actions and API routes, which
// should answer with an error instead of redirecting.
export async function getAdmin() {
  const session = await getSession();
  return session?.user?.role === "admin" ? session.user : null;
}
