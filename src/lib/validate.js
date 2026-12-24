// Small checks for values that come from a browser. Shared by the server code.

const OBJECT_ID = /^[a-f0-9]{24}$/i;
const MAX_PAGE = 10000;

// A MongoDB id as text. Stricter than ObjectId.isValid(), which also accepts
// any 12-character text.
export function isObjectIdString(value) {
  return typeof value === "string" && OBJECT_ID.test(value);
}

// ?page=... from a URL -> a whole number from 1 to 10000
export function parsePage(value) {
  const page = Number.parseInt(value ?? "1", 10);
  return page > 0 ? Math.min(page, MAX_PAGE) : 1;
}

// The "updatedAt" a form was opened with -> a Date. Anything that isn't a date
// gives a time no document has, so the save is refused as "changed meanwhile".
export function parseVersion(value) {
  const date = new Date(typeof value === "string" ? value : 0);
  return Number.isNaN(date.getTime()) ? new Date(0) : date;
}
