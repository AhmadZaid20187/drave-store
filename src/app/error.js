"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RotateCcw } from "lucide-react";
import FullPageMessage, { primaryAction, secondaryAction } from "@/components/ui/FullPageMessage";
import { reportError } from "@/lib/sentry/report";

// Site-wide error page: shown when a page throws (e.g. the database is
// unreachable). "Try again" re-renders the page; the error goes to the browser
// console and, on the server, to the Vercel logs (and to Sentry when it's on). Users never see details,
// only the short reference (digest) to quote when reporting it.

export default function Error({ error, reset }) {
  useEffect(() => {
    console.error(error);
    reportError(error);
  }, [error]);

  return (
    <>
      <title>Something went wrong | DRAVE</title>
      <FullPageMessage
        code="Error"
        title="Something went wrong."
        text={`We couldn't load this page. Please try again in a moment.${
          error?.digest ? ` Reference: ${error.digest}` : ""
        }`}
        actions={
          <>
            <button type="button" onClick={() => reset()} className={primaryAction}>
              <RotateCcw className="h-4 w-4" strokeWidth={1.5} />
              Try again
            </button>
            <Link href="/" className={secondaryAction}>
              Home
            </Link>
          </>
        }
      />
    </>
  );
}
