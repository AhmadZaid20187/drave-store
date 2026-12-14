import Benefits from "@/components/sections/Benefits";
import Bestsellers from "@/components/sections/Bestsellers";
import HeroSection from "@/components/sections/HeroSection";
import NewArrivals from "@/components/sections/NewArrivals";
import PromoBanners from "@/components/sections/PromoBanners";

// Homepage: hero (slides from /admin/hero), benefits row, New Arrivals, Bestsellers, promo banners.
// Both product rows come from MongoDB (flags set in the admin).
// Title and description come from the root layout; this adds the canonical URL.

export const metadata = {
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <Benefits />
      <NewArrivals />
      <Bestsellers />
      <PromoBanners />
    </>
  );
}
