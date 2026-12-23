// Business details, in one place. Used by the legal and help pages (/privacy,
// /terms, /returns, /shipping, /faq). Change them here and every page follows.
// Safe to use in server and client components.
//
// Not here, because they already have a home:
// - delivery fees and the free delivery limit: src/lib/shipping.js
// - the WhatsApp number: NEXT_PUBLIC_WHATSAPP_NUMBER in the environment

export const SITE = {
  name: "DRAVE",

  // Fill these in before launch. While one is empty (""), its line is hidden.
  address: "", // e.g. "House 1, Road 2, Dhanmondi, Dhaka 1205"
  phone: "", // e.g. "01712-345678"
  email: "", // a shop address customers may see, not a private one

  // Returns and refunds
  returnDays: 7, // days after delivery to ask for a return or exchange
  refundDays: 7, // working days to send the money after we check the item
  refundMethods: "bKash, Nagad or bank transfer",

  // Usual delivery time in working days, after the order is confirmed
  deliveryDays: {
    insideDhaka: "1 to 3",
    outsideDhaka: "3 to 5",
  },

  // "Last updated" on each page (YYYY-MM-DD). Change the date when you change
  // the page's text, or a detail above that the page shows.
  updated: {
    privacy: "2026-12-23",
    terms: "2026-12-23",
    returns: "2026-12-23",
    shipping: "2026-12-23",
    faq: "2026-12-23",
  },
};

// The legal and help pages, for the footer, the "More help" links and the sitemap
export const LEGAL_PAGES = [
  { key: "shipping", label: "Shipping", href: "/shipping" },
  { key: "returns", label: "Returns & Exchanges", href: "/returns" },
  { key: "faq", label: "FAQ", href: "/faq" },
  { key: "privacy", label: "Privacy Policy", href: "/privacy" },
  { key: "terms", label: "Terms", href: "/terms" },
];
