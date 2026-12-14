import Link from "next/link";
import { ArrowRight } from "lucide-react";
import FullPageMessage, { primaryAction, secondaryAction } from "@/components/ui/FullPageMessage";

// Site-wide 404 for any URL that doesn't match a page (Next.js also sends
// noindex for it). Product and order pages have their own not-found.js
// inside the store layout.

export const metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <>
      <FullPageMessage
        code="Error 404"
        title="Lost the drop."
        text="This page doesn't exist or has moved. The collection is still right where you left it."
        actions={
          <>
            <Link href="/shop" className={primaryAction}>
              Shop the collection
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </Link>
            <Link href="/" className={secondaryAction}>
              Home
            </Link>
          </>
        }
      />
    </>
  );
}
