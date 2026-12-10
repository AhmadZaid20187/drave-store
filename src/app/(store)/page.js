import Benefits from "@/components/sections/Benefits";
import Bestsellers from "@/components/sections/Bestsellers";
import Hero from "@/components/sections/Hero";
import PromoBanners from "@/components/sections/PromoBanners";

// Homepage: hero, benefits row, bestsellers from MongoDB, promo banners.
// Title and description come from the root layout's metadata.
export default function HomePage() {
  return (
    <>
      <Hero />
      <Benefits />
      <Bestsellers />
      <PromoBanners />
    </>
  );
}
