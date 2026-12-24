import { permanentRedirect } from "next/navigation";
import { requireAdmin } from "@/lib/session";

// The hero editor moved under Homepage. Old bookmarks land in the right place.
export default async function OldHeroPage() {
  await requireAdmin("/admin/homepage/hero");
  permanentRedirect("/admin/homepage/hero");
}
