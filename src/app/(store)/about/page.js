import Link from "next/link";
import { ArrowRight, Banknote, Gem, MapPin, Timer } from "lucide-react";
import ImageReveal from "@/components/ui/ImageReveal";
import Reveal from "@/components/ui/Reveal";
import WhatsAppButton from "@/components/ui/WhatsAppButton";
import { GENERAL_MESSAGE, buildWhatsAppLink } from "@/lib/whatsapp";

// /about: the DRAVE story. Static page: dark grain hero, brand story with a
// photo, values row, stats row, then a dark CTA with Shop and WhatsApp.
//
// All the words are in ABOUT below, so they can be changed without touching
// the layout. Stats are placeholders: put in the real numbers before launch.

const ABOUT = {
  hero: {
    label: "Our Story",
    lines: ["Built Different.", "Worn Proud."],
    intro: "Premium streetwear designed and made for Bangladesh. Heavy fabric, clean cuts, no noise.",
  },
  story: {
    label: "The Brand",
    title: "Clothing that says something without saying anything.",
    paragraphs: [
      "DRAVE started with a simple idea: the clothes you wear every day should feel as considered as the ones you save for special days. No loud logos to chase, no trend that is gone next month.",
      "We design every piece in small runs, test the fabric in Dhaka heat and monsoon rain, and only release what we would wear ourselves. If a piece doesn't make the person wearing it feel more like themselves, we start again.",
    ],
    image: "/assets/hero/hero-4.jpg",
    imageAlt: "A DRAVE piece worn on the street",
  },
  values: {
    label: "What we stand for",
    title: "Four promises in every drop.",
    items: [
      {
        icon: Gem,
        title: "Quality fabric",
        text: "Heavyweight cotton and French terry, pre-washed so the fit holds after every wash.",
      },
      {
        icon: MapPin,
        title: "Made for Bangladesh",
        text: "Breathable weights for the heat, sizes cut for local fits, delivery to all 64 districts.",
      },
      {
        icon: Timer,
        title: "Limited drops",
        text: "Small runs, never mass produced. When a piece is gone, it is usually gone for good.",
      },
      {
        icon: Banknote,
        title: "Cash on delivery",
        text: "Check your order at the door and pay then. No card needed, no risk.",
      },
    ],
  },
  // Placeholder numbers: edit these
  stats: [
    { value: "5,000+", label: "Orders delivered" },
    { value: "64", label: "Districts served" },
    { value: "12", label: "Drops released" },
    { value: "4.8/5", label: "Customer rating" },
  ],
  cta: {
    title: "Ready to wear the standard?",
    text: "Shop the latest drop, or message us on WhatsApp with any question about sizing or orders.",
    shop: "Shop DRAVE",
    whatsapp: "Chat on WhatsApp",
  },
};

export const metadata = {
  title: "About",
  description:
    "The DRAVE story: premium streetwear designed for Bangladesh. Quality fabric, limited drops and cash on delivery.",
  alternates: { canonical: "/about" },
};

const smallLabel = "text-[11px] uppercase tracking-[0.25em]";

export default function AboutPage() {
  const whatsappHref = buildWhatsAppLink(GENERAL_MESSAGE);

  return (
    <>
      {/* Hero */}
      <section aria-labelledby="about-title" className="grain bg-ink py-24 text-white md:py-36">
        <div className="container-drave relative z-10">
          <Reveal>
            <p className={`${smallLabel} mb-6 text-white/40`}>{ABOUT.hero.label}</p>
          </Reveal>
          <h1 id="about-title" className="font-serif text-5xl font-medium leading-[0.95] tracking-tight md:text-7xl lg:text-8xl">
            {ABOUT.hero.lines.map((line, i) => (
              <Reveal key={line} delay={0.1 + i * 0.15} y={30}>
                <span className="block">{line}</span>
              </Reveal>
            ))}
          </h1>
          <Reveal delay={0.45}>
            <p className="mt-8 max-w-md text-sm leading-relaxed text-white/60 md:text-base">{ABOUT.hero.intro}</p>
          </Reveal>
        </div>
      </section>

      {/* Brand story */}
      <section aria-labelledby="story-title" className="bg-white py-20 md:py-28">
        <div className="container-drave grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <p className={`${smallLabel} mb-5 text-neutral-400`}>{ABOUT.story.label}</p>
            <h2 id="story-title" className="mb-6 font-serif text-3xl font-medium leading-tight text-ink md:text-4xl">
              {ABOUT.story.title}
            </h2>
            {ABOUT.story.paragraphs.map((text) => (
              <p key={text.slice(0, 20)} className="mb-4 text-sm leading-relaxed text-neutral-600 last:mb-0 md:text-base">
                {text}
              </p>
            ))}
          </Reveal>
          <ImageReveal src={ABOUT.story.image} alt={ABOUT.story.imageAlt} className="aspect-[4/5]" />
        </div>
      </section>

      {/* Values */}
      <section aria-labelledby="values-title" className="bg-bone py-20 md:py-28">
        <div className="container-drave">
          <Reveal className="mb-12 max-w-xl md:mb-16">
            <p className={`${smallLabel} mb-5 text-neutral-500`}>{ABOUT.values.label}</p>
            <h2 id="values-title" className="font-serif text-3xl font-medium leading-tight text-ink md:text-4xl">
              {ABOUT.values.title}
            </h2>
          </Reveal>
          <ul className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            {ABOUT.values.items.map(({ icon: Icon, title, text }, i) => (
              <li key={title}>
                <Reveal delay={i * 0.1} className="border-t border-ink/15 pt-6">
                  <Icon className="mb-5 h-5 w-5 text-ink" strokeWidth={1.5} aria-hidden="true" />
                  <h3 className="mb-2 text-sm font-medium text-ink">{title}</h3>
                  <p className="text-sm leading-relaxed text-neutral-600">{text}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Stats */}
      <section aria-label="DRAVE in numbers" className="border-b border-line bg-white py-16 md:py-20">
        <dl className="container-drave grid grid-cols-2 gap-y-10 lg:grid-cols-4">
          {ABOUT.stats.map((stat, i) => (
            <Reveal key={stat.label} delay={i * 0.08} className="flex flex-col-reverse text-center">
              <dt className="mt-2 text-[10px] uppercase tracking-[0.25em] text-neutral-500">{stat.label}</dt>
              <dd className="font-serif text-4xl font-medium text-ink md:text-5xl">{stat.value}</dd>
            </Reveal>
          ))}
        </dl>
      </section>

      {/* CTA */}
      <section aria-labelledby="about-cta-title" className="grain bg-ink py-20 text-white md:py-28">
        <div className="container-drave relative z-10 text-center">
          <Reveal>
            <h2 id="about-cta-title" className="mb-5 font-serif text-3xl leading-tight md:text-5xl">
              {ABOUT.cta.title}
            </h2>
            <p className="mx-auto mb-10 max-w-md text-sm leading-relaxed text-white/60">{ABOUT.cta.text}</p>
            <div className="mx-auto flex max-w-xl flex-col gap-3 sm:flex-row">
              <Link
                href="/shop"
                className="flex h-[52px] flex-1 items-center justify-center gap-3 border border-white px-6 text-xs font-medium uppercase tracking-[0.2em] text-white transition-colors duration-300 hover:bg-white hover:text-ink"
              >
                {ABOUT.cta.shop}
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
              </Link>
              <div className="flex-1">
                <WhatsAppButton href={whatsappHref} disabledLabel="WhatsApp coming soon">
                  {ABOUT.cta.whatsapp}
                </WhatsAppButton>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
