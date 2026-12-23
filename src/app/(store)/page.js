import Benefits from "@/components/sections/Benefits";
import Bestsellers from "@/components/sections/Bestsellers";
import FeaturedCollections from "@/components/sections/FeaturedCollections";
import HeroSection from "@/components/sections/HeroSection";
import NewArrivals from "@/components/sections/NewArrivals";
import PromoBanners, { PromoMarquee } from "@/components/sections/PromoBanners";
import { getHomepageSections } from "@/lib/homepage";

// Homepage. Which sections show, their order and their texts are set in
// /admin/homepage (src/lib/homepage.js, cached with tag "homepage").
// Product rows and collections come from MongoDB (flags set in the admin).
// Title and description come from the root layout; this adds the canonical URL.

export const metadata = {
  alternates: { canonical: "/" },
};

const SECTIONS = {
  hero: () => <HeroSection />,
  benefits: (s) => <Benefits items={s.items} />,
  newArrivals: (s) => <NewArrivals label={s.label} title={s.title} limit={s.limit} />,
  bestsellers: (s) => <Bestsellers label={s.label} title={s.title} limit={s.limit} />,
  collections: (s) => <FeaturedCollections label={s.label} title={s.title} limit={s.limit} />,
  marquee: (s) => <PromoMarquee items={s.items} />,
  promoBanners: () => <PromoBanners />,
};

export default async function HomePage() {
  const sections = await getHomepageSections();

  return (
    <>
      {sections
        .filter((section) => section.isActive && SECTIONS[section.key])
        .map((section) => (
          <div key={section.key} className="contents">
            {SECTIONS[section.key](section)}
          </div>
        ))}
    </>
  );
}
