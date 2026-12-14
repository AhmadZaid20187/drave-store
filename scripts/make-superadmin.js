// Makes an existing user a super admin, the only way to create one.
// Runs from your machine (it needs the database connection string), so nobody
// can become a super admin from the website.
//
//   node --env-file=.env.local scripts/make-superadmin.js you@email.com
//   node --env-file=.env.local scripts/make-superadmin.js you@email.com --remove
//
// --remove turns a super admin back into a normal admin.
// The user must have signed up first. Their sessions are ended, so they sign
// in again and get the new role straight away.
// Normal admins are made by a super admin in /admin/users.

import { DB_NAME, getClient } from "../src/lib/db.js";
import { USERS } from "../src/models/user.js";

const args = process.argv.slice(2);
const remove = args.includes("--remove");
const email = args.find((arg) => !arg.startsWith("--"))?.trim().toLowerCase();

if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error("Usage: node --env-file=.env.local scripts/make-superadmin.js you@email.com [--remove]");
  process.exit(1);
}

const role = remove ? "admin" : "superadmin";
const client = await getClient();

try {
  const db = client.db(DB_NAME);
  const result = await db
    .collection(USERS)
    .findOneAndUpdate(
      { email },
      { $set: { role, blocked: false, updatedAt: new Date() } },
      { returnDocument: "after", projection: { name: 1, email: 1, role: 1 } }
    );

  if (!result) {
    console.error(`No user with the email ${email}. Sign up on the site first.`);
    process.exitCode = 1;
  } else {
    const ended = await db.collection("session").deleteMany({ userId: { $in: [result._id, String(result._id)] } });
    console.log(`${result.name} (${result.email}) is now: ${result.role}`);
    console.log(`Signed out of ${ended.deletedCount} session(s); sign in again to use the new role.`);
  }
} finally {
  await client.close();
}
