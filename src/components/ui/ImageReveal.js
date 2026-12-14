"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";

// ImageReveal: a photo that uncovers itself from the bottom (clip-path) when
// scrolled into view. Shows straight away with reduced motion.
// className sets the box (aspect ratio, size); sizes is passed to next/image.

const EASE = [0.25, 0.46, 0.45, 0.94];

export default function ImageReveal({ src, alt, className = "", sizes = "(max-width: 1024px) 100vw, 50vw", delay = 0 }) {
  const shouldReduce = useReducedMotion();

  return (
    <motion.div
      className={`relative overflow-hidden bg-neutral-100 ${className}`}
      initial={shouldReduce ? false : { clipPath: "inset(100% 0% 0% 0%)" }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0%)" }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.9, delay, ease: EASE }}
    >
      <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" />
    </motion.div>
  );
}
