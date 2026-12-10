// Makes an existing user an admin (or back to a customer).
// Runs from your machine only, so nobody can make themselves admin from the site.
//
//   node --env-file=.env.local scripts/make-admin.js you@email.com
//   node --env-file=.env.local scripts/make-admin.js you@email.com --remove
//
// The user must have signed up first. They see the change on their next page load.

import { DB_NAME, getClient } from "../src/lib/db.js";

const USERS = "user"; // Better Auth's user collection

const args = process.argv.slice(2);
const remove = args.includes("--remove");
const email = args.find((arg) => !arg.startsWith("--"))?.trim().toLowerCase();

if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error("Usage: node --env-file=.env.local scripts/make-admin.js you@email.com [--remove]");
  process.exit(1);
}

const role = remove ? "customer" : "admin";
const client = await getClient();

try {
  const result = await client
    .db(DB_NAME)
    .collection(USERS)
    .findOneAndUpdate(
      { email },
      { $set: { role, updatedAt: new Date() } },
      { returnDocument: "after", projection: { name: 1, email: 1, role: 1 } }
    );

  if (!result) {
    console.error(`No user with the email ${email}. Sign up on the site first.`);
    process.exitCode = 1;
  } else {
    console.log(`${result.name} (${result.email}) is now: ${result.role}`);
  }
} finally {
  await client.close();
}
