import { checkAddress, checkTimestamps, isNonEmptyString } from "./shared.js";

// userProfiles collection
// Better Auth keeps its own "user" collection (name, email, password, role).
// This collection holds the extra shop data for that user.
// The role lives on the Better Auth user (see src/lib/auth.js), not here.
//
// {
//   userId: "better-auth-user-id",   unique, links to the Better Auth user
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
  ]);
}
