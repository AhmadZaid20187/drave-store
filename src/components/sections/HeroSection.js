import Hero from "@/components/sections/Hero";
import { getHeroSlides } from "@/lib/hero";

// Loads the hero slides (set in /admin/homepage/hero) on the server and hands them
// to the animated client Hero.
export default async function HeroSection() {
  const slides = await getHeroSlides();
  return <Hero slides={slides} />;
}
