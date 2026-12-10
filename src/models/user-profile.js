import { ROLES } from "../lib/constants.js";
import { checkAddress, checkTimestamps, isNonEmptyString } from "./shared.js";

// userProfiles collection
// Better Auth keeps its own "user" collection (name, email, password).
// This collection holds the shop-specific data for that user.
//
// {
//   userId: "better-auth-user-id",   unique, links to the Better Auth user
//   role: "customer",                customer | admin
//   phone: "01712345678",            optional
//   addresses: [{ fullName, phone, address, city }],
//   createdAt: Date,
//   updatedAt: Date,
// }

export const USER_PROFILES = "userProfiles";

// Returns a list of error messages. An empty list means the profile is valid.
export function validateUserProfile(profile) {
  const errors = [];

  if (!profile || typeof profile !== "object") {
    return ["Profile must be an object"];
  }

  if (!isNonEmptyString(profile.userId)) errors.push("userId is required");

  if (!ROLES.includes(profile.role)) {
    errors.push(`role must be one of: ${ROLES.join(", ")}`);
  }

  if (
    profile.phone !== undefined &&
    profile.phone !== null &&
    !isNonEmptyString(profile.phone)
  ) {
    errors.push("phone must be text");
  }

  if (!Array.isArray(profile.addresses)) {
    errors.push("addresses must be a list (it can be empty)");
  } else {
    profile.addresses.forEach((address, i) => {
      checkAddress(address, `addresses[${i}]`, errors);
    });
  }

  checkTimestamps(profile, errors);

  return errors;
}

export async function createUserProfileIndexes(db) {
  await db.collection(USER_PROFILES).createIndexes([
    { key: { userId: 1 }, name: "userId_unique", unique: true },
    // Admin: customer list
    { key: { role: 1, createdAt: -1 }, name: "role_created" },
  ]);
}
