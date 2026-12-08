"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

const SLIDE_DURATION = 6000;
const EASE = [0.25, 0.46, 0.45, 0.94];

const SLIDES = [
  {
    image: "/assets/hero/hero-1.jpg",
    label: "DRAVE Black",
    title: ["Less. But Better.", "Absolute Presence."],
    text: "Monochrome precision. Zero excess, maximum statement.",
    href: "/products",
  },
  {
    image: "/assets/hero/hero-2.jpg",
    label: "Hoodies",
    title: ["Heavy On", "Comfort."],
    text: "Clean layers made for everyday wear.",
    href: "/products?category=hoodies",
  },
  {
    image: "/assets/hero/hero-3.jpg",
    label: "Jackets",
    title: ["Built For", "The Streets."],
    text: "Structured outerwear with a sharp shape.",
    href: "/products?category=jackets",
  },
  {
    image: "/assets/hero/hero-4.jpg",
    label: "Joggers",
    title: ["Move Without", "Limits."],
    text: "Relaxed fits that keep up with you.",
    href: "/products?category=joggers",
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
    ["0%", shouldReduce ? "0%" : "15%"],
  );

  const goTo = (index) => setCurrent((index + SLIDES.length) % SLIDES.length);

  useEffect(() => {
    if (!isPlaying) return;

    const timer = setTimeout(() => {
      setCurrent((current + 1) % SLIDES.length);
    }, SLIDE_DURATION);

    return () => clearTimeout(timer);
  }, [current, isPlaying]);

  return (
    <section
      ref={sectionRef}
      className="relative -mt-20 flex h-[calc(100svh-36px)] min-h-[640px] items-end overflow-hidden bg-ink text-white"
    >
      {/* Image: crossfade, slow zoom and parallax */}
      <motion.div style={{ y: imageY }} className="absolute inset-0">
        <AnimatePresence mode="sync">
          <motion.div
            key={current}
            initial={{ opacity: 0, scale: shouldReduce ? 1 : 1.06 }}
            animate={{
              opacity: 1,
              scale: shouldReduce ? 1 : 1.01,
              x: shouldReduce ? 0 : ["0%", "-0.8%"],
            }}
            exit={{ opacity: 0, transition: { duration: 1.4, ease: EASE } }}
            transition={{
              opacity: { duration: 1.4, ease: EASE },
              scale: { duration: SLIDE_DURATION / 1000, ease: "easeOut" },
              x: { duration: SLIDE_DURATION / 1000, ease: "easeOut" },
            }}
            className="absolute inset-0"
          >
            <Image
              src={slide.image}
              alt=""
              fill
              sizes="100vw"
              loading="eager"
              fetchPriority={current === 0 ? "high" : "auto"}
              className="object-cover"
            />
          </motion.div>
        </AnimatePresence>
      </motion.div>

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-black/10" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30" />

      <div className="relative mx-auto w-full max-w-6xl px-5 pb-14 md:pb-20">
        <div className="max-w-md">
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
                className="text-[11px] uppercase tracking-[0.3em] text-neutral-300"
              >
                {slide.label}
              </motion.p>

              <h1 className="mt-6 font-serif text-5xl leading-none sm:text-7xl">
                {slide.title.map((line, index) => (
                  <span key={line} className="block overflow-hidden pb-1">
                    <motion.span
                      initial={shouldReduce ? false : { y: "105%" }}
                      animate={{ y: 0 }}
                      transition={{
                        duration: 0.75,
                        delay: 0.08 + index * 0.1,
                        ease: EASE,
                      }}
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
                className="mt-5 max-w-64 text-sm leading-6 text-neutral-300"
              >
                {slide.text}
              </motion.p>
            </motion.div>
          </AnimatePresence>

          <Link
            href={slide.href}
            className="mt-8 inline-flex items-center gap-3 bg-white px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink transition-colors duration-300 hover:bg-neutral-200"
          >
            Explore Collection
            <motion.span
              animate={shouldReduce ? undefined : { x: [0, 4, 0] }}
              transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
            >
              <ArrowRight size={14} />
            </motion.span>
          </Link>

          {/* Controls: the slider pauses while the mouse is here */}
          <div
            onPointerEnter={(e) =>
              e.pointerType === "mouse" && setIsPaused(true)
            }
            onPointerLeave={() => setIsPaused(false)}
            className="mt-10 flex items-center justify-between border-t border-white/10 pt-3"
          >
            <div className="flex gap-3 sm:gap-4">
              {SLIDES.map((item, index) => {
                const isActive = index === current;

                return (
                  <button
                    key={item.image}
                    type="button"
                    onClick={() => goTo(index)}
                    aria-label={`Show slide ${index + 1}`}
                    aria-current={isActive}
                    className={`flex cursor-pointer items-center gap-2 py-2 text-[10px] transition-colors duration-300 ${
                      isActive
                        ? "text-white"
                        : "text-white/40 hover:text-white/80"
                    }`}
                  >
                    {String(index + 1).padStart(2, "0")}
                    <span className="relative h-0.5 w-6 overflow-hidden bg-white/20 sm:w-10">
                      {isActive && (
                        <motion.span
                          key={isPlaying ? "playing" : "paused"}
                          initial={{ width: isPlaying ? "0%" : "100%" }}
                          animate={{ width: "100%" }}
                          transition={{
                            duration: SLIDE_DURATION / 1000,
                            ease: "linear",
                          }}
                          className="absolute inset-y-0 left-0 bg-white"
                        />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center">
              <motion.button
                type="button"
                onClick={() => goTo(current - 1)}
                aria-label="Previous slide"
                whileHover={shouldReduce ? undefined : { x: -3 }}
                className="cursor-pointer p-2 text-white/50 hover:text-white"
              >
                <ChevronLeft size={16} />
              </motion.button>
              <span className="text-xs text-white/20">/</span>
              <motion.button
                type="button"
                onClick={() => goTo(current + 1)}
                aria-label="Next slide"
                whileHover={shouldReduce ? undefined : { x: 3 }}
                className="cursor-pointer p-2 text-white/50 hover:text-white"
              >
                <ChevronRight size={16} />
              </motion.button>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 0.8 }}
        className="absolute bottom-8 right-8 hidden flex-col items-center gap-5 md:flex"
      >
        <div className="relative h-12 w-px overflow-hidden bg-white/30">
          <motion.div
            animate={shouldReduce ? undefined : { y: ["-100%", "200%"] }}
            transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
            className="absolute inset-x-0 top-0 h-full bg-white/60"
          />
        </div>
        <span className="rotate-90 text-[9px] uppercase tracking-[0.25em] text-white/40">
          Scroll
        </span>
      </motion.div>
    </section>
  );
}
