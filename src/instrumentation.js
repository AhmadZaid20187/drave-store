// Next.js runs register() once when the server starts, and onRequestError for
// every error a page, route or server action doesn't catch.
// Both only do something when SENTRY_DSN is set (see .env.example).

export async function register() {
  if (process.env.SENTRY_DSN && process.env.NEXT_RUNTIME === "nodejs") {
    await import("./lib/sentry/server");
  }
}

export async function onRequestError(...args) {
  if (!process.env.SENTRY_DSN) return;
  const { captureRequestError } = await import("@sentry/nextjs");
  captureRequestError(...args);
}
