import { NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

// Proxy (Next.js 16's name for middleware): a quick first check for
// /account, /admin and /checkout. With no session cookie at all, send people to /signin
// straight away and bring them back afterwards.
//
// This only checks that a cookie EXISTS, not that it's valid or that the user
// is an admin, so it is NOT the security check. The real checks are
// requireUser() and requireAdmin() in the account, checkout and admin pages.

export function proxy(request) {
  if (getSessionCookie(request)) return NextResponse.next();

  const { pathname, search } = request.nextUrl;
  const signInUrl = new URL("/signin", request.url);
  signInUrl.searchParams.set("redirect", pathname + search);
  return NextResponse.redirect(signInUrl);
}

export const config = {
  matcher: ["/account/:path*", "/admin/:path*", "/checkout/:path*"],
};
