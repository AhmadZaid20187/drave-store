import { ASSIGNABLE_ROLES, ROLES } from "../lib/constants.js";

// Better Auth's "user" collection. Better Auth owns it (name, email,
// emailVerified, image, createdAt, updatedAt); DRAVE adds two fields through
// additionalFields in src/lib/auth.js:
//
//   role:    "customer" (default) | "admin" | "superadmin"
//   blocked: true | false (default). Blocked users can't sign in.
//
// Older accounts may not have the fields yet: no role = customer,
// no blocked = not blocked.
//
// Who can change what:
//   customer <-> admin   a super admin, in /admin/users
//   blocked              a super admin, in /admin/users
//   superadmin           only scripts/make-superadmin.js (never the website)

export const USERS = "user";

export function roleOf(user) {
  return ROLES.includes(user?.role) ? user.role : "customer";
}

// The website may only set these roles
export function isAssignableRole(role) {
  return ASSIGNABLE_ROLES.includes(role);
}
