"use client";

import { motion, useReducedMotion } from "motion/react";
import { Award, Banknote, Truck, Zap } from "lucide-react";

const FEATURES = [
  {
    Icon: Award,
    title: "Premium Quality",
    text: "Finest fabrics & craftsmanship",
  },
  { Icon: Zap, title: "Exclusive Designs", text: "Unique. Limited. Iconic." },
  {
    Icon: Banknote,
    title: "Cash On Delivery",
    text: "Pay when your order arrives",
  },
  { Icon: Truck, title: "Free Shipping", text: "On orders above ৳5,000" },
];

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

// Borders for 2 columns on small screens and 4 on large ones
const BORDERS = [
  "border-r border-b lg:border-b-0",
  "border-b lg:border-b-0 lg:border-r",
  "border-r",
  "",
];

export default function FeatureStrip() {
  const shouldReduce = useReducedMotion();

  return (
    <section
      className="border-b border-border bg-white"
      aria-label="Brand benefits"
    >
      <motion.ul
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-60px" }}
        className="mx-auto grid max-w-6xl grid-cols-2 lg:grid-cols-4"
      >
        {FEATURES.map(({ Icon, title, text }, index) => (
          <motion.li
            key={title}
            variants={itemVariants}
            whileHover={
              shouldReduce
                ? undefined
                : { y: -2, transition: { duration: 0.2 } }
            }
            className={`group flex items-center gap-3 border-border px-3 py-7 sm:gap-4 sm:px-6 ${BORDERS[index]}`}
          >
            <Icon
              size={20}
              strokeWidth={1.5}
              className="shrink-0 transition duration-200 group-hover:scale-105 group-hover:opacity-70"
            />
            <div>
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.12em]">
                {title}
              </h2>
              <p className="mt-1 text-xs text-muted">{text}</p>
            </div>
          </motion.li>
        ))}
      </motion.ul>
    </section>
  );
}
