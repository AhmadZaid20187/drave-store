import HomepageForm from "@/components/admin/HomepageForm";
import { formatDateTime } from "@/lib/format";
import { getHomepageSettings } from "@/lib/homepage";
import { requireAdmin } from "@/lib/session";
import {
  COLLECTION_LIMITS_HOME,
  HOMEPAGE_LIMITS,
  HOMEPAGE_SECTIONS,
  MAX_MARQUEE_ITEMS,
  PRODUCT_ROW_LIMITS,
} from "@/models/homepage";

// /admin/homepage: every homepage section in order. Switch each on or off,
// move it up or down, and edit its texts. The hero slides have their own
// page (/admin/homepage/hero).

export const metadata = { title: "Homepage" };

export default async function AdminHomepagePage() {
  await requireAdmin("/admin/homepage");
  const settings = await getHomepageSettings();

  // Section names, descriptions and fields for the form (no defaults needed there)
  const definitions = HOMEPAGE_SECTIONS.map(({ key, name, description, fields }) => ({ key, name, description, fields }));

  return (
    <div>
      <header className="mb-8">
        <p className="mb-3 text-[11px] uppercase tracking-[0.3em] text-neutral-400">Dashboard</p>
        <h1 className="font-serif text-4xl font-medium text-ink md:text-5xl">Homepage</h1>
        <p className="mt-3 max-w-xl text-sm text-neutral-500">
          Choose which sections show on the homepage, in what order, and what they say.{" "}
          {settings.isDefault
            ? "You're seeing the built-in setup; saving makes it yours."
            : `Last saved ${formatDateTime(settings.updatedAt)}${settings.updatedBy ? ` by ${settings.updatedBy}` : ""}.`}
        </p>
      </header>

      <HomepageForm
        initialSections={settings.sections}
        definitions={definitions}
        updatedAt={settings.updatedAt}
        limits={HOMEPAGE_LIMITS}
        productLimits={PRODUCT_ROW_LIMITS}
        collectionLimits={COLLECTION_LIMITS_HOME}
        maxMarquee={MAX_MARQUEE_ITEMS}
      />
    </div>
  );
}
