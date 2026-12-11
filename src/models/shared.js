// Small checks shared by the model validate functions.
// Imports use relative paths with .js so scripts/seed.js can run them in plain Node.

export function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

export function isNonNegativeInt(value) {
  return Number.isInteger(value) && value >= 0;
}

export function isPositiveInt(value) {
  return Number.isInteger(value) && value > 0;
}

export function isDate(value) {
  return value instanceof Date && !Number.isNaN(value.getTime());
}

// createdAt and updatedAt are required on every document
export function checkTimestamps(doc, errors) {
  if (!isDate(doc.createdAt)) errors.push("createdAt must be a Date");
  if (!isDate(doc.updatedAt)) errors.push("updatedAt must be a Date");
}

// Used by orders (shipping address) and user profiles (saved addresses).
// The full rules (phone format, district list) are in src/lib/address.js.
export function checkAddress(address, label, errors) {
  if (!address || typeof address !== "object") {
    errors.push(`${label} is required`);
    return;
  }

  for (const field of ["fullName", "phone", "district", "area", "address"]) {
    if (!isNonEmptyString(address[field])) {
      errors.push(`${label}.${field} is required`);
    }
  }
}
