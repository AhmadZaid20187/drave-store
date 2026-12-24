import * as Sentry from "@sentry/nextjs";
import { sentryOptions } from "./options";

// Starts Sentry in the browser. Loaded by src/instrumentation-client.js only
// when a DSN was set at build time.
Sentry.init(sentryOptions(process.env.NEXT_PUBLIC_SENTRY_DSN));

export const { captureException } = Sentry;
