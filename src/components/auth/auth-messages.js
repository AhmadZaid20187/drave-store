// Turns Better Auth error codes into plain messages for the sign-in/up forms.
// Codes come from better-auth 1.7 (BASE_ERROR_CODES).

const MESSAGES = {
  INVALID_EMAIL_OR_PASSWORD: "Wrong email or password. Please try again.",
  USER_ALREADY_EXISTS: "An account with this email already exists.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "An account with this email already exists.",
  INVALID_EMAIL: "Please enter a valid email address.",
  PASSWORD_TOO_SHORT: "Password must be at least 8 characters.",
  PASSWORD_TOO_LONG: "Password is too long.",
};

export function authErrorMessage(error) {
  if (!error) return "";
  if (error.status === 429) return "Too many attempts. Please wait a minute and try again.";
  return MESSAGES[error.code] ?? "Something went wrong. Please try again.";
}

export function isEmailTaken(error) {
  return error?.code === "USER_ALREADY_EXISTS" || error?.code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL";
}

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const MIN_PASSWORD_LENGTH = 8;
