// Next.js runs this in the browser before the page starts. Sentry is loaded
// only when it's switched on, so without a DSN customers download nothing extra.
// NEXT_PUBLIC_SENTRY_DSN is filled in from SENTRY_DSN by next.config.mjs.
if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
  import("./lib/sentry/client").catch(() => {});
}
