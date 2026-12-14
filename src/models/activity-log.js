import { isDate, isNonEmptyString } from "./shared.js";

// activityLog collection: what super admins did in /admin/users.
//
// {
//   action: "make_admin" | "remove_admin" | "block" | "unblock",
//   actor:  { id, name, email },   // the super admin
//   target: { id, name, email },   // the account that was changed
//   from, to,                      // role names, or "active"/"blocked"
//   at: Date
// }
//
// Names and emails are copied so the log still reads right if an account
// changes or is deleted later. Entries are never edited or deleted.

export const ACTIVITY_LOG = "activityLog";

export const ACTIVITY_ACTIONS = ["make_admin", "remove_admin", "block", "unblock"];

// How each action reads in the log: "<actor> <before> <target> <after>"
export const ACTIVITY_LABELS = {
  make_admin: { before: "made", after: "an admin" },
  remove_admin: { before: "removed admin access from", after: "" },
  block: { before: "blocked", after: "" },
  unblock: { before: "unblocked", after: "" },
};

function checkPerson(person, label, errors) {
  if (!person || !isNonEmptyString(person.id) || typeof person.email !== "string") {
    errors.push(`${label} must have an id and email`);
  }
}

export function validateActivity(entry) {
  const errors = [];
  if (!ACTIVITY_ACTIONS.includes(entry?.action)) errors.push("action is not a known action");
  checkPerson(entry?.actor, "actor", errors);
  checkPerson(entry?.target, "target", errors);
  if (!isNonEmptyString(entry?.from) || !isNonEmptyString(entry?.to)) errors.push("from and to are required");
  if (!isDate(entry?.at)) errors.push("at must be a date");
  return errors;
}

export async function createActivityLogIndexes(db) {
  const log = db.collection(ACTIVITY_LOG);
  await log.createIndex({ at: -1 }, { name: "newest_first" });
  await log.createIndex({ "target.id": 1, at: -1 }, { name: "by_target" });
}
