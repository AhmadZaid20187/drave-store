"use client";

import { motion, useReducedMotion } from "motion/react";

export default function AnnouncementBar() {
  const shouldReduce = useReducedMotion();

  return (
    <div className="overflow-hidden bg-ink px-4 py-2.5 text-center text-[11px] uppercase tracking-[0.2em] text-white">
      <motion.p
        initial={shouldReduce ? false : { opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        Free shipping on orders above ৳5,000
      </motion.p>
    </div>
  );
}
