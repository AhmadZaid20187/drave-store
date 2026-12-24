import * as Sentry from "@sentry/nextjs";
import { after } from "next/server";
import { cleanEvent, sentryOptions } from "./options";

// Starts Sentry on the server. Loaded by src/instrumentation.js only when
// SENTRY_DSN is set.
//
// Our code catches many errors itself (a failed order, a failed email) and
// writes them with console.error. captureConsoleIntegration reports those too.
Sentry.init({
  ...sentryOptions(process.env.SENTRY_DSN),
  integrations: [Sentry.captureConsoleIntegration({ levels: ["error"] })],
  beforeSend(event) {
    sendAfterResponse();
    return cleanEvent(event);
  },
});

// Vercel pauses the server once the response is out, which could stop the
// report half way. after() keeps it awake until it's sent.
function sendAfterResponse() {
  try {
    after(() => Sentry.flush(2000));
  } catch {
    // Not inside a request (for example at startup): nothing to wait for
  }
}
