import { IMAGE_HOSTS } from "./src/lib/image-hosts.js";

// Cloudinary images are allowed only from this site's own account
// (NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME). Uploaded images are resized by
// Cloudinary itself (see src/components/ui/CloudImage.js); this list is for
// next/image when it handles an image directly.
const cloudName = (process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? "").trim();

function pathFor(hostname) {
  if (hostname === "res.cloudinary.com") return cloudName ? `/${cloudName}/**` : "/__no-cloud__/**";
  return "/**";
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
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

export default nextConfig;
