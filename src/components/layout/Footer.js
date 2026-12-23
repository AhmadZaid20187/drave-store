"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import { LEGAL_PAGES } from "@/lib/site";

// Footer: dark grain footer with brand, link columns (the Help column lists
// the legal and help pages from src/lib/site.js) and a newsletter form.
// The newsletter is UI only: nothing is saved until an email service exists.

const COLUMNS = [
  {
    title: "Shop",
    links: [
      { label: "All Products", href: "/shop" },
      { label: "T-Shirts", href: "/shop?category=t-shirts" },
      { label: "Hoodies", href: "/shop?category=hoodies" },
      { label: "Jackets", href: "/shop?category=jackets" },
      { label: "Joggers", href: "/shop?category=joggers" },
      { label: "Accessories", href: "/shop?category=accessories" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Collections", href: "/collections" },
      { label: "Contact", href: "/faq#contact" },
    ],
  },
  {
    title: "Help",
    links: LEGAL_PAGES,
  },
  {
    title: "Account",
    links: [
      { label: "Sign In", href: "/signin" },
      { label: "Create Account", href: "/signup" },
      { label: "My Orders", href: "/account/orders" },
    ],
  },
];

// lucide-react no longer ships brand icons, so these are small inline SVGs
const SOCIALS = [
  {
    label: "Instagram",
    href: "https://instagram.com",
    icon: (
      <>
        <rect width="20" height="20" x="2" y="2" rx="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </>
    ),
  },
  {
    label: "Facebook",
    href: "https://facebook.com",
    icon: <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />,
  },
  {
    label: "YouTube",
    href: "https://youtube.com",
    icon: (
      <>
        <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
        <path d="m10 15 5-3-5-3z" />
      </>
    ),
  },
];

const label = "text-[10px] font-medium uppercase tracking-[0.2em] text-white";

function NewsletterForm() {
  const [submitted, setSubmitted] = useState(false);

  if (submitted) {
    return (
      <p className="text-xs text-neutral-400">
        Thanks. Newsletter sign-up opens soon.
      </p>
    );
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(true);
      }}
      className="flex border border-white/20 focus-within:border-white/50"
    >
      <input
        type="email"
        required
        placeholder="Your email"
        aria-label="Email for newsletter"
        className="min-w-0 flex-1 bg-transparent px-4 py-3 text-xs text-white placeholder:text-neutral-600 focus:outline-none"
      />
      <button
        type="submit"
        aria-label="Subscribe"
        className="border-l border-white/20 px-4 text-white/70 transition-colors hover:text-white"
      >
        <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
      </button>
    </form>
  );
}

export default function Footer() {
  return (
    <footer className="grain bg-ink text-white">
      {/* relative z-10 keeps the content above the grain layer */}
      <div className="container-drave relative z-10 pb-8 pt-16">
        <div className="grid grid-cols-2 gap-10 border-b border-white/10 pb-14 md:grid-cols-4 lg:grid-cols-7 lg:gap-8">
          <Reveal className="col-span-2 md:col-span-4 lg:col-span-2">
            <Link href="/" aria-label="DRAVE home" className="inline-block">
              <Image
                src="/assets/logo-white.png"
                alt=""
                width={759}
                height={371}
                sizes="120px"
                className="h-8 w-auto"
              />
            </Link>
            <p className="mt-6 max-w-xs text-sm leading-relaxed text-neutral-400">
              More than clothing. It&apos;s a statement of individuality,
              crafted to inspire confidence.
            </p>
            <ul className="mt-8 flex gap-4">
              {SOCIALS.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="block text-neutral-500 transition-colors duration-300 hover:text-white"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-5 w-5"
                      aria-hidden="true"
                    >
                      {social.icon}
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>

          {COLUMNS.map((column, i) => (
            <Reveal key={column.title} delay={0.1 * (i + 1)}>
              <h2 className={`${label} mb-5`}>{column.title}</h2>
              <ul className="space-y-3">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="animated-underline inline-block text-sm text-neutral-400 transition-colors duration-300 hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}

          <Reveal delay={0.4} className="col-span-2 md:col-span-4 lg:col-span-1">
            <h2 className={`${label} mb-2`}>Stay in the Loop</h2>
            <p className="mb-4 text-xs text-neutral-500">
              Exclusive drops. Early access.
            </p>
            <NewsletterForm />
          </Reveal>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 pt-8 text-[11px] tracking-wider text-neutral-500 md:flex-row">
          {/* Fixed year: new Date() in a prerendered client component breaks Cache Components */}
          <p>© 2026 DRAVE. All rights reserved.</p>
          <p className="text-xm font-semibold">Mad by <a target="_blank" href="https://www.linkedin.com/in/zaid20187/">Zaid</a></p>
        </div>
      </div>
    </footer>
  );
}
