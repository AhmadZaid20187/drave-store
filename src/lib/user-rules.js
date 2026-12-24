import { APIError } from "better-auth/api";

// Limits for what people can save on their own account. Used by the
// databaseHooks in src/lib/auth.js, so they also hold when Better Auth's
// sign-up or update-user endpoint is called without our forms.

export const MAX_NAME_LENGTH = 60;
const MAX_EMAIL_LENGTH = 254;

function refuse(code, message) {
  throw new APIError("BAD_REQUEST", { code, message });
}

// data: the fields about to be saved (on an update, only the changed ones)
export function checkUserFields(data) {
  if (data.name !== undefined) {
    const name = typeof data.name === "string" ? data.name.trim() : "";
    if (!name) refuse("INVALID_NAME", "Please enter your name.");
    if (name.length > MAX_NAME_LENGTH) refuse("INVALID_NAME", `Name is too long (${MAX_NAME_LENGTH} characters max).`);
  }
  if (data.email !== undefined && String(data.email).length > MAX_EMAIL_LENGTH) {
    refuse("INVALID_EMAIL", "Please enter a valid email address.");
  }
  // The site has no profile pictures
  if (data.image) refuse("INVALID_IMAGE", "Profile pictures aren't supported.");
}
