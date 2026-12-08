import Image from "next/image";
import Link from "next/link";
import { FiFacebook, FiInstagram, FiYoutube } from "react-icons/fi";

const COLUMNS = [
  {
    title: "Shop",
    links: [
      { label: "All Products", href: "/products" },
      { label: "T-Shirts", href: "/products?category=t-shirts" },
      { label: "Hoodies", href: "/products?category=hoodies" },
      { label: "Jackets", href: "/products?category=jackets" },
      { label: "Joggers", href: "/products?category=joggers" },
      { label: "Accessories", href: "/products?category=accessories" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Sign In", href: "/sign-in" },
      { label: "Sign Up", href: "/sign-up" },
      { label: "Track Order", href: "/my-orders" },
    ],
  },
];

const SOCIALS = [
  { label: "Instagram", href: "https://instagram.com", Icon: FiInstagram },
  { label: "Facebook", href: "https://facebook.com", Icon: FiFacebook },
  { label: "YouTube", href: "https://youtube.com", Icon: FiYoutube },
];

export default function Footer() {
  return (
    <footer className="bg-ink text-white">
      <div className="mx-auto max-w-6xl px-5 py-16">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <Image
              src="/assets/logo-white.png"
              alt="DRAVE"
              width={60}
              height={29}
            />
            <p className="mt-5 max-w-xs text-sm leading-6 text-neutral-400">
              More than clothing. It&apos;s a statement of individuality,
              crafted to inspire confidence.
            </p>
            <ul className="mt-6 flex gap-4">
              {SOCIALS.map(({ label, href, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="text-neutral-500 hover:text-white"
                  >
                    <Icon size={18} />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {COLUMNS.map((column) => (
            <div key={column.title}>
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em]">
                {column.title}
              </h2>
              <ul className="mt-5 space-y-3">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-neutral-400 hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-white/10 pt-8 text-xs text-neutral-500 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} DRAVE. All rights reserved.</p>
          <p className="uppercase tracking-[0.2em]">Cash on delivery</p>
        </div>
      </div>
    </footer>
  );
}
