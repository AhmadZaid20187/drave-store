import { permanentRedirect } from "next/navigation";

// The hero editor moved under Homepage. Old bookmarks land in the right place.
export default function OldHeroPage() {
  permanentRedirect("/admin/homepage/hero");
}
