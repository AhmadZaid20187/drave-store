"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Plus } from "lucide-react";

// Accordion: stacked sections that open one at a time (product details etc.).
// items: [{ id, title, content }]. content can be text or JSX.
// defaultOpen: id of the section open at first (optional).
// With reduced motion, sections open instantly instead of sliding.

const EASE = [0.25, 0.46, 0.45, 0.94];

export default function Accordion({ items, defaultOpen = null }) {
  const [openId, setOpenId] = useState(defaultOpen);
  const shouldReduce = useReducedMotion();
  const baseId = useId();

  return (
    <div className="border-b border-line">
      {items.map((item) => {
        const isOpen = openId === item.id;
        const buttonId = `${baseId}-${item.id}-button`;
        const panelId = `${baseId}-${item.id}-panel`;

        return (
          <div key={item.id} className="border-t border-line">
            <h3>
              <button
                id={buttonId}
                type="button"
                onClick={() => setOpenId(isOpen ? null : item.id)}
                aria-expanded={isOpen}
                aria-controls={panelId}
                className="flex w-full items-center justify-between py-5 text-left"
              >
                <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-ink">
                  {item.title}
                </span>
                <motion.span
                  animate={{ rotate: isOpen ? 45 : 0 }}
                  transition={{ duration: shouldReduce ? 0 : 0.25 }}
                  className="shrink-0 text-ink"
                >
                  <Plus className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                </motion.span>
              </button>
            </h3>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: shouldReduce ? 0 : 0.35, ease: EASE }}
                  className="overflow-hidden"
                >
                  <div className="pb-6 text-sm leading-relaxed text-neutral-600">
                    {item.content}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
