// Sentry settings shared by the server and the browser. Errors only: no
// performance tracing and no screen recording.
//
// Nothing personal may reach Sentry. Two layers:
// 1. dataCollection switches off everything the SDK could collect on its own
// 2. cleanEvent() removes what could still slip in, just before sending

const NOTHING = {
  userInfo: false,
  cookies: false,
  httpHeaders: false,
  httpBodies: [],
  urlQueryParams: false,
  graphQL: { document: false, variables: false },
  genAI: { inputs: false, outputs: false },
  mcp: { inputs: false, outputs: false },
  databaseQueryData: false,
  queues: false,
  stackFrameVariables: false,
};

// Removes emails, Bangladeshi phone numbers, logins inside addresses
// (mongodb://user:password@host) and reset tokens from a text
export function cleanText(text) {
  if (typeof text !== "string") return text;
  return text
    .replace(/:\/\/[^\s/@]+@/g, "://[login]@")
    .replace(/[^\s@"'<>(){}:,=]+@[^\s@"'<>(){},]+\.[a-z]{2,}/gi, "[email]")
    .replace(/(?:\+?88)?[\s-]?0[\s-]?1[\s-]?[3-9](?:[\s-]?\d){8}/g, "[phone]")
    .replace(/(reset-password\/)[^\s/?"']+/g, "$1[token]")
    .replace(/((?:token|password|secret)["']?\s*[=:]\s*)["']?[^\s&"',}]+/gi, "$1[removed]");
}

// Also drops everything after ? and # (search words, tokens, order numbers)
function cleanUrl(url) {
  return typeof url === "string" ? cleanText(url.split(/[?#]/)[0]) : url;
}

const KEPT_CONTEXTS = ["runtime", "os", "browser", "device", "app", "trace", "culture"];

function cleanBreadcrumb(crumb) {
  // Console lines and clicks can hold what a customer typed or an address
  if (crumb.category === "console" || crumb.category?.startsWith("ui.")) return null;
  const { url, from, to, method, status_code } = crumb.data ?? {};
  return {
    ...crumb,
    message: cleanText(crumb.message),
    data: { url: cleanUrl(url), from: cleanUrl(from), to: cleanUrl(to), method, status_code },
  };
}

export function cleanEvent(event) {
  delete event.user;
  delete event.extra; // console.error arguments
  delete event.server_name;

  if (event.request) event.request = { method: event.request.method, url: cleanUrl(event.request.url) };
  if (event.transaction) event.transaction = cleanUrl(event.transaction);
  if (event.message) event.message = cleanText(event.message);
  if (event.logentry) event.logentry = { message: cleanText(event.logentry.message) };

  const { nextjs, ...contexts } = event.contexts ?? {};
  event.contexts = Object.fromEntries(Object.entries(contexts).filter(([name]) => KEPT_CONTEXTS.includes(name)));
  if (nextjs) event.contexts.nextjs = { ...nextjs, request_path: cleanUrl(nextjs.request_path) };

  for (const exception of event.exception?.values ?? []) {
    exception.value = cleanText(exception.value);
    for (const frame of exception.stacktrace?.frames ?? []) delete frame.vars;
  }
  event.breadcrumbs = event.breadcrumbs?.map(cleanBreadcrumb).filter(Boolean);
  return event;
}

export function sentryOptions(dsn) {
  return {
    dsn,
    dataCollection: NOTHING,
    beforeBreadcrumb: cleanBreadcrumb,
    beforeSend: cleanEvent,
  };
}
