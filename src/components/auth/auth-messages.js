// Turns Better Auth error codes into plain messages for the auth forms
// (sign in, sign up, forgot and reset password, delete account).
// Codes come from better-auth 1.7 (BASE_ERROR_CODES).

const MESSAGES = {
  INVALID_EMAIL_OR_PASSWORD: "Wrong email or password. Please try again.",
  USER_ALREADY_EXISTS: "An account with this email already exists.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "An account with this email already exists.",
  INVALID_EMAIL: "Please enter a valid email address.",
  PASSWORD_TOO_SHORT: "Password must be at least 8 characters.",
  PASSWORD_TOO_LONG: "Password is too long.",
  ACCOUNT_BLOCKED: "This account has been blocked. Please contact DRAVE if you think this is a mistake.",
  INVALID_TOKEN: "This reset link has expired or was already used. Ask for a new one.",
  INVALID_PASSWORD: "That password isn't right. Please try again.",
  CREDENTIAL_ACCOUNT_NOT_FOUND: "This account has no password. Please contact DRAVE to delete it.",
  SESSION_EXPIRED: "Please sign in again, then try once more.",
  VALIDATION_ERROR: "Please check your name, email and password and try again.",
};

// Codes our own server rules send with their own message (src/lib/account-deletion.js, user-rules.js)
const SERVER_MESSAGE_CODES = ["HAS_ACTIVE_ORDERS", "ADMIN_CANNOT_DELETE", "INVALID_NAME"];

export function authErrorMessage(error) {
  if (!error) return "";
  // No status means the request never reached the server (offline, VPN,
  // firewall or a blocked connection)
  if (!error.status) return "Couldn't reach DRAVE. Check your internet connection (or turn off a VPN) and try again.";
  if (error.status === 429) return "Too many attempts. Please wait a few minutes and try again.";
  if (SERVER_MESSAGE_CODES.includes(error.code) && error.message) return error.message;
  if (MESSAGES[error.code]) return MESSAGES[error.code];
  // Unknown problem: show the code so the customer can tell us what happened
  const code = error.code || `HTTP ${error.status}`;
  return `Something went wrong (${code}). Please try again, or send us this code.`;
}

export function isEmailTaken(error) {
  return error?.code === "USER_ALREADY_EXISTS" || error?.code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL";
}

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Removes spaces and invisible characters that copy-paste (from WhatsApp,
// notes or email apps) can leave in an email, and lowercases it.
const INVISIBLE = /[\s\u00A0\u00AD\u200B-\u200F\u2060\uFEFF]/g;

export function cleanEmail(value) {
  return String(value ?? "")
    .replace(INVISIBLE, "")
    .toLowerCase();
}
export const MIN_PASSWORD_LENGTH = 8;
