"use client";

import { motion, useReducedMotion } from "framer-motion";

// Reveal — fades and slides children up when they scroll into view
// delay: seconds to wait (use it to stagger several items)
// y: how far (px) the content travels up
export default function Reveal({
  children,
  delay = 0,
  y = 24,
  className = "",
}) {
  const shouldReduce = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={shouldReduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, delay, ease: [0.25, 0.46, 0.45, 0.94] }}
    >
      {children}
    </motion.div>
  );
}
