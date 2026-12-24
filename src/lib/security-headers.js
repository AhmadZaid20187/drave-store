import { IMAGE_HOSTS } from "./image-hosts.js";

// Security headers for every response, used by next.config.mjs (relative
// imports only). If the site starts loading something from a new service, add
// its address to the matching line below, or the browser blocks it.
//
// WhatsApp needs no line: its links open a new page, and this policy is only
// about what our own pages load. Fonts are served from our own site (next/font).

// "https://key@o1.ingest.sentry.io/2" -> "https://o1.ingest.sentry.io"
function originOf(url) {
  try {
    return new URL(url).origin;
  } catch {
    return "";
  }
}

function contentSecurityPolicy({ isDev, sentryDsn }) {
  const rules = {
    "default-src": ["'self'"],
    // Next.js puts small inline scripts in its prerendered pages, so inline
    // scripts must be allowed. Scripts from other sites are blocked.
    // Development also needs eval and a websocket for hot reload.
    "script-src": ["'self'", "'unsafe-inline'", isDev && "'unsafe-eval'"],
    "style-src": ["'self'", "'unsafe-inline'"],
    // blob: is the preview of a picture before it's uploaded
    "img-src": ["'self'", "data:", "blob:", ...IMAGE_HOSTS.map((host) => `https://${host}`)],
    "font-src": ["'self'", "data:"],
    // Admin image uploads go straight to Cloudinary; errors go to Sentry when it's on
    "connect-src": ["'self'", "https://api.cloudinary.com", originOf(sentryDsn), isDev && "ws:"],
    "object-src": ["'none'"],
    "frame-src": ["'none'"],
    "frame-ancestors": ["'none'"], // nobody can show the site inside their page
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
  };
  return Object.entries(rules)
    .map(([name, values]) => `${name} ${values.filter(Boolean).join(" ")}`)
    .join("; ");
}

export function securityHeaders({ isDev = false, sentryDsn = "" } = {}) {
  return [
    { key: "Content-Security-Policy", value: contentSecurityPolicy({ isDev, sentryDsn }) },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  ];
}
