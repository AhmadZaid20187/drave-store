import { betterAuth } from "better-auth";
import { ObjectId } from "mongodb";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { APIError } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { assertCanDeleteAccount, cleanUpDeletedAccount } from "@/lib/account-deletion";
import { DB_NAME, getMongoClient } from "@/lib/db";
import { passwordResetEmail } from "@/lib/email/password-reset";
import { sendEmail } from "@/lib/email/send";
import { AUTH_RATE_LIMIT } from "@/lib/rate-limit";
import { getSiteUrl, getTrustedOrigins } from "@/lib/site-url";
import { checkUserFields } from "@/lib/user-rules";

// Better Auth server config (better-auth 1.7).
// Uses the same MongoClient as the rest of the app (src/lib/db.js), so there is
// one connection. Better Auth stores its data in the "user", "session",
// "account" and "verification" collections of the "drave" database.
//
// Env vars (see .env.example):
//   BETTER_AUTH_SECRET  random string, at least 32 characters (signs cookies)
//   BETTER_AUTH_URL     the site's URL, e.g. http://localhost:3000 locally and
//                       https://your-domain.com on Vercel (read via src/lib/site-url.js)
//   GMAIL_USER, GMAIL_APP_PASSWORD (or RESEND_API_KEY, EMAIL_FROM)  send the
//                       reset emails; without them the links are printed in
//                       the dev terminal (src/lib/email/send.js)

const client = getMongoClient();

// Better Auth's user ids are ObjectIds in MongoDB; hooks get them as strings
function toObjectId(id) {
  return ObjectId.isValid(id) ? new ObjectId(id) : id;
}

export const auth = betterAuth({
  database: mongodbAdapter(client.db(DB_NAME), { client }),

  // Links in emails use baseURL. trustedOrigins: the site URL, Vercel preview
  // URLs, and localhost while developing (see src/lib/site-url.js)
  baseURL: getSiteUrl(),
  trustedOrigins: getTrustedOrigins(),

  // Too many sign-in, sign-up or password tries: 429. Counted in MongoDB
  // (src/lib/rate-limit.js). Vercel sets x-forwarded-for itself, so the IP
  // address can't be faked there.
  rateLimit: AUTH_RATE_LIMIT,

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    // Email verification is OFF until we have an email sender.
    // To turn it on later: set requireEmailVerification: true here and add an
    // emailVerification: { sendVerificationEmail, sendOnSignUp: true } block
    // below that sends the link (e.g. with Resend).
    requireEmailVerification: false,

    // Forgot password: /forgot-password asks for a link, the link opens
    // /reset-password?token=... The link works once, for 1 hour, and a reset
    // signs the account out everywhere.
    resetPasswordTokenExpiresIn: 60 * 60,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      await sendEmail({ to: user.email, ...passwordResetEmail({ name: user.name, url }) });
    },
  },

  user: {
    additionalFields: {
      // customer | admin | superadmin. input: false means sign-up and
      // update-user requests can't set it; only the server can
      // (/admin/users for customer <-> admin, scripts/make-superadmin.js).
      role: {
        type: "string",
        required: false,
        defaultValue: "customer",
        input: false,
      },
      // Set by a super admin in /admin/users. A blocked user can't sign in
      // (see databaseHooks below); blocking also ends their sessions.
      blocked: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
    },
    // "Delete account" on /account/profile (authClient.deleteUser with the
    // password). Customers only, and not while an order is in progress
    // (src/lib/account-deletion.js); afterwards saved addresses are removed
    // and orders are kept but unlinked.
    deleteUser: {
      enabled: true,
      beforeDelete: assertCanDeleteAccount,
      afterDelete: cleanUpDeletedAccount,
    },
  },

  databaseHooks: {
    // Length limits, whoever calls the sign-up or update-user endpoint
    user: {
      create: { before: async (data) => checkUserFields(data) },
      update: { before: async (data) => checkUserFields(data) },
    },
    // Every sign-in creates a session: refuse it for blocked accounts
    session: {
      create: {
        before: async (session) => {
          const user = await client
            .db(DB_NAME)
            .collection("user")
            .findOne({ _id: toObjectId(session.userId) }, { projection: { blocked: 1 } });
          if (user?.blocked) {
            throw new APIError("FORBIDDEN", {
              code: "ACCOUNT_BLOCKED",
              message: "This account has been blocked.",
            });
          }
        },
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
