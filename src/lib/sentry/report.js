// For the error pages: sends an error the page caught to Sentry. Does nothing
// when Sentry is off. Errors with a digest happened on the server, which has
// already reported them.
export function reportError(error) {
  if (!process.env.NEXT_PUBLIC_SENTRY_DSN || error?.digest) return;
  import("./client").then(({ captureException }) => captureException(error)).catch(() => {});
}
