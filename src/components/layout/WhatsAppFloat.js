"use client";

import { motion, useReducedMotion } from "framer-motion";
import { MessageCircle } from "lucide-react";
import { GENERAL_MESSAGE, WHATSAPP_LINK_PROPS, buildWhatsAppLink } from "@/lib/whatsapp";

// WhatsAppFloat: round WhatsApp button fixed bottom-right on every store page,
// opening a chat with "Hi DRAVE, I have a question." Only the (store) layout
// renders it, so it never shows in the admin or on the sign-in pages.
// Hidden when no shop number is set. Sits under the cart drawer (z-50).

export default function WhatsAppFloat() {
  const shouldReduce = useReducedMotion();
  const href = buildWhatsAppLink(GENERAL_MESSAGE);
  if (!href) return null;

  return (
    <motion.a
      href={href}
      {...WHATSAPP_LINK_PROPS}
      aria-label="Chat with DRAVE on WhatsApp (opens in a new tab)"
      title="Chat on WhatsApp"
      initial={shouldReduce ? false : { opacity: 0, scale: 0.6, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ delay: 1.2, type: "spring", stiffness: 260, damping: 20 }}
      whileHover={shouldReduce ? undefined : { scale: 1.06 }}
      whileTap={shouldReduce ? undefined : { scale: 0.94 }}
      className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-whatsapp text-ink shadow-lg shadow-black/20 transition-colors hover:bg-whatsapp-dark md:right-8"
    >
      <MessageCircle className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
    </motion.a>
  );
}
