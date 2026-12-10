import { requireUser } from "@/lib/session";

// /account/*: signed-in users only. This is the real check (proxy.js only
// looks for a cookie). Signed out: redirect to /signin?redirect=/account.
// instant = false: the page depends on who is signed in, so there is no
// useful static shell to show first; the navigation waits for the check.
export const instant = false;

export default async function AccountLayout({ children }) {
  await requireUser("/account");
  return children;
}
