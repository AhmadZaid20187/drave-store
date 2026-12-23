import { readdir } from "node:fs/promises";
import path from "node:path";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import HeroForm from "@/components/admin/HeroForm";
import { formatDateTime } from "@/lib/format";
import { getHeroSettings } from "@/lib/hero";
import { requireAdmin } from "@/lib/session";
import { DEFAULT_HERO_SLIDES, HERO_LIMITS, MAX_HERO_SLIDES } from "@/models/site-settings";

// /admin/homepage/hero: edit the homepage hero slides (image, label, headline, text).
// Turning the hero on/off is on /admin/homepage.
// The library lists the photos already in /public so they can be picked
// without typing a path. Real uploads come later.

export const metadata = { title: "Hero" };

const LIBRARY_FOLDERS = ["assets/hero", "images/products"];

async function getImageLibrary() {
  const lists = await Promise.all(
    LIBRARY_FOLDERS.map(async (folder) => {
      try {
        const files = await readdir(path.join(process.cwd(), "public", folder));
        return files.filter((f) => /\.(jpe?g|png|webp|avif)$/i.test(f)).map((f) => `/${folder}/${f}`);
      } catch {
        return [];
      }
    })
  );
  return lists.flat();
}

export default async function AdminHeroPage() {
  await requireAdmin("/admin/homepage/hero");
  const [settings, library] = await Promise.all([getHeroSettings(), getImageLibrary()]);

  return (
    <div>
      <Link
        href="/admin/homepage"
        className="mb-8 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-neutral-500 transition-colors hover:text-ink"
      >
        <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
        Homepage
      </Link>
      <header className="mb-8">
        <p className="mb-3 text-[11px] uppercase tracking-[0.3em] text-neutral-400">Homepage</p>
        <h1 className="font-serif text-4xl font-medium text-ink md:text-5xl">Hero</h1>
        <p className="mt-3 max-w-xl text-sm text-neutral-500">
          The full-screen slider at the top of the homepage. Slides play in this order.{" "}
          {settings.isDefault
            ? "You're seeing the built-in slides; saving makes them yours."
            : `Last saved ${formatDateTime(settings.updatedAt)}${settings.updatedBy ? ` by ${settings.updatedBy}` : ""}.`}
        </p>
      </header>

      <HeroForm
        initialSlides={settings.slides}
        defaults={DEFAULT_HERO_SLIDES}
        updatedAt={settings.updatedAt}
        library={library}
        limits={HERO_LIMITS}
        maxSlides={MAX_HERO_SLIDES}
      />
    </div>
  );
}
