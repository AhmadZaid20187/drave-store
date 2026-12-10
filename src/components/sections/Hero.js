"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

// Hero: full-height dark campaign slider at the top of the homepage.
// The transparent navbar sits on top of it. Each slide crossfades with a slow
// zoom, the headline lines slide up one after another, and the image drifts
// on scroll (parallax). With reduced motion: no autoplay, zoom or parallax.

const SLIDE_DURATION = 6000;
const EASE = [0.25, 0.46, 0.45, 0.94];

const SLIDES = [
  {
    image: "/assets/hero/hero-1.jpg",
    label: "New Collection",
    title: ["Built Different.", "Worn Proud."],
    text: "Premium fabrics. Timeless design. Made to define who you are.",
  },
  {
    image: "/assets/hero/hero-2.jpg",
    label: "The Essentials",
    title: ["Designed to Last.", "Made for Life."],
    text: "Heavyweight cotton and French terry, built for everyday wear.",
  },
  {
    image: "/assets/hero/hero-3.jpg",
    label: "DRAVE Black",
    title: ["Less. But Better.", "Absolute Presence."],
    text: "Monochrome precision. Zero excess, maximum statement.",
  },
  {
    image: "/assets/hero/hero-4.jpg",
    label: "Limited Drop",
    title: ["Made for the Few.", "Never Restocked."],
    text: "Small-batch pieces, available while they last.",
  },
];

export default function Hero() {
  const sectionRef = useRef(null);
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const shouldReduce = useReducedMotion();
  const slide = SLIDES[current];
  const isPlaying = !isPaused && !shouldReduce;

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const imageY = useTransform(
    scrollYProgress,
    [0, 1],
    ["0%", shouldReduce ? "0%" : "15%"]
  );

  const goTo = (index) => setCurrent((index + SLIDES.length) % SLIDES.length);

  // Autoplay: move to the next slide after SLIDE_DURATION
  useEffect(() => {
    if (!isPlaying) return;
    const timer = setTimeout(
      () => setCurrent((current + 1) % SLIDES.length),
      SLIDE_DURATION
    );
    return () => clearTimeout(timer);
  }, [current, isPlaying]);

  return (
    <section
      ref={sectionRef}
      aria-label="DRAVE campaign"
      className="grain relative h-svh min-h-[640px] overflow-hidden bg-ink text-white"
    >
      {/* Image: crossfade, slow zoom and parallax.
          initial={false}: the first slide shows straight away (no fade from
          invisible), so the biggest image on the page paints as early as possible */}
      <motion.div style={{ y: imageY }} className="absolute inset-0">
        <AnimatePresence mode="sync" initial={false}>
          <motion.div
            key={current}
            initial={{ opacity: 0, scale: shouldReduce ? 1 : 1.06 }}
            animate={{ opacity: 1, scale: shouldReduce ? 1 : 1.01 }}
            exit={{ opacity: 0, transition: { duration: 1.4, ease: EASE } }}
            transition={{
              opacity: { duration: 1.4, ease: EASE },
              scale: { duration: SLIDE_DURATION / 1000, ease: "easeOut" },
            }}
            className="absolute inset-0"
          >
            <Image
              src={slide.image}
              alt=""
              fill
              sizes="100vw"
              priority={current === 0}
              className="object-cover object-[center_25%]"
            />
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* Gradients keep the text readable */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/85 via-black/50 to-black/15" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/40" />

      <div className="container-drave relative z-10 flex h-full flex-col justify-end pb-14 md:pb-20">
        <div className="max-w-2xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={shouldReduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={shouldReduce ? undefined : { opacity: 0 }}
              transition={{ duration: 0.35 }}
            >
              <motion.p
                initial={shouldReduce ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.05 }}
                className="mb-6 text-[11px] uppercase tracking-[0.3em] text-white/60"
              >
                {slide.label}
              </motion.p>

              <h1 className="mb-6 font-serif text-5xl font-medium leading-[0.95] tracking-tight md:text-6xl lg:text-7xl">
                {slide.title.map((line, i) => (
                  <span key={line} className="block overflow-hidden pb-1">
                    <motion.span
                      initial={shouldReduce ? false : { y: "105%" }}
                      animate={{ y: 0 }}
                      transition={{ duration: 0.75, delay: 0.08 + i * 0.1, ease: EASE }}
                      className="block"
                    >
                      {line}
                    </motion.span>
                  </span>
                ))}
              </h1>

              <motion.p
                initial={shouldReduce ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.28 }}
                className="mb-8 max-w-sm text-sm leading-relaxed text-white/70 md:text-base"
              >
                {slide.text}
              </motion.p>
            </motion.div>
          </AnimatePresence>

          {/* CTA stays put while the slides change */}
          <Link
            href="/shop"
            className="mb-10 inline-flex items-center gap-3 bg-white px-8 py-4 text-xs font-medium uppercase tracking-[0.2em] text-ink transition-colors duration-300 hover:bg-bone"
          >
            Explore Collection
            <motion.span
              animate={shouldReduce ? undefined : { x: [0, 4, 0] }}
              transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
            >
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </motion.span>
          </Link>

          {/* Controls: autoplay pauses while the mouse is over them */}
          <div
            onPointerEnter={(e) => e.pointerType === "mouse" && setIsPaused(true)}
            onPointerLeave={() => setIsPaused(false)}
            className="flex max-w-lg items-center justify-between border-t border-white/10 pt-2"
          >
            <div className="flex items-center gap-4 md:gap-6">
              {SLIDES.map((item, i) => {
                const isActive = i === current;
                return (
                  <button
                    key={item.image}
                    type="button"
                    onClick={() => goTo(i)}
                    aria-label={`Slide ${i + 1}: ${item.title[0]}`}
                    aria-current={isActive}
                    className="group flex items-center gap-2 py-2"
                  >
                    <span
                      className={`text-[10px] tracking-[0.2em] transition-colors duration-300 ${
                        isActive ? "text-white" : "text-white/40 group-hover:text-white/80"
                      }`}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="relative h-0.5 w-8 overflow-hidden bg-white/20 md:w-12">
                      {isActive && (
                        <motion.span
                          key={`${current}-${isPlaying}`}
                          initial={{ width: isPlaying ? "0%" : "100%" }}
                          animate={{ width: "100%" }}
                          transition={{ duration: SLIDE_DURATION / 1000, ease: "linear" }}
                          className="absolute inset-y-0 left-0 bg-white"
                        />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => goTo(current - 1)}
                aria-label="Previous slide"
                className="p-2 text-white/50 transition-colors hover:text-white"
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
              </button>
              <span className="text-xs text-white/20">/</span>
              <button
                type="button"
                onClick={() => goTo(current + 1)}
                aria-label="Next slide"
                className="p-2 text-white/50 transition-colors hover:text-white"
              >
                <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll indicator, desktop only */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 0.8 }}
        className="absolute bottom-8 right-8 z-10 hidden flex-col items-center gap-5 md:flex"
        aria-hidden="true"
      >
        <div className="relative h-12 w-px overflow-hidden bg-white/30">
          <motion.div
            animate={shouldReduce ? undefined : { y: ["-100%", "200%"] }}
            transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
            className="absolute inset-x-0 top-0 h-full bg-white/60"
          />
        </div>
        <span className="rotate-90 text-[9px] uppercase tracking-[0.25em] text-white/30">
          Scroll
        </span>
      </motion.div>
    </section>
  );
}
