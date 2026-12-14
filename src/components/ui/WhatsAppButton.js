import { MessageCircle } from "lucide-react";
import { WHATSAPP_LINK_PROPS } from "@/lib/whatsapp";

// WhatsAppButton: full-width WhatsApp-green link in the DRAVE button style
// (52px tall, tiny uppercase tracked label, square corners, ink text for
// contrast). With no href (no number set, or nothing to send yet) it renders a
// disabled-looking button instead, with `disabledLabel` if given.
// No hooks, so server and client components can both use it.

const base =
  "flex h-[52px] w-full items-center justify-center gap-3 px-6 text-xs font-medium uppercase tracking-[0.2em] transition-colors duration-300";

export default function WhatsAppButton({ href, children, disabledLabel, className = "" }) {
  const icon = <MessageCircle className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />;

  if (!href) {
    return (
      <button type="button" disabled className={`${base} cursor-not-allowed bg-neutral-200 text-neutral-400 ${className}`}>
        {icon}
        {disabledLabel ?? children}
      </button>
    );
  }

  return (
    <a
      href={href}
      {...WHATSAPP_LINK_PROPS}
      className={`${base} bg-whatsapp text-ink hover:bg-whatsapp-dark ${className}`}
    >
      {icon}
      {children}
      <span className="sr-only">(opens WhatsApp in a new tab)</span>
    </a>
  );
}
