import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { DB_NAME, getMongoClient } from "@/lib/db";

// Better Auth server config (better-auth 1.7).
// Uses the same MongoClient as the rest of the app (src/lib/db.js), so there is
// one connection. Better Auth stores its data in the "user", "session",
// "account" and "verification" collections of the "drave" database.
//
// Env vars (see .env.example):
//   BETTER_AUTH_SECRET  random string, at least 32 characters (signs cookies)
//   BETTER_AUTH_URL     the site's URL, e.g. http://localhost:3000

const client = getMongoClient();

export const auth = betterAuth({
  database: mongodbAdapter(client.db(DB_NAME), { client }),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    // Email verification is OFF until we have an email sender.
    // To turn it on later: set requireEmailVerification: true here and add an
    // emailVerification: { sendVerificationEmail, sendOnSignUp: true } block
    // below that sends the link (e.g. with Resend).
    requireEmailVerification: false,
  },

  user: {
    additionalFields: {
      // customer | admin. input: false means sign-up and update-user requests
      // can't set it; only the server (scripts/make-admin.js, admin pages) can.
      role: {
        type: "string",
        required: false,
        defaultValue: "customer",
        input: false,
      },
    },
  },

  session: {
    expiresIn: 60 * 60 * 24 * 30, // 30 days
    updateAge: 60 * 60 * 24, // refresh the expiry once a day while in use
  },

  // nextCookies must be the last plugin: lets server actions set auth cookies
  plugins: [nextCookies()],
});
