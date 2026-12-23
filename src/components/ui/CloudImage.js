"use client";

import Image from "next/image";
import { cloudinaryUrl, isCloudinaryUrl } from "@/lib/images";

// CloudImage: next/image that lets Cloudinary resize our uploaded images.
// For one of our Cloudinary URLs it asks the CDN for exactly the width the
// browser needs (srcset from `sizes`), in WebP/AVIF (f_auto), with auto
// quality, cropped for the place it is shown:
//   variant "card" | "gallery" | "thumb": 3:4, cropped around the subject
//   variant "banner": scaled only, never cropped
// Any other image (local /images, Unsplash, older links) goes through
// next/image as before. Client component, because loader is a function.

const CROP = { card: "fill", gallery: "fill", thumb: "fill", banner: "limit" };

export default function CloudImage({ src, variant = "card", alt = "", ...props }) {
  if (!isCloudinaryUrl(src)) return <Image src={src} alt={alt} {...props} />;

  const crop = CROP[variant] ?? "limit";
  return (
    <Image
      src={src}
      alt={alt}
      loader={({ width, quality }) => cloudinaryUrl(src, { width, crop, quality: quality ?? "auto" })}
      {...props}
    />
  );
}
