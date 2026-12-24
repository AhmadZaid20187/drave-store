import { withSentryConfig } from "@sentry/nextjs/config";
import { IMAGE_HOSTS } from "./src/lib/image-hosts.js";
import { securityHeaders } from "./src/lib/security-headers.js";

// Cloudinary images are allowed only from this site's own account
// (NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME). Uploaded images are resized by
// Cloudinary itself (see src/components/ui/CloudImage.js); this list is for
// next/image when it handles an image directly.
const cloudName = (process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? "").trim();

function pathFor(hostname) {
  if (hostname === "res.cloudinary.com") return cloudName ? `/${cloudName}/**` : "/__no-cloud__/**";
  return "/**";
}

const sentryDsn = (process.env.SENTRY_DSN ?? "").trim();
const isDev = process.env.NODE_ENV === "development";

/** @type {import('next').NextConfig} */
const nextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  // Security headers on every page, API route and file (src/lib/security-headers.js)
  headers: async () => [{ source: "/:path*", headers: securityHeaders({ isDev, sentryDsn }) }],
  // The browser needs the Sentry address too. It isn't a secret: it can only
  // send errors. One env var, SENTRY_DSN, switches on both sides.
  env: { NEXT_PUBLIC_SENTRY_DSN: sentryDsn },
  // Product images may be local (/public) or from these hosts only
  images: {
    remotePatterns: IMAGE_HOSTS.map((hostname) => ({ protocol: "https", hostname, pathname: pathFor(hostname) })),
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

// With SENTRY_AUTH_TOKEN, SENTRY_ORG and SENTRY_PROJECT the build also uploads
// source maps, so Sentry shows our real code instead of the minified one.
// Without them no source maps are made, so none can end up public.
const canUploadMaps = Boolean(process.env.SENTRY_AUTH_TOKEN && process.env.SENTRY_ORG && process.env.SENTRY_PROJECT);

function withSentry(config) {
  return withSentryConfig(canUploadMaps ? config : { ...config, productionBrowserSourceMaps: false }, {
    org: process.env.SENTRY_ORG,
    project: process.env.SENTRY_PROJECT,
    authToken: process.env.SENTRY_AUTH_TOKEN,
    sourcemaps: canUploadMaps ? undefined : { upload: false },
    silent: true,
    telemetry: false,
    bundleSizeOptimizations: { excludeTracing: true, excludeDebugStatements: true },
  });
}

// Sentry is only part of the build when SENTRY_DSN is set
export default sentryDsn ? withSentry(nextConfig) : nextConfig;
