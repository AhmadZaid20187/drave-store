"use client";

import { useState } from "react";
import CloudImage from "@/components/ui/CloudImage";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

// ProductGallery: large main image with thumbnails.
// Changing image uncovers the new one from the side it came from (clip-path).
// Desktop: thumbnails on the left, image zooms to 1.04 on hover.
// Phones: swipe the image left or right, thumbnails sit below as a row of 4.
// With reduced motion: a quick fade instead of the wipe, and no zoom.

const EASE = [0.25, 0.46, 0.45, 0.94];
const SWIPE_DISTANCE = 50; // px a drag must travel to change image

export default function ProductGallery({ images, name }) {
  // step goes up on every change and is used as the z-index,
  // so the new image always sits on top of the old one while it wipes in
  const [{ index, direction, step }, setState] = useState({
    index: 0,
    direction: 0,
    step: 0,
  });
  const shouldReduce = useReducedMotion();
  const hasMany = images.length > 1;
  const duration = shouldReduce ? 0.2 : 0.7;

  const goTo = (next) => {
    const wrapped = (next + images.length) % images.length;
    if (wrapped !== index) {
      setState({ index: wrapped, direction: next > index ? 1 : -1, step: step + 1 });
    }
  };

  // Forward: wipe in from the right. Back: wipe in from the left.
  const hidden = direction >= 0 ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)";

  return (
    <div className="flex flex-col-reverse gap-3 md:flex-row md:gap-4">
      {hasMany && (
        // Phones: a row of 4 under the image. Desktop: a column on the left.
        <ul className="grid grid-cols-4 gap-2 md:flex md:w-24 md:shrink-0 md:flex-col md:gap-3">
          {images.map((src, i) => (
            <li key={src + i}>
              <button
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Show image ${i + 1} of ${images.length}`}
                aria-current={i === index}
                className={`relative block aspect-[3/4] w-full overflow-hidden border transition-colors duration-200 ${
                  i === index ? "border-ink" : "border-line hover:border-neutral-400"
                }`}
              >
                <CloudImage variant="thumb" src={src} alt="" fill sizes="(max-width: 768px) 25vw, 96px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="group relative aspect-[3/4] flex-1 overflow-hidden bg-neutral-100">
        {/* isolate keeps the images' rising z-index below the arrows and dots */}
        <div className="absolute inset-0 isolate">
          <AnimatePresence initial={false}>
            <motion.div
              key={index}
              initial={shouldReduce ? { opacity: 0 } : { clipPath: hidden }}
              animate={shouldReduce ? { opacity: 1 } : { clipPath: "inset(0% 0% 0% 0%)" }}
              // The old image stays put underneath until the new one covers it
              exit={{ opacity: 1, transition: { duration } }}
              transition={{ duration, ease: EASE }}
              style={{ zIndex: step }}
              drag={hasMany ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.2}
              onDragEnd={(_, info) => {
                if (info.offset.x < -SWIPE_DISTANCE) goTo(index + 1);
                else if (info.offset.x > SWIPE_DISTANCE) goTo(index - 1);
              }}
              className={`absolute inset-0 ${
                hasMany ? "cursor-grab touch-pan-y active:cursor-grabbing" : ""
              }`}
            >
              <CloudImage
                variant="gallery"
                src={images[index]}
                alt={`${name}, image ${index + 1} of ${images.length}`}
                fill
                priority={index === 0}
                sizes="(max-width: 768px) 100vw, 50vw"
                draggable={false}
                className="object-cover transition-transform duration-700 ease-[var(--ease-luxury)] motion-safe:group-hover:scale-[1.04]"
              />
            </motion.div>
          </AnimatePresence>
        </div>

        {hasMany && (
          <>
            {/* Arrows on desktop (show on hover or keyboard focus) */}
            <div className="pointer-events-none absolute inset-x-3 top-1/2 hidden -translate-y-1/2 justify-between md:flex">
              <button
                type="button"
                onClick={() => goTo(index - 1)}
                aria-label="Previous image"
                className="pointer-events-auto bg-white/80 p-2 opacity-0 transition-opacity hover:bg-white focus-visible:opacity-100 group-hover:opacity-100"
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={() => goTo(index + 1)}
                aria-label="Next image"
                className="pointer-events-auto bg-white/80 p-2 opacity-0 transition-opacity hover:bg-white focus-visible:opacity-100 group-hover:opacity-100"
              >
                <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            {/* Dots on phones */}
            <div
              className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center gap-2 md:hidden"
              aria-hidden="true"
            >
              {images.map((src, i) => (
                <span
                  key={src + i}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === index ? "w-5 bg-ink" : "w-1.5 bg-ink/30"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
