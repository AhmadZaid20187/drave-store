import Link from "next/link";
import Reveal from "@/components/ui/Reveal";
import WhatsAppButton from "@/components/ui/WhatsAppButton";
import { formatDate } from "@/lib/format";
import { LEGAL_PAGES, SITE } from "@/lib/site";
import { GENERAL_MESSAGE, buildWhatsAppLink } from "@/lib/whatsapp";

// LegalPage: shared layout for long text pages (privacy, terms, returns,
// shipping, faq). Small dark hero with the "Last updated" date, a contents
// list, the text at a readable width, then contact details and links to the
// other pages.
//
// page:     key in LEGAL_PAGES and SITE.updated, e.g. "returns"
// sections: [{ id, title, content }], content is JSX. Plain <p>, <ul>, <h3>,
//           <table> and <a> are styled here, so pages only hold the words.

const smallLabel = "text-[11px] uppercase tracking-[0.25em]";

// Styles for the plain HTML inside a section
const prose = [
  "space-y-4 text-[15px] leading-relaxed text-neutral-600",
  "[&_strong]:font-medium [&_strong]:text-ink",
  "[&_a]:text-ink [&_a]:underline [&_a]:underline-offset-4 hover:[&_a]:opacity-60",
  "[&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5 [&_ul]:marker:text-neutral-400",
  "[&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-5 [&_ol]:marker:text-neutral-400",
  "[&_h3]:pt-3 [&_h3]:text-base [&_h3]:font-medium [&_h3]:text-ink first:[&_h3]:pt-0",
  "[&_table]:w-full [&_table]:text-left [&_table]:text-sm",
  "[&_th]:border-b [&_th]:border-ink/20 [&_th]:py-3 [&_th]:pr-4 [&_th]:align-top [&_th]:font-medium [&_th]:text-ink",
  "[&_td]:border-b [&_td]:border-line [&_td]:py-3 [&_td]:pr-4 [&_td]:align-top",
].join(" ");

function Contact() {
  const rows = [
    SITE.phone && { label: "Phone", value: SITE.phone, href: `tel:${SITE.phone.replace(/[^\d+]/g, "")}` },
    SITE.email && { label: "Email", value: SITE.email, href: `mailto:${SITE.email}` },
    SITE.address && { label: "Address", value: SITE.address },
  ].filter(Boolean);

  return (
    <section id="contact" aria-labelledby="contact-title" className="scroll-mt-32 border border-line bg-white p-6 md:p-8">
      <h2 id="contact-title" className="mb-3 font-serif text-2xl font-medium text-ink">
        Contact {SITE.name}
      </h2>
      <p className="mb-6 text-[15px] leading-relaxed text-neutral-600">
        Message us on WhatsApp with any question. For an order, include your order number (it starts with DRV-).
      </p>
      {rows.length > 0 && (
        <dl className="mb-6 space-y-2 text-sm">
          {rows.map((row) => (
            <div key={row.label} className="flex gap-4">
              <dt className="w-16 shrink-0 text-neutral-500">{row.label}</dt>
              <dd className="min-w-0 break-words text-ink">
                {row.href ? (
                  <a href={row.href} className="underline underline-offset-4 hover:opacity-60">
                    {row.value}
                  </a>
                ) : (
                  row.value
                )}
              </dd>
            </div>
          ))}
        </dl>
      )}
      <WhatsAppButton href={buildWhatsAppLink(GENERAL_MESSAGE)} disabledLabel="WhatsApp coming soon">
        Chat on WhatsApp
      </WhatsAppButton>
    </section>
  );
}

export default function LegalPage({ page, label, title, intro, sections }) {
  const updated = SITE.updated[page];
  const others = LEGAL_PAGES.filter((item) => item.key !== page);

  return (
    <>
      {/* Hero */}
      <section aria-labelledby="page-title" className="grain bg-ink py-14 text-white md:py-20">
        <div className="container-drave relative z-10">
          <Reveal>
            <p className={`${smallLabel} mb-5 text-white/60`}>{label}</p>
            <h1 id="page-title" className="font-serif text-4xl font-medium leading-tight tracking-tight md:text-6xl">
              {title}
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-white/70 md:text-base">{intro}</p>
            <p className="mt-6 text-xs text-white/60">
              Last updated: <time dateTime={updated}>{formatDate(updated)}</time>
            </p>
          </Reveal>
        </div>
      </section>

      {/* Contents list beside the text on wide screens, above it on phones */}
      <div className="bg-paper">
        <div className="container-drave py-12 md:py-20 lg:grid lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-16">
          <nav aria-label="On this page" className="mb-12 lg:mb-0">
            <div className="lg:sticky lg:top-[124px]">
              <p className="mb-4 text-[10px] uppercase tracking-[0.2em] text-neutral-500">On this page</p>
              <ul className="space-y-2.5 text-sm">
                {[...sections, { id: "contact", title: "Contact" }].map((section) => (
                  <li key={section.id}>
                    <a href={`#${section.id}`} className="text-neutral-600 transition-colors hover:text-ink">
                      {section.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </nav>

          <div className="max-w-[68ch]">
            {sections.map((section) => (
              <section
                key={section.id}
                id={section.id}
                aria-labelledby={`${section.id}-title`}
                className="mb-12 scroll-mt-32 md:mb-14"
              >
                <h2 id={`${section.id}-title`} className="mb-4 font-serif text-2xl font-medium leading-tight text-ink md:text-3xl">
                  {section.title}
                </h2>
                <div className={prose}>{section.content}</div>
              </section>
            ))}

            <Contact />

            <nav aria-label="More help" className="mt-12 border-t border-line pt-8">
              <p className="mb-4 text-[10px] uppercase tracking-[0.2em] text-neutral-500">More help</p>
              <ul className="flex flex-wrap gap-x-6 gap-y-3 text-sm">
                {others.map((item) => (
                  <li key={item.key}>
                    <Link href={item.href} className="text-ink underline underline-offset-4 hover:opacity-60">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </div>
    </>
  );
}
